import { Html } from "@effect/ui/html"
import { Field } from "@ui-sdk/effect/field"
import { NumberInput } from "@ui-sdk/effect/number-input"
import { Schema } from "effect"

const icon = <M>(h: Html.H<M>) =>
  h.svg.attrs({
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    "stroke-width": "2",
    "stroke-linecap": "round",
    "stroke-linejoin": "round",
    "aria-hidden": "true",
  })

const MinusIcon = <M>(h: Html.H<M>) =>
  icon(h).children(h.path.attr("d", "M5 12h14"))

const PlusIcon = <M>(h: Html.H<M>) =>
  icon(h).children(h.path.attr("d", "M5 12h14"), h.path.attr("d", "M12 5v14"))

const fields = [
  {
    label: "Preis",
    locale: "de-DE",
    defaultValue: 1234.5,
    step: 0.01,
    format: { style: "currency", currency: "EUR" },
  },
  {
    label: "Budget",
    locale: "en-IN",
    defaultValue: 1234567,
    step: 1000,
    format: { style: "currency", currency: "INR", maximumFractionDigits: 0 },
  },
] satisfies {
  label: string
  locale: string
  defaultValue: number
  step: number
  format: Intl.NumberFormatOptions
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
      ...fields.map(({ label, ...options }) =>
        Field(h, {
          key: label,
          view: (field) =>
            field.root(h.div).children(
              field.label(h.label).children(label),
              NumberInput(h, {
                props: { ...options, min: 0 },
                view: (input) =>
                  input
                    .root(h.div)
                    .children(
                      input
                        .group(h.div)
                        .children(
                          input
                            .decrement(h.button)
                            .attr("aria-label", "Decrease")
                            .children(MinusIcon(h)),
                          input.control(h.input),
                          input
                            .increment(h.button)
                            .attr("aria-label", "Increase")
                            .children(PlusIcon(h))
                        ),
                      input.hiddenInput(h.input)
                    ),
              }),
              field
                .description(h.p)
                .children(`Formatted for ${options.locale}.`)
            ),
        })
      )
    ),
})

export { Example }
