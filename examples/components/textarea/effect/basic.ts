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
      props: { name: "message" },
      view: (field) =>
        field.root(h.div).children(
          field.label(h.label).children("Message"),
          Textarea(h, {
            view: (textarea) =>
              textarea
                .root(field.control(h.textarea))
                .attrs({ placeholder: "Type your message here…" }),
          })
        ),
    }),
})

export { Example }
