import { Html } from "@effect/ui/html"
import { contents } from "@ui-sdk/effect/primitive"
import { Tooltip } from "@ui-sdk/effect/tooltip"
import { Schema } from "effect"

const sides = [
  { side: "top", label: "Top" },
  { side: "left", label: "Left" },
  { side: "right", label: "Right" },
  { side: "bottom", label: "Bottom" },
] as const

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    h.div.attr("data-slot", "grid").children(
      ...sides.map(({ side, label }) => {
        const content = { side }
        return Tooltip(h, {
          key: side,
          view: (tooltip) =>
            contents(h).children(
              tooltip.trigger(h.button).children(label),
              tooltip.present("content", content)
                ? tooltip.content(h.div, content).children("Add to library")
                : null
            ),
        })
      })
    ),
})

export { Example }
