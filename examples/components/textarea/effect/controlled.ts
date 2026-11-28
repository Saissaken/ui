import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Field } from "@ui-sdk/effect/field"
import { Textarea } from "@ui-sdk/effect/textarea"
import { Schema } from "effect"

const Message = UiSchema.TaggedEnum({
  ChangedBio: { bio: Schema.String },
})

const Example = Html.component({
  name: "Example",
  model: Schema.String,
  message: Message,
}).make({
  init: () => "Product designer in Lisbon. I write about type and interfaces.",
  update: ($, message) =>
    Message.match(message, {
      ChangedBio: ({ bio }) => $.set(bio),
    }),
  view: (h, bio) =>
    Field(h, {
      props: { name: "bio" },
      view: (field) =>
        field.root(h.div).children(
          field.label(h.label).children("Bio"),
          Textarea(h, {
            props: { value: bio },
            onEmit: (event) =>
              event._tag === "ValueChange"
                ? Message.ChangedBio({ bio: event.args[0] })
                : undefined,
            view: (textarea) =>
              textarea.root(field.control(h.textarea)).attr("maxlength", "160"),
          }),
          field.description(h.p).children(`${bio.length} / 160 characters`)
        ),
    }),
})

export { Example }
