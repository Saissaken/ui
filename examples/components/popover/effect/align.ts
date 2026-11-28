import { Html } from "@effect/ui/html"
import { Popover } from "@ui-sdk/effect/popover"
import { contents } from "@ui-sdk/effect/primitive"
import { Schema } from "effect"

const aligns = [
  { value: "start", label: "Start" },
  { value: "center", label: "Center" },
  { value: "end", label: "End" },
] as const

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    h.div.attr("data-slot", "row").children(
      ...aligns.map((align) => {
        const placement = { align: align.value, sideOffset: 8 }
        return Popover(h, {
          key: align.value,
          view: (popover) =>
            contents(h).children(
              popover.trigger(h.button).children(align.label),
              popover.present("content", placement)
                ? popover
                    .content(h.div, placement)
                    .children(
                      popover.title(h.h2).children("Delivery window"),
                      popover
                        .description(h.p)
                        .children("Arrives Tuesday between 9 AM and noon.")
                    )
                : null
            ),
        })
      })
    ),
})

export { Example }
