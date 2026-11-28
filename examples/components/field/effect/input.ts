import { Html } from "@effect/ui/html"
import { Field } from "@ui-sdk/effect/field"
import { Input } from "@ui-sdk/effect/input"
import { Schema } from "effect"

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    h.div.attr("data-slot", "stack").children(
      Field(h, {
        view: (field) =>
          field.root(h.div).children(
            field.label(h.label).children("Username"),
            Input(h, {
              view: (input) =>
                input.root(field.control(h.input)).attrs({
                  name: "username",
                  placeholder: "hollis",
                  autocomplete: "username",
                }),
            }),
            field
              .description(h.p)
              .children("Choose a unique username for your account.")
          ),
      })
    ),
})

export { Example }
