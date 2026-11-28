import { Html } from "@effect/ui/html"
import { Field } from "@ui-sdk/effect/field"
import { contents } from "@ui-sdk/effect/primitive"
import { Switch } from "@ui-sdk/effect/switch"
import { Schema } from "effect"

const settings = [
  {
    label: "Public profile",
    description: "Anyone can see your name and photo.",
    defaultChecked: false,
  },
  {
    label: "Show activity status",
    description: "Teammates can see when you're online.",
    defaultChecked: true,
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
    h.div.attr("data-slot", "stack").children(
      ...settings.map((setting) =>
        Field(h, {
          key: setting.label,
          view: (field) =>
            field
              .root(h.div)
              .attr("data-variant", "card")
              .children(
                h.div
                  .attr("data-slot", "stack")
                  .children(
                    field.label(h.label).children(setting.label),
                    field.description(h.p).children(setting.description)
                  ),
                Switch(h, {
                  props: { defaultChecked: setting.defaultChecked },
                  view: (control) =>
                    contents(h).children(
                      control.root(h.button).children(control.thumb(h.span)),
                      control.input(h.input)
                    ),
                })
              ),
        })
      )
    ),
})

export { Example }
