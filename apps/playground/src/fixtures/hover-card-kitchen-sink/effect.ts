import { UiSchema, type View } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { hoverCard } from "@ui-sdk/core/hover-card"
import { HoverCard } from "@ui-sdk/effect/hover-card"
import { contents, createConnected } from "@ui-sdk/effect/primitive"
import { Tooltip } from "@ui-sdk/effect/tooltip"
import { Schema } from "effect"
import { mountEffect } from "../../effect/mount"
import * as classes from "./classes"
import { kitchenSink, type Env } from "./shell"
import { authors, type Variant } from "./variants"

type Message = typeof FixtureMessage.Type
type H = Html.H<Message>

const FixtureMessage = UiSchema.TaggedEnum({
  ChangedOpen: { open: Schema.Boolean },
})

// A trigger outside the card, which finds it through its controller. The
// adapter has none for hover cards, so it's made here as the popover's is.
const ConnectedHoverCard = createConnected(hoverCard, { trigger: {} })

// What the card holds.
function body(h: H, variant: Variant, name: string): View.Children<Message> {
  const heading = h.div
    .class("flex items-center gap-3")
    .children(
      h.div
        .class(classes.avatar)
        .attr("aria-hidden", "true")
        .children(name.slice(0, 1).toUpperCase()),
      h.div.children(
        h.div.class(classes.name).children(name),
        h.div.class(classes.handle).children(`@${name}`)
      )
    )
  const bio = h.p
    .class(classes.bio)
    .children(variant.note ?? "Writes about headless components.")
  if (variant.body === "text") {
    return [heading, bio]
  }
  if (variant.body === "long") {
    return [
      heading,
      ...Array.from({ length: 30 }, (_, index) =>
        h.p.key(String(index)).children(`Line ${index + 1}`)
      ),
    ]
  }
  if (variant.body === "tooltip") {
    return [
      heading,
      bio,
      h.div.class("mt-3").children(
        Tooltip(h, {
          props: { delay: 100 },
          view: (tooltip) =>
            contents(h).children(
              tooltip
                .trigger(h.button)
                .class(classes.button)
                .children("Follow"),
              tooltip.present("content", { sideOffset: 6 })
                ? tooltip
                    .content(h.div, { sideOffset: 6 })
                    .class(classes.tooltip)
                    .children(`Get updates from @${name}`)
                : null
            ),
        })
      ),
    ]
  }
  return [
    heading,
    bio,
    h.div
      .class("mt-3 flex items-center gap-3")
      .children(
        h.a
          .attr("href", `#${name}`)
          .class(classes.link)
          .children("View profile"),
        h.button.class(classes.button).children("Follow")
      ),
  ]
}

// One component per card, made with the card's variant and environment.
function fixture(variant: Variant, env: Env) {
  const content = {
    sideOffset: 8,
    ...variant.content,
    anchor: env.anchor,
  }

  // The card, with its trigger when it has one inside.
  const card = (h: H, open: boolean, trigger: boolean) =>
    HoverCard(h, {
      props: {
        ...variant.options,
        ...(variant.controlled && { open }),
        ...(variant.controller && { controller: env.controller }),
        onOpenChange: (next, details) =>
          env.log(`openChange ${next} (${details.reason})`),
        onOpenChangeComplete: (next) => env.log(`openChangeComplete ${next}`),
      },
      onEmit: (event) =>
        event._tag === "OpenChange" && variant.controlled
          ? FixtureMessage.ChangedOpen({ open: event.args[0] })
          : undefined,
      view: (hover) =>
        contents(h).children(
          trigger
            ? hover
                .trigger(h.a)
                .attr("href", `#${variant.id}`)
                .class(classes.trigger)
                .children(variant.trigger ?? `@${variant.id}`)
            : null,
          hover.present("content", content)
            ? hover
                .content(h.div, content)
                .class(
                  classes.content(variant.animation, variant.body === "long")
                )
                .children(
                  variant.arrow !== false
                    ? hover.arrow(h.div).class(classes.arrow)
                    : null,
                  ...body(
                    h,
                    variant,
                    variant.controller
                      ? String(hover.stateOf("content").payload ?? "nobody")
                      : variant.id
                  )
                )
            : null
        ),
    })

  return Html.component({
    name: "VariantHoverCard",
    model: Schema.Boolean,
    message: FixtureMessage,
  }).make({
    init: () => false,
    update: (_$, message) =>
      FixtureMessage.match(message, { ChangedOpen: ({ open }) => open }),
    view: (h, open) => {
      if (variant.controller) {
        return h.div.class("flex gap-3").children(
          ...authors.map((author) =>
            ConnectedHoverCard(h, {
              key: author,
              props: { controller: env.controller! },
              view: (remote) =>
                remote
                  .trigger(h.a, { payload: author })
                  .attr("href", `#${author}`)
                  .class(classes.trigger)
                  .children(`@${author}`),
            })
          ),
          card(h, open, false)
        )
      }
      return h.div.class("flex items-center gap-3").children(
        card(h, open, true),
        variant.controlled
          ? h.label
              .class("flex items-center gap-1.5 text-xs text-neutral-600")
              .children(
                h.input
                  .attr("type", "checkbox")
                  .checked(open)
                  .on("change", ({ checked }) =>
                    FixtureMessage.ChangedOpen({ open: checked })
                  ),
                "open"
              )
          : null
      )
    },
  })
}

function mount(root: HTMLElement) {
  // The shell names React, Vue and web components only, so its framework
  // links leave Effect out, and the title is set after it. Effect UI renders
  // popups in place, so a portaled variant's card stays by its link.
  kitchenSink(root, "effect" as never, (slot, variant, env) => {
    void mountEffect(fixture(variant, env), slot)
  })
  document.title = "Hover card kitchen sink · Effect"
}

export { fixture, mount }
