import { Html } from "@effect/ui/html"
import { ColorPicker } from "@ui-sdk/effect/color-picker"
import { Schema } from "effect"

const hue = { channel: "hue", id: "hue" } as const
const alpha = { channel: "alpha", id: "alpha" } as const

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    ColorPicker(h, {
      props: { space: "oklch", defaultValue: "oklch(0.62 0.19 259)" },
      view: (picker) =>
        picker
          .root(h.div)
          .attr("aria-label", "Accent")
          .children(
            picker
              .area(h.div)
              .children(picker.areaCanvas(h.canvas), picker.areaThumb(h.div)),
            picker
              .slider(h.div.key("hue"), hue)
              .children(picker.sliderThumb(h.div, hue)),
            picker
              .slider(h.div.key("alpha"), alpha)
              .children(picker.sliderThumb(h.div, alpha)),
            h.div
              .attr("data-slot", "row")
              .children(
                picker.swatch(h.div),
                picker.input(h.input).attr("aria-label", "OKLCH")
              ),
            picker.hiddenInput(h.input)
          ),
    }),
})

export { Example }
