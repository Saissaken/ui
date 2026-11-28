import { Html } from "@effect/ui/html"
import { Field } from "@ui-sdk/effect/field"
import { RadioGroup } from "@ui-sdk/effect/radio"
import { Schema } from "effect"

const plans = [
  {
    value: "hobby",
    label: "Hobby",
    description: "Free for personal projects.",
  },
  {
    value: "pro",
    label: "Pro",
    description: "$20 per month for growing teams.",
  },
  {
    value: "enterprise",
    label: "Enterprise",
    description: "Custom pricing and support.",
  },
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
          field.label(h.label).children("Plan"),
          RadioGroup(h, {
            props: { defaultValue: "hobby" },
            view: (group) =>
              group.group(h.div).children(
                ...plans.map((plan) => {
                  const value = plan.value
                  return h.label
                    .key(value)
                    .attr("data-slot", "card")
                    .children(
                      h.span
                        .attr("data-slot", "stack")
                        .children(
                          h.span(plan.label),
                          h.span
                            .attr("data-slot", "hint")
                            .children(plan.description)
                        ),
                      group
                        .root(h.button, { value })
                        .children(
                          group.present("indicator", { value })
                            ? group.indicator(h.span, { value })
                            : null
                        ),
                      group.input(h.input, { value })
                    )
                })
              ),
          })
        ),
    }),
})

export { Example }
