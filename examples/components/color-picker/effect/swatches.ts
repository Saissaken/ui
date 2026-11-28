import { Html } from "@effect/ui/html"
import { ColorPicker } from "@ui-sdk/effect/color-picker"
import { Schema } from "effect"

const presets = [
  "#ef4444",
  "#f97316",
  "#eab308",
  "#22c55e",
  "#0ea5e9",
  "#6366f1",
  "#a855f7",
  "#ec4899",
]

const channels = ["red", "green", "blue"] as const

const eyeDropper = <M>(h: Html.H<M>) =>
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
      h.path.attr(
        "d",
        "m12 9-8.414 8.414A2 2 0 0 0 3 18.828v1.344a2 2 0 0 1-.586 1.414A2 2 0 0 1 3.828 21h1.344a2 2 0 0 0 1.414-.586L15 12"
      ),
      h.path.attr(
        "d",
        "m18 9 .4.4a1 1 0 1 1-3 3l-3.8-3.8a1 1 0 1 1 3-3l.4.4 3.4-3.4a1 1 0 1 1 3 3z"
      ),
      h.path.attr("d", "m2 22 .414-.414")
    )

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    ColorPicker(h, {
      props: { space: "srgb", format: "hex", defaultValue: "#0ea5e9" },
      view: (picker) =>
        picker
          .root(h.div)
          .attr("aria-label", "Label color")
          .children(
            picker
              .swatches(h.div)
              .attr("aria-label", "Presets")
              .children(
                ...presets.map((preset) =>
                  picker.swatchItem(h.button.key(preset), { value: preset })
                )
              ),
            h.div
              .attr("data-slot", "row")
              .children(
                ...channels.map((channel) =>
                  picker.channelInput(h.input.key(channel), { channel })
                ),
                picker
                  .eyeDropper(h.button)
                  .attr("aria-label", "Pick from screen")
                  .children(eyeDropper(h))
              ),
            picker.hiddenInput(h.input)
          ),
    }),
})

export { Example }
