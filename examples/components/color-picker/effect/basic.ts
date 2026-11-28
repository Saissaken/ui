import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { formatColor, parseColor, type ColorFormat } from "@ui-sdk/effect/color"
import { ColorPicker } from "@ui-sdk/effect/color-picker"
import { Schema } from "effect"

const formats = [
  { label: "Hex", value: "hex" },
  { label: "RGB", value: "srgb" },
  { label: "HSL", value: "hsl" },
  { label: "OKLCH", value: "oklch" },
] as const satisfies { label: string; value: ColorFormat }[]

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

const hue = { channel: "hue", id: "hue" } as const
const alpha = { channel: "alpha", id: "alpha" } as const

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

const Format = Schema.Literals(["hex", "srgb", "hsl", "oklch"])

const Message = UiSchema.TaggedEnum({
  ChangedValue: { value: Schema.String },
  ChangedFormat: { format: Format },
})

const Example = Html.component({
  name: "Example",
  model: Schema.Struct({ format: Format, value: Schema.String }),
  message: Message,
}).make({
  init: () => ({ format: "hex" as const, value: "#0ea5e9" }),
  update: ($, message) =>
    Message.match(message, {
      ChangedValue: ({ value }) => $.evolve({ value }),
      ChangedFormat: ({ format }) =>
        $.set({
          format,
          value: formatColor(parseColor($.model.value)!, format),
        }),
    }),
  view: (h, { format, value }) =>
    ColorPicker(h, {
      props: { format, value },
      onEmit: (event) =>
        event._tag === "ValueChange"
          ? Message.ChangedValue({ value: event.args[0] })
          : undefined,
      view: (picker) =>
        picker
          .root(h.div)
          .attr("aria-label", "Brand color")
          .children(
            picker.area(h.div).children(picker.areaThumb(h.div)),
            h.div
              .attr("data-slot", "row")
              .children(
                picker
                  .eyeDropper(h.button)
                  .attr("aria-label", "Pick from screen")
                  .children(eyeDropper(h)),
                h.div
                  .attr("data-slot", "color-picker-sliders")
                  .children(
                    picker
                      .slider(h.div.key("hue"), hue)
                      .children(picker.sliderThumb(h.div, hue)),
                    picker
                      .slider(h.div.key("alpha"), alpha)
                      .children(picker.sliderThumb(h.div, alpha))
                  ),
                picker.swatch(h.div)
              ),
            h.div.attr("data-slot", "row").children(
              h.select
                .attr("aria-label", "Format")
                .value(format)
                .on("change", ({ value: next }) => {
                  const option = formats.find((item) => item.value === next)
                  return option
                    ? Message.ChangedFormat({ format: option.value })
                    : undefined
                })
                .children(
                  ...formats.map((option) =>
                    h.option
                      .key(option.value)
                      .attr("value", option.value)
                      .children(option.label)
                  )
                ),
              picker.input(h.input).attr("aria-label", "Color")
            ),
            picker
              .swatches(h.div)
              .attr("aria-label", "Presets")
              .children(
                ...presets.map((preset) =>
                  picker.swatchItem(h.button.key(preset), { value: preset })
                )
              ),
            picker.hiddenInput(h.input)
          ),
    }),
})

export { Example }
