import { Html } from "@effect/ui/html"
import { contents } from "@ui-sdk/effect/primitive"
import { Tooltip } from "@ui-sdk/effect/tooltip"
import { Schema } from "effect"

const sides = [
  { side: "right", label: "يمين" },
  { side: "top", label: "أعلى" },
  { side: "bottom", label: "أسفل" },
  { side: "left", label: "يسار" },
] as const

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    h.div.attrs({ dir: "rtl", "data-slot": "row" }).children(
      ...sides.map(({ side, label }) => {
        const content = { side, align: "start", sideOffset: 8 } as const
        return Tooltip(h, {
          key: side,
          view: (tooltip) =>
            contents(h).children(
              tooltip.trigger(h.button).children(label),
              tooltip.present("content", content)
                ? tooltip
                    .content(h.div, content)
                    .children(tooltip.arrow(h.div), "أضف إلى المكتبة")
                : null
            ),
        })
      })
    ),
})

export { Example }
