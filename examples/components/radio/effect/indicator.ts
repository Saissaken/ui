import { Html } from "@effect/ui/html"
import { Field } from "@ui-sdk/effect/field"
import { RadioGroup } from "@ui-sdk/effect/radio"
import { Schema } from "effect"

const themes = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
  { value: "system", label: "System" },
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
          field.label(h.label).children("Theme"),
          RadioGroup(h, {
            props: { defaultValue: "system" },
            view: (group) =>
              group.group(h.div).children(
                ...themes.map((theme) => {
                  const value = theme.value
                  return h.label
                    .key(value)
                    .attr("data-slot", "label")
                    .children(
                      group.root(h.button, { value }).children(
                        group.present("indicator", {
                          value,
                          keepMounted: true,
                        })
                          ? group.indicator(h.span, {
                              value,
                              keepMounted: true,
                            })
                          : null
                      ),
                      group.input(h.input, { value }),
                      theme.label
                    )
                })
              ),
          })
        ),
    }),
})

export { Example }
