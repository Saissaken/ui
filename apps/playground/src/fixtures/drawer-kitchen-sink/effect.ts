import { UiSchema, type View } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { drawer as drawerPrimitive } from "@ui-sdk/core/drawer"
import { Drawer, type SnapPoint } from "@ui-sdk/effect/drawer"
import { contents, createConnected } from "@ui-sdk/effect/primitive"
import { Schema } from "effect"
import { mountEffect } from "../../effect/mount"
import * as classes from "./classes"
import {
  kitchenSink,
  openChangeMessage,
  refuses,
  snapPointChangeMessage,
  snapPointsOf,
  type Env,
} from "./shell"
import { flakyAction, type Variant } from "./variants"

// The adapter has no connected drawer yet, so an outlet outside the drawer
// is made here from the helper `ConnectedPopover` is.
const ConnectedDrawer = createConnected(drawerPrimitive, { outlet: {} })

type DrawerParts = Parameters<
  NonNullable<Parameters<typeof Drawer>[1]["view"]>
>[0]

// A snap point is a fraction, a size like "200px", or "content".
const SnapPointSchema = Schema.Union([Schema.Number, Schema.String])

const VariantMessage = UiSchema.TaggedEnum({
  SetOpen: { open: Schema.Boolean },
  SetSnapPoint: { snapPoint: SnapPointSchema },
})
type VariantMessage = typeof VariantMessage.Type
type H = Html.H<VariantMessage>

// The content besides the title, the description and the actions.
function body(
  h: H,
  variant: Variant,
  onSnap: (point: SnapPoint) => VariantMessage | undefined
): View.Children<VariantMessage> {
  if (variant.body === "scroll") {
    return [
      h.ul
        .class(classes.scroll)
        .attrs({ "aria-label": "Activity", tabindex: "0" })
        .children(
          ...Array.from({ length: 40 }, (_, index) =>
            h.li
              .key(String(index))
              .class(classes.scrollItem)
              .children(`Day ${index + 1}`)
          )
        ),
    ]
  }
  if (variant.body === "tall") {
    return Array.from({ length: 60 }, (_, index) =>
      h.p.key(String(index)).children(`Paragraph ${index + 1}`)
    )
  }
  if (variant.body === "form") {
    return [
      h.div
        .class("flex flex-col gap-3")
        .children(
          h.label
            .class(classes.field)
            .children(
              "Name",
              h.input.class(classes.input).attr("value", "Ada")
            ),
          h.label
            .class(classes.field)
            .children(
              "Email",
              h.input.class(classes.input).attr("type", "email")
            ),
          h.label
            .class(classes.field)
            .children("Notes", h.textarea.class(classes.textarea))
        ),
    ]
  }
  if (variant.body === "snap-buttons") {
    return [
      h.div.class(classes.snapButtons).children(
        ...snapPointsOf(variant).map((point) =>
          h.button
            .key(String(point))
            .class(classes.button)
            .on("click", () => onSnap(point))
            .children(String(point))
        )
      ),
    ]
  }
  return []
}

// The content inside its viewport, while the drawer shows it.
function sheet(
  h: H,
  drawer: DrawerParts,
  panel: View.Input<VariantMessage, any>
) {
  return drawer.present("content")
    ? drawer.present("viewport")
      ? drawer.viewport(h.div).children(panel)
      : panel
    : null
}

// A drawer opened from inside another, `depth` more levels deep.
function nested(
  h: H,
  variant: Variant,
  depth: number,
  env: Env
): View.Node<VariantMessage, any> {
  const level = (variant.nested ?? 0) - depth + 2
  return Drawer(h, {
    key: `level-${level}`,
    props: {
      ...(variant.options?.side && { side: variant.options.side }),
      onOpenChange: (next, details) =>
        env.log(`level ${level} ${openChangeMessage(next, details)}`),
    },
    view: (drawer) => {
      const panel = drawer
        .content(h.div)
        .class(classes.content())
        .children(
          drawer
            .handle(h.button)
            .class(classes.handle)
            .attr("aria-label", "Resize"),
          h.div
            .class(classes.header)
            .children(
              drawer
                .title(h.h2)
                .class(classes.title)
                .children(`Level ${level}`),
              drawer
                .description(h.p)
                .class(classes.description)
                .children("The one beneath scales back.")
            ),
          h.div
            .class(classes.actions)
            .children(
              depth > 1 ? nested(h, variant, depth - 1, env) : null,
              drawer.close(h.button).class(classes.button).children("Close")
            )
        )
      return contents(h).children(
        drawer
          .trigger(h.button)
          .class(classes.trigger)
          .children(`Open level ${level}`),
        drawer.present("backdrop")
          ? drawer.backdrop(h.div).class(classes.backdrop)
          : null,
        sheet(h, drawer, panel)
      )
    },
  })
}

function variantDrawer(variant: Variant, env: Env) {
  const { controlled } = variant
  const short = variant.body === "short"
  const save = { value: "saved", action: flakyAction }
  return Html.component({
    name: "VariantDrawer",
    model: Schema.Struct({ open: Schema.Boolean, snapPoint: SnapPointSchema }),
    message: VariantMessage,
  }).make({
    init: () => ({ open: false, snapPoint: snapPointsOf(variant)[0] }),
    update: ($, message) =>
      VariantMessage.match(message, {
        SetOpen: ({ open }) => $.evolve({ open }),
        SetSnapPoint: ({ snapPoint }) => $.evolve({ snapPoint }),
      }),
    view: (h, model) => {
      const outletContent = "Page behind"
      return contents(h).children(
        h.div.class("flex w-full flex-wrap items-center gap-3").children(
          Drawer(h, {
            props: {
              ...variant.options,
              controller: env.controller,
              container: env.container,
              ...(controlled?.open && { open: model.open }),
              ...(controlled?.snapPoint && {
                snapPoint: model.snapPoint as SnapPoint,
              }),
              onOpenChange: (next, details) =>
                env.log(openChangeMessage(next, details)),
              onOpenChangeComplete: (next) =>
                env.log(`openChangeComplete ${next}`),
              onSnapPointChange: (point, details) => {
                const refused = refuses(variant, point)
                if (refused) {
                  details.cancel()
                }
                env.log(snapPointChangeMessage(point, details, refused))
              },
              onDismissAttempt: (details) =>
                env.log(`dismissAttempt (${details.reason})`),
            },
            // A change nothing canceled reaches the card's own state while
            // the card controls it.
            onEmit: (event) =>
              event._tag === "OpenChange" && controlled?.open
                ? VariantMessage.SetOpen({ open: event.args[0] })
                : event._tag === "SnapPointChange" && controlled?.snapPoint
                  ? VariantMessage.SetSnapPoint({ snapPoint: event.args[0] })
                  : undefined,
            view: (drawer) => {
              const panel = drawer
                .content(h.div, variant.content ?? {})
                .class(classes.content(variant.size))
                .children(
                  short
                    ? null
                    : drawer
                        .handle(h.button)
                        .class(classes.handle)
                        .attr("aria-label", "Resize"),
                  h.div.class(classes.header).children(
                    drawer
                      .title(h.h2)
                      .class(classes.title)
                      .children(variant.title),
                    short
                      ? null
                      : drawer
                          .description(h.p)
                          .class(classes.description)
                          .children(variant.note ?? "A drawer.")
                  ),
                  ...body(h, variant, (point) => {
                    if (controlled?.snapPoint) {
                      return VariantMessage.SetSnapPoint({ snapPoint: point })
                    }
                    env.controller.setSnapPoint(point)
                    return undefined
                  }),
                  h.div.class(classes.actions).children(
                    variant.nested
                      ? nested(h, variant, variant.nested, env)
                      : null,
                    variant.action
                      ? drawer
                          .close(h.button, save)
                          .class(classes.primary)
                          .children(
                            drawer.stateOf("close", save).pending
                              ? "Saving…"
                              : drawer.stateOf("close", save).error
                                ? "Retry"
                                : "Save"
                          )
                      : null,
                    drawer
                      .close(h.button)
                      .class(classes.button)
                      .children("Close")
                  )
                )
              return contents(h).children(
                drawer
                  .trigger(h.button)
                  .class(classes.trigger)
                  .children(variant.trigger ?? "Open"),
                variant.outlet?.inside
                  ? drawer
                      .outlet(h.div, { keyframes: variant.outlet.keyframes })
                      .class(classes.outlet)
                      .children(outletContent)
                  : null,
                drawer.present("backdrop")
                  ? drawer.backdrop(h.div).class(classes.backdrop)
                  : null,
                sheet(h, drawer, panel)
              )
            },
          }),
          controlled?.open
            ? h.label
                .class("flex items-center gap-1.5 text-xs text-neutral-600")
                .children(
                  h.input
                    .attr("type", "checkbox")
                    .checked(model.open)
                    .on("change", ({ checked }) =>
                      VariantMessage.SetOpen({ open: checked })
                    ),
                  "open"
                )
            : null,
          controlled?.snapPoint
            ? h.span
                .class("text-xs text-neutral-600")
                .children(`snapPoint=${JSON.stringify(model.snapPoint)}`)
            : null
        ),
        variant.outlet && !variant.outlet.inside
          ? ConnectedDrawer(h, {
              props: { controller: env.controller },
              view: (remote) =>
                remote
                  .outlet(h.div, {
                    keyframes: variant.outlet!.keyframes,
                  })
                  .class(classes.outlet)
                  .children(outletContent),
            })
          : null
      )
    },
  })
}

function mount(root: HTMLElement) {
  // The shell lists the frameworks it links to, and Effect isn't one of them.
  kitchenSink(root, "effect" as never, (slot, variant, env) => {
    void mountEffect(variantDrawer(variant, env), slot)
  })
  document.title = "Drawer kitchen sink · Effect"
}

export { mount }
