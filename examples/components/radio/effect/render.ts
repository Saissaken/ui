import { Html } from "@effect/ui/html"
import { Field } from "@ui-sdk/effect/field"
import { RadioGroup } from "@ui-sdk/effect/radio"
import { Schema } from "effect"

const options = [
  {
    value: "all",
    label: "Everything",
    description: "Every message and update.",
  },
  {
    value: "mentions",
    label: "Mentions",
    description: "Only when someone mentions you.",
  },
  { value: "none", label: "Nothing", description: "Turn notifications off." },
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
          field.label(h.label).children("Notify me about"),
          RadioGroup(h, {
            props: { defaultValue: "mentions" },
            view: (group) =>
              group.group(h.div).children(
                ...options.flatMap((option) => {
                  const value = option.value
                  const label = h.id(`${value}-label`)
                  const description = h.id(`${value}-description`)
                  return [
                    group
                      .root(h.button.key(value), { value })
                      .attrs({
                        "aria-labelledby": label,
                        "aria-describedby": description,
                      })
                      .children(
                        h.span
                          .attr("data-slot", "stack")
                          .children(
                            h.span.attr("id", label).children(option.label),
                            h.span
                              .attrs({ "data-slot": "hint", id: description })
                              .children(option.description)
                          ),
                        h.svg
                          .attrs({
                            viewBox: "0 0 24 24",
                            fill: "none",
                            stroke: "currentColor",
                            "stroke-width": "2",
                            "stroke-linecap": "round",
                            "stroke-linejoin": "round",
                            "aria-hidden": "true",
                            "data-checked": group.stateOf("root", { value })
                              .checked
                              ? ""
                              : undefined,
                          })
                          .children(h.path.attr("d", "M20 6 9 17l-5-5"))
                      ),
                    group.input(h.input.key(`${value}-input`), { value }),
                  ]
                })
              ),
          })
        ),
    }),
})

export { Example }
