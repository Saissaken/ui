import { Html } from "@effect/ui/html"
import { Field } from "@ui-sdk/effect/field"
import { Slider } from "@ui-sdk/effect/slider"
import { Schema } from "effect"

const thumbs = ["Low", "Medium", "High"]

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
              defaultValue: [10, 20, 70],
              step: 10,
              format: { style: "unit", unit: "percent" },
            },
            view: (slider) =>
              slider.root(h.div).children(
                h.div
                  .attr("data-slot", "row")
                  .children(
                    field.label(h.label).children("Alert thresholds"),
                    slider
                      .value(h.output)
                      .children(slider.stateOf("value").text)
                  ),
                slider.control(h.div).children(
                  slider.track(h.div).children(
                    slider.indicator(h.div),
                    ...thumbs.map((label, index) => {
                      const thumb = { index, id: String(index) }
                      return slider
                        .thumb(h.div.key(String(index)), thumb)
                        .children(
                          slider
                            .thumbInput(h.input, thumb)
                            .attr("aria-label", label)
                        )
                    })
                  )
                ),
                slider.input(h.input)
              ),
          })
        ),
    }),
})

export { Example }
