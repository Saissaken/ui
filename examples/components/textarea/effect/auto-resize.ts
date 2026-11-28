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
      props: { name: "notes" },
      view: (field) =>
        field.root(h.div).children(
          field.label(h.label).children("Notes"),
          Textarea(h, {
            props: { autoResize: true },
            view: (textarea) =>
              textarea
                .root(field.control(h.textarea))
                .attrs({ placeholder: "Add notes for the delivery driver…" }),
          }),
          field.description(h.p).children("Your driver sees these notes.")
        ),
    }),
})

export { Example }
