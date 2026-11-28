import { Html } from "@effect/ui/html"
import { ColorPicker } from "@ui-sdk/effect/color-picker"
import { Popover } from "@ui-sdk/effect/popover"
import { contents } from "@ui-sdk/effect/primitive"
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
      props: { defaultValue: "#22c55e" },
      view: (picker) =>
        picker
          .root(h.div)
          .attr("aria-label", "Background")
          .children(
            Popover(h, {
              view: (popover) =>
                contents(h).children(
                  popover
                    .trigger(h.button)
                    .attr("aria-label", "Background")
                    .children(picker.swatch(h.div)),
                  popover.present("content")
                    ? popover
                        .content(h.div)
                        .children(
                          picker.area(h.div).children(picker.areaThumb(h.div)),
                          picker
                            .slider(h.div, hue)
                            .children(picker.sliderThumb(h.div, hue)),
                          picker.input(h.input).attr("aria-label", "Hex")
                        )
                    : null
                ),
            }),
            picker.hiddenInput(h.input)
          ),
    }),
})

export { Example }
