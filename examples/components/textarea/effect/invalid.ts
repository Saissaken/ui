import { Html } from "@effect/ui/html"
import { Field } from "@ui-sdk/effect/field"
import { Textarea } from "@ui-sdk/effect/textarea"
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
      props: { invalid: true },
      view: (field) =>
        field.root(h.div).children(
          field.label(h.label).children("Review"),
          Textarea(h, {
            props: { defaultValue: "Great." },
            view: (textarea) => textarea.root(field.control(h.textarea)),
          }),
          field.present("error", { match: true })
            ? field
                .error(h.div, { match: true })
                .children("Write at least 20 characters.")
            : null
        ),
    }),
})

export { Example }
