import { Html } from "@effect/ui/html"
import { Field } from "@ui-sdk/effect/field"
import { Slider } from "@ui-sdk/effect/slider"
import { Schema } from "effect"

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
              defaultValue: [25, 50],
              step: 5,
              format: {
                style: "currency",
                currency: "USD",
                maximumFractionDigits: 0,
              },
            },
            view: (slider) =>
              slider.root(h.div).children(
                h.div
                  .attr("data-slot", "row")
                  .children(
                    field.label(h.label).children("Price"),
                    slider
                      .value(h.output)
                      .children(slider.stateOf("value").text)
                  ),
                slider.control(h.div).children(
                  slider.track(h.div).children(
                    slider.indicator(h.div),
                    ...["Minimum price", "Maximum price"].map(
                      (label, index) => {
                        const thumb = { index, id: String(index) }
                        return slider
                          .thumb(h.div.key(String(index)), thumb)
                          .children(
                            slider
                              .thumbInput(h.input, thumb)
                              .attr("aria-label", label)
                          )
                      }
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
