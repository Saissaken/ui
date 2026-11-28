import { Html } from "@effect/ui/html"
import { Meter, type MeterOptions } from "@ui-sdk/effect/meter"
import { Schema } from "effect"

const meters: (MeterOptions & { label: string })[] = [
  {
    label: "Storage",
    value: 120,
    max: 250,
    format: { style: "unit", unit: "gigabyte" },
  },
  {
    label: "Budget",
    value: 1840,
    max: 2500,
    format: { style: "currency", currency: "USD", maximumFractionDigits: 0 },
  },
  {
    label: "Seats",
    value: 18,
    max: 25,
    format: (seats: number) => `${seats} of 25 seats`,
  },
  { label: "Auslastung", value: 40, locale: "de-DE" },
]

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    h.div.attr("data-slot", "stack").children(
      ...meters.map(({ label, ...props }) =>
        Meter(h, {
          key: label,
          props,
          view: (meter) =>
            meter
              .root(h.div)
              .children(
                meter.label(h.span).children(label),
                meter.value(h.span).children(meter.stateOf("value").text),
                meter.track(h.div).children(meter.indicator(h.div))
              ),
        })
      )
    ),
})

export { Example }
