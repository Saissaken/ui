import { Subscription, UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Avatar } from "@ui-sdk/effect/avatar"
import { Effect, Queue, Schema, Stream } from "effect"
import { mountEffect } from "../../effect/mount"
import * as classes from "./classes"
import { kitchenSink, type Env } from "./shell"
import {
  images,
  initialSource,
  sourceControls,
  statusMessage,
  type Person,
  type Source,
  type Variant,
} from "./variants"

// The first avatar's image: undefined renders no <img>, null renders one without a `src`.
const SourceSchema = Schema.UndefinedOr(Schema.NullOr(Schema.String))

const AvatarMessage = UiSchema.TaggedEnum({
  Set: { source: SourceSchema },
  Arrived: {},
})

// One person's avatar. Each card's avatars are made for it, so the variant,
// the person and the card's log are closed over.
function variantAvatar(
  variant: Variant,
  person: Person,
  index: number,
  env: Env
) {
  const isFirst = index === 0
  return Html.component({
    name: "VariantAvatar",
    model: Schema.Struct({ source: SourceSchema, arrived: Schema.Boolean }),
    message: AvatarMessage,
  }).make({
    init: () => ({
      source: initialSource(variant, person, index),
      arrived: false,
    }),
    update: ($, message) =>
      AvatarMessage.match(message, {
        Set: ({ source }) => $.evolve({ source }),
        Arrived: () =>
          $.evolve({
            source: person.image ? images[person.image] : $.model.source,
            arrived: true,
          }),
      }),
    subscriptions: ({ model }) => [
      // The first avatar's image arrives a while after it mounts.
      isFirst &&
        !!variant.arrivesAfter &&
        !!person.image &&
        !model.arrived &&
        Subscription.make(
          "arrive",
          Stream.fromEffect(
            Effect.sleep(variant.arrivesAfter).pipe(
              Effect.as(AvatarMessage.Arrived())
            )
          )
        ),
      // The buttons below the stage set the first avatar's image.
      isFirst &&
        !!variant.sources &&
        Subscription.make(
          "sources",
          Stream.callback<typeof AvatarMessage.Type>((queue) =>
            Effect.sync(() =>
              env.controls(
                sourceControls.map(([label, next]): [string, () => unknown] => [
                  label,
                  () =>
                    Queue.offerUnsafe(
                      queue,
                      AvatarMessage.Set({ source: next as Source })
                    ),
                ])
              )
            )
          )
        ),
    ],
    view: (h, model) => {
      const source = model.source
      const fallback = { delay: variant.delay }
      return Avatar(h, {
        props: {
          debug: variant.debug,
          onLoadingStatusChange: (status, details) =>
            env.log(statusMessage(person, status, details.reason)),
        },
        view: (parts) => {
          const root = variant.render === "root" ? h.div : h.span
          const image = parts
            .image(h.img)
            .class(
              variant.render === "image" ? classes.customImage : classes.image
            )
            .attrs({
              src: source ?? undefined,
              alt: person.name,
              crossorigin: variant.imageProps?.crossOrigin,
              referrerpolicy: variant.imageProps?.referrerPolicy,
              srcset: variant.imageProps?.srcSet,
              sizes: variant.imageProps?.sizes,
              "data-custom": variant.render === "image" ? "" : undefined,
            })
          return parts
            .root(root)
            .class(`${classes.avatar} ${classes.sizes[variant.size ?? "md"]}`)
            .attr(
              "title",
              variant.render === "root"
                ? `Status: ${parts.stateOf("root").loadingStatus}`
                : undefined
            )
            .children(
              source !== undefined ? image : null,
              parts.present("fallback", fallback)
                ? parts
                    .fallback(h.span, fallback)
                    .class(classes.fallback)
                    .children(
                      variant.render === "fallback"
                        ? parts.stateOf("fallback").loadingStatus
                        : person.initials
                    )
                : null
            )
        },
      })
    },
  })
}

function variantAvatars(variant: Variant, env: Env) {
  const avatars = variant.people.map((person, index) => ({
    person,
    Avatar: variantAvatar(variant, person, index, env),
  }))
  return Html.component({
    name: "VariantAvatars",
    model: Schema.Null,
    message: Schema.Never,
  }).make({
    init: () => null,
    update: ($) => $.model,
    view: (h) =>
      variant.people.length > 1
        ? h.div
            .class(classes.group)
            .children(
              ...avatars.map(({ person, Avatar }) =>
                Avatar(h, { key: person.name })
              )
            )
        : avatars[0].Avatar(h, {}),
  })
}

function mount(root: HTMLElement) {
  // The shell lists the frameworks it links to, and Effect isn't one of them.
  kitchenSink(root, "effect" as never, (slot, variant, env) => {
    void mountEffect(variantAvatars(variant, env), slot)
  })
  document.title = "Avatar kitchen sink · Effect"
}

export { mount }
