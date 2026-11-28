import { Html } from "@effect/ui/html"
import { Field } from "@ui-sdk/effect/field"
import { contents } from "@ui-sdk/effect/primitive"
import { Switch } from "@ui-sdk/effect/switch"
import { Schema } from "effect"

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
          h.div
            .attr("data-slot", "stack")
            .children(
              field.label(h.label).children("Encrypt backups"),
              field
                .description(h.p)
                .children("Your organization manages this setting.")
            ),
          Switch(h, {
            props: { name: "encrypt", defaultChecked: true, readOnly: true },
            view: (control) =>
              contents(h).children(
                control.root(h.button).children(control.thumb(h.span)),
                control.input(h.input)
              ),
          })
        ),
    }),
})

export { Example }
