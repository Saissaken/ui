import { Html } from "@effect/ui/html"
import { FieldSet } from "@ui-sdk/effect/field"
import { RadioGroup } from "@ui-sdk/effect/radio"
import { Schema } from "effect"

const periods = [
  { value: "monthly", label: "Monthly", price: "$12 per month" },
  { value: "yearly", label: "Yearly", price: "$120 per year" },
]

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) => {
    const legend = h.id("legend")
    const description = h.id("description")
    return FieldSet(h, {
      view: (set) =>
        set.set(h.fieldset).children(
          set.legend(h.legend).attr("id", legend).children("Billing period"),
          set
            .description(h.p)
            .attr("id", description)
            .children("Yearly billing gets you two months free."),
          RadioGroup(h, {
            props: { defaultValue: "monthly" },
            view: (group) =>
              group
                .group(h.div)
                .attrs({
                  "aria-labelledby": legend,
                  "aria-describedby": description,
                })
                .children(
                  ...periods.map((period) => {
                    const value = period.value
                    return h.label
                      .key(value)
                      .attr("data-slot", "label")
                      .children(
                        group
                          .root(h.button, { value })
                          .children(
                            group.present("indicator", { value })
                              ? group.indicator(h.span, { value })
                              : null
                          ),
                        group.input(h.input, { value }),
                        period.label,
                        h.span
                          .attr("data-slot", "hint")
                          .children(`(${period.price})`)
                      )
                  })
                ),
          })
        ),
    })
  },
})

export { Example }
