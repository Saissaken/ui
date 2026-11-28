import { Html } from "@effect/ui/html"
import { Field } from "@ui-sdk/effect/field"
import { RadioGroup } from "@ui-sdk/effect/radio"
import { Schema } from "effect"

const plans = [
  { value: "free", label: "Free" },
  { value: "pro", label: "Pro" },
  { value: "team", label: "Team" },
]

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
          field.label(h.label).children("Your plan"),
          field.description(h.p).children("Ask an admin to change plans."),
          RadioGroup(h, {
            props: { defaultValue: "pro", readOnly: true },
            view: (group) =>
              group.group(h.div).children(
                ...plans.map((plan) => {
                  const value = plan.value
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
                      plan.label
                    )
                })
              ),
          })
        ),
    }),
})

export { Example }
