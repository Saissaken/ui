import { Html } from "@effect/ui/html"
import { Field } from "@ui-sdk/effect/field"
import { Slider } from "@ui-sdk/effect/slider"
import { Schema } from "effect"

const thumb = { index: 0, id: "0" }

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    Field(h, {
      view: (field) =>
        field.root(h.div).children(
          Slider(h, {
            props: {
              defaultValue: 100,
              min: 25,
              max: 400,
              largeStep: 25,
              format: { style: "unit", unit: "percent" },
            },
            view: (slider) =>
              slider
                .root(h.div)
                .children(
                  h.div
                    .attr("data-slot", "row")
                    .children(
                      field.label(h.label).children("Zoom"),
                      slider
                        .value(h.output)
                        .children(slider.stateOf("value").text)
                    ),
                  slider
                    .control(h.div)
                    .children(
                      slider
                        .track(h.div)
                        .children(
                          slider.indicator(h.div),
                          slider
                            .thumb(h.div, thumb)
                            .children(slider.thumbInput(h.input, thumb))
                        )
                    ),
                  slider.input(h.input)
                ),
          })
        ),
    }),
})

export { Example }
