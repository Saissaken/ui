import { Html } from "@effect/ui/html"
import { Field, fieldControlId } from "@ui-sdk/effect/field"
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
              thumbInputId: fieldControlId(field),
              defaultValue: 0.3,
              format: { style: "percent" },
              min: 0,
              max: 1,
              step: 0.01,
            },
            view: (slider) =>
              slider
                .root(h.div)
                .children(
                  h.div
                    .attr("data-slot", "row")
                    .children(
                      field.label(h.label).children("Volume"),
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
          }),
          field.description(h.p).children("How loud notifications play.")
        ),
    }),
})

export { Example }
