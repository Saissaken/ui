import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Field } from "@ui-sdk/effect/field"
import { createInputController, Textarea } from "@ui-sdk/effect/textarea"
import { Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

const message = createInputController()

const Message = UiSchema.TaggedEnum({
  Sent: { text: Schema.String },
})

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Message,
  events: Log,
}).make({
  init: () => null,
  update: ($, msg) =>
    Message.match(msg, {
      Sent: ({ text }) => $.emit(log(`Sent “${text}”`)),
    }),
  view: (h) =>
    h.form
      .attr("data-slot", "stack")
      .on("submit", ({ entries }) => {
        const text = entries.find(([key]) => key === "message")?.[1] ?? ""
        message.clear()
        return Message.Sent({ text })
      })
      .children(
        Field(h, {
          props: { name: "message" },
          view: (field) =>
            field.root(h.div).children(
              field.label(h.label).children("Message"),
              Textarea(h, {
                props: { controller: message },
                view: (textarea) =>
                  textarea
                    .root(field.control(h.textarea), { required: true })
                    .attr("placeholder", "Write a reply to Hollis Grant…"),
              })
            ),
        }),
        h.div
          .attr("data-slot", "row")
          .children(
            h.button
              .attrs({ type: "submit", "data-variant": "solid" })
              .children("Send Message")
          )
      ),
})

export { Example }
