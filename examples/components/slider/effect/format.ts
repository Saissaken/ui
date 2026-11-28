import { Html } from "@effect/ui/html"
import { Field } from "@ui-sdk/effect/field"
import { Slider } from "@ui-sdk/effect/slider"
import { Schema } from "effect"

const thumb = { index: 0, id: "0" }

const sliders = [
  {
    label: "Budget",
    defaultValue: 40,
    max: 100,
    step: 1,
    format: { style: "currency", currency: "USD", maximumFractionDigits: 0 },
  },
  {
    label: "Opacity",
    defaultValue: 0.6,
    max: 1,
    step: 0.01,
    format: { style: "percent" },
  },
  {
    label: "Weight",
    defaultValue: 20,
    max: 50,
    step: 0.5,
    format: { style: "unit", unit: "kilogram" },
  },
  {
    label: "Duration",
    defaultValue: 90,
    max: 600,
    step: 15,
    format: (seconds: number) =>
      `${Math.floor(seconds / 60)} min ${seconds % 60} s`,
  },
  {
    label: "Preis",
    defaultValue: 40,
    max: 100,
    step: 1,
    format: { style: "currency", currency: "EUR" },
    locale: "de-DE",
  },
] satisfies {
  label: string
  defaultValue: number
  max: number
  step: number
  format: Intl.NumberFormatOptions | ((value: number) => string)
  locale?: string
}[]

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    h.div.attr("data-slot", "stack").children(
      ...sliders.map(({ label, ...options }) =>
        Field(h, {
          key: label,
          view: (field) =>
            field.root(h.div).children(
              Slider(h, {
                props: options,
                view: (slider) =>
                  slider
                    .root(h.div)
                    .children(
                      h.div
                        .attr("data-slot", "row")
                        .children(
                          field.label(h.label).children(label),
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
        })
      )
    ),
})

export { Example }
