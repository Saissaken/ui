import { Html } from "@effect/ui/html"
import { Field } from "@ui-sdk/effect/field"
import { Slider } from "@ui-sdk/effect/slider"
import { Schema } from "effect"

const time = (minutes: number) =>
  `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, "0")}`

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
              defaultValue: [540, 1020],
              min: 0,
              max: 1440,
              step: 15,
              minStepsBetweenThumbs: 16,
              format: time,
            },
            view: (slider) =>
              slider.root(h.div).children(
                h.div
                  .attr("data-slot", "row")
                  .children(
                    field.label(h.label).children("Opening hours"),
                    slider
                      .value(h.output)
                      .children(slider.stateOf("value").text)
                  ),
                slider.control(h.div).children(
                  slider.track(h.div).children(
                    slider.indicator(h.div),
                    ...["Opens", "Closes"].map((label, index) => {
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
