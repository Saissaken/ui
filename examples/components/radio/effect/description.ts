import { Html } from "@effect/ui/html"
import { Field } from "@ui-sdk/effect/field"
import { RadioGroup } from "@ui-sdk/effect/radio"
import { Schema } from "effect"

const frequencies = [
  { value: "instant", label: "Instantly", description: "An email right away." },
  {
    value: "daily",
    label: "Daily digest",
    description: "One email each morning.",
  },
  {
    value: "weekly",
    label: "Weekly digest",
    description: "A summary every Monday.",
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
          field.label(h.label).children("Email notifications"),
          RadioGroup(h, {
            props: { defaultValue: "daily" },
            view: (group) =>
              group.group(h.div).children(
                ...frequencies.map((frequency) => {
                  const value = frequency.value
                  return Field(h, {
                    key: value,
                    view: (row) =>
                      row
                        .root(h.div)
                        .children(
                          group
                            .root(h.button, { value })
                            .children(
                              group.present("indicator", { value })
                                ? group.indicator(h.span, { value })
                                : null
                            ),
                          group.input(h.input, { value }),
                          h.div
                            .attr("data-slot", "stack")
                            .children(
                              row.label(h.label).children(frequency.label),
                              row
                                .description(h.p)
                                .children(frequency.description)
                            )
                        ),
                  })
                })
              ),
          })
        ),
    }),
})

export { Example }
