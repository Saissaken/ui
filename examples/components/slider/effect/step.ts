import { Html } from "@effect/ui/html"
import { Field } from "@ui-sdk/effect/field"
import { Slider, type SliderOptions } from "@ui-sdk/effect/slider"
import { Schema } from "effect"

const thumb = { index: 0, id: "0" }

const sliders: ReadonlyArray<{
  label: string
  props: SliderOptions
  ticks: number
}> = [
  {
    label: "Year",
    props: {
      defaultValue: 2010,
      min: 1990,
      max: 2030,
      step: 5,
      format: { useGrouping: false },
    },
    ticks: 9,
  },
  {
    label: "Opacity",
    props: { defaultValue: 0.5, min: 0, max: 1, step: 0.05 },
    ticks: 21,
  },
]

const ticks = <M>(h: Html.H<M>, count: number) =>
  h.div
    .attrs({ "data-slot": "ticks", "aria-hidden": "true" })
    .children(
      ...Array.from({ length: count }, (_, index) => h.span.key(String(index)))
    )

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    h.div.attr("data-slot", "stack").children(
      ...sliders.map((setting) =>
        Field(h, {
          key: setting.label,
          view: (field) =>
            field.root(h.div).children(
              Slider(h, {
                props: setting.props,
                view: (slider) =>
                  slider
                    .root(h.div)
                    .children(
                      h.div
                        .attr("data-slot", "row")
                        .children(
                          field.label(h.label).children(setting.label),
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
                      ticks(h, setting.ticks),
                      slider.input(h.input)
                    ),
              })
            ),
        })
      )
    ),
})

export { Example }
