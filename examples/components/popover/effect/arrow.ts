import { Component, Mount, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Popover, type PopoverOptions } from "@ui-sdk/effect/popover"
import { contents } from "@ui-sdk/effect/primitive"
import { Effect, Schema } from "effect"

const sides = [
  { value: "top", label: "Top" },
  { value: "right", label: "Right" },
  { value: "bottom", label: "Bottom" },
  { value: "left", label: "Left" },
] as const

const Side = Schema.Literals(["top", "right", "bottom", "left"])

let controls: Element | undefined

const KeepControls = Mount.make("KeepControls", {}, (node: Element) =>
  Effect.sync(() => {
    controls = node
    return Component.noop
  })
)

const keepOpenFromControls: PopoverOptions["onOpenChange"] = (
  _open,
  details
) => {
  const target = details.event?.target
  const inControls = target instanceof Node && controls?.contains(target)
  if (inControls && details.reason !== "escape-key") {
    details.cancel()
  }
}

const Message = UiSchema.TaggedEnum({
  ChoseSide: { side: Side },
  ChangedOpen: { open: Schema.Boolean },
})

const Example = Html.component({
  name: "Example",
  model: Schema.Struct({ open: Schema.Boolean, side: Side }),
  message: Message,
}).make({
  init: () => ({ open: false, side: "bottom" as const }),
  update: ($, message) =>
    Message.match(message, {
      ChoseSide: ({ side }) => $.evolve({ side }),
      ChangedOpen: ({ open }) => $.evolve({ open }),
    }),
  view: (h, model) => {
    const placement = { side: model.side, sideOffset: 10, arrowPadding: 12 }
    return h.div.attr("data-slot", "stack").children(
      h.div
        .attrs({ "data-slot": "controls", role: "group", "aria-label": "Side" })
        .onMount(KeepControls())
        .children(
          ...sides.map((option) =>
            h.button
              .key(option.value)
              .attrs({
                type: "button",
                "data-size": "sm",
                "aria-pressed": model.side === option.value ? "true" : "false",
              })
              .on("click", () => Message.ChoseSide({ side: option.value }))
              .children(option.label)
          )
        ),
      Popover(h, {
        props: { open: model.open, onOpenChange: keepOpenFromControls },
        onEmit: (event) =>
          event._tag === "OpenChange"
            ? Message.ChangedOpen({ open: event.args[0] })
            : undefined,
        view: (popover) =>
          contents(h).children(
            popover
              .trigger(h.button)
              .attr("aria-label", "Help")
              .children(
                h.svg
                  .attrs({
                    viewBox: "0 0 24 24",
                    fill: "none",
                    stroke: "currentColor",
                    "stroke-width": "2",
                    "stroke-linecap": "round",
                    "stroke-linejoin": "round",
                    "aria-hidden": "true",
                  })
                  .children(
                    h.circle.attrs({ cx: "12", cy: "12", r: "10" }),
                    h.path.attr("d", "M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"),
                    h.path.attr("d", "M12 17h.01")
                  )
              ),
            popover.present("content", placement)
              ? popover
                  .content(h.div, placement)
                  .children(
                    popover.present("arrow") ? popover.arrow(h.div) : null,
                    popover.title(h.h2).children("Keyboard shortcuts"),
                    popover
                      .description(h.p)
                      .children("Press ? anywhere to see them all.")
                  )
              : null
          ),
      })
    )
  },
})

export { Example }
