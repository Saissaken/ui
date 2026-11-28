import { Html } from "@effect/ui/html"
import { ColorPicker } from "@ui-sdk/effect/color-picker"
import { Schema } from "effect"

const hue = { channel: "hue", id: "hue" } as const

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    ColorPicker(h, {
      props: { defaultValue: "#0ea5e9", disabled: true },
      view: (picker) =>
        picker
          .root(h.div)
          .attr("aria-label", "Brand color")
          .children(
            picker.area(h.div).children(picker.areaThumb(h.div)),
            picker.slider(h.div, hue).children(picker.sliderThumb(h.div, hue)),
            picker.input(h.input).attr("aria-label", "Hex"),
            picker.hiddenInput(h.input)
          ),
    }),
})

export { Example }
