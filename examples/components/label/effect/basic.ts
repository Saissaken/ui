import { Html } from "@effect/ui/html"
import { Label } from "@ui-sdk/effect/label"
import { RadioGroup } from "@ui-sdk/effect/radio"
import { Schema } from "effect"

const speeds = [
  { value: "standard", label: "Standard" },
  { value: "express", label: "Express" },
  { value: "overnight", label: "Overnight" },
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
      Label(h, {
        key: "label",
        view: (label) =>
          label
            .root(h.label)
            .attr("for", "shipping-speed")
            .children("Shipping speed"),
      }),
      RadioGroup(h, {
        key: "group",
        props: { defaultValue: "standard" },
        view: (radios) =>
          radios
            .group(h.div)
            .attr("id", "shipping-speed")
            .children(
              ...speeds.map(({ value, label }) =>
                Label(h, {
                  key: value,
                  view: (speed) =>
                    speed
                      .root(h.label)
                      .children(
                        radios
                          .root(h.button, { value })
                          .children(
                            radios.present("indicator", { value })
                              ? radios.indicator(h.span, { value })
                              : null
                          ),
                        radios.input(h.input, { value }),
                        label
                      ),
                })
              )
            ),
      })
    ),
})

export { Example }
