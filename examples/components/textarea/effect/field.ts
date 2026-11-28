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
      props: { name: "feedback" },
      view: (field) =>
        field.root(h.div).children(
          field.label(h.label).children("Feedback"),
          Textarea(h, {
            view: (textarea) =>
              textarea
                .root(field.control(h.textarea))
                .attrs({ placeholder: "What could we do better?" }),
          }),
          field.description(h.p).children("Only the product team can see this.")
        ),
    }),
})

export { Example }
