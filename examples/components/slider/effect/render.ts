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
            props: { defaultValue: 60 },
            view: (slider) =>
              slider
                .root(h.div)
                .children(
                  h.div
                    .attr("data-slot", "row")
                    .children(
                      field.label(h.label).children("Brightness"),
                      slider
                        .value(h.output)
                        .children(`${slider.stateOf("value").text}%`)
                    ),
                  slider
                    .control(h.div)
                    .children(
                      slider
                        .track(h.div)
                        .children(
                          slider.indicator(h.div),
                          slider
                            .thumb(h.span, thumb)
                            .children(
                              h.span
                                .attr("data-slot", "output")
                                .children(
                                  String(
                                    slider.stateOf("thumb", thumb).thumbValue
                                  )
                                ),
                              slider.thumbInput(h.input, thumb)
                            )
                        )
                    ),
                  slider.input(h.input)
                ),
          })
        ),
    }),
})

export { Example }
