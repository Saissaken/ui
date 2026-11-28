import { UiSchema, type View } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Popover } from "@ui-sdk/effect/popover"
import { contents } from "@ui-sdk/effect/primitive"
import { Schema } from "effect"
import { mountEffect } from "../../effect/mount"
import * as classes from "./classes"
import { kitchenSink, type Env } from "./shell"
import type { Variant } from "./variants"

const VariantMessage = UiSchema.TaggedEnum({
  SetOpen: { open: Schema.Boolean },
})
type VariantMessage = typeof VariantMessage.Type

type H = Html.H<VariantMessage>

// What the popover holds beside its title, description and buttons.
function body(h: H, variant: Variant): View.Children<VariantMessage> {
  if (variant.body === "text") {
    return []
  }
  if (variant.body === "long") {
    return Array.from({ length: 30 }, (_, index) =>
      h.p.key(String(index)).children(`Line ${index + 1}`)
    )
  }
  if (variant.body === "nested") {
    return [
      Popover(h, {
        view: (nested) =>
          contents(h).children(
            nested.trigger(h.button).class(classes.trigger).children("More"),
            nested.present("content", { sideOffset: 8 })
              ? nested
                  .content(h.div, { sideOffset: 8 })
                  .class(classes.content())
                  .children(
                    nested.arrow(h.div).class(classes.arrow),
                    nested
                      .title(h.h2)
                      .class(classes.title)
                      .children("More options"),
                    nested
                      .close(h.button)
                      .class(classes.button)
                      .children("Done")
                  )
              : null
          ),
      }),
    ]
  }
  return [
    h.label
      .class("mb-3 flex flex-col gap-1")
      .children("Name", h.input.class(classes.input).attr("value", "Ada")),
  ]
}

// One card's popover, its own component so each keeps its state.
function variantPopover(variant: Variant, env: Env) {
  return Html.component({
    name: "VariantPopover",
    model: Schema.Boolean,
    message: VariantMessage,
  }).make({
    init: () => false,
    update: (_$, message) =>
      VariantMessage.match(message, { SetOpen: ({ open }) => open }),
    view: (h, open) =>
      h.div.class("flex items-center gap-3").children(
        Popover(h, {
          props: {
            ...variant.options,
            controller: env.controller,
            container: env.container,
            ...(variant.controlled && { open }),
            onOpenChange: (next, details) =>
              env.log(`openChange ${next} (${details.reason})`),
          },
          onEmit: (event) =>
            event._tag === "OpenChange" && variant.controlled
              ? VariantMessage.SetOpen({ open: event.args[0] })
              : undefined,
          view: (popover) => {
            const content = {
              sideOffset: 8,
              ...variant.content,
              anchor: env.anchor,
            }
            const panel = popover
              .content(h.div, content)
              .class(classes.content(variant.animation))
              .children(
                variant.arrow !== false
                  ? popover.arrow(h.div).class(classes.arrow)
                  : null,
                variant.titled !== false
                  ? popover
                      .title(h.h2)
                      .class(classes.title)
                      .children(variant.title)
                  : null,
                popover
                  .description(h.p)
                  .class(classes.description)
                  .children(variant.note ?? "A popover."),
                ...body(h, variant),
                h.div.class("flex gap-2").children(
                  h.button
                    .class(classes.button)
                    .attr("data-save", "")
                    .on("click", () => {
                      env.log("save")
                      return undefined
                    })
                    .children("Save"),
                  popover
                    .close(h.button)
                    .class(classes.button)
                    .children("Close")
                )
              )
            return contents(h).children(
              popover
                .trigger(h.button)
                .class(classes.trigger)
                .children(variant.trigger ?? "Open"),
              popover.present("content", content)
                ? popover.present("viewport")
                  ? popover.viewport(h.div).children(panel)
                  : panel
                : null
            )
          },
        }),
        variant.controlled
          ? h.label
              .class("flex items-center gap-1.5 text-xs text-neutral-600")
              .children(
                h.input
                  .attr("type", "checkbox")
                  .checked(open)
                  .on("change", ({ checked }) =>
                    VariantMessage.SetOpen({ open: checked })
                  ),
                "open"
              )
          : null
      ),
  })
}

function mount(root: HTMLElement) {
  // The shell lists the frameworks it links to, and Effect isn't one of them.
  kitchenSink(root, "effect" as never, (slot, variant, env) => {
    void mountEffect(variantPopover(variant, env), slot)
  })
  document.title = "Kitchen sink · Effect"
}

export { mount }
