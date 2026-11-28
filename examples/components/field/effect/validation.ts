import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Field } from "@ui-sdk/effect/field"
import { Input } from "@ui-sdk/effect/input"
import { Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

const Message = UiSchema.TaggedEnum({
  Subscribed: { email: Schema.String },
})

const missing = { match: "valueMissing", value: "missing" } as const
const mismatch = { match: "typeMismatch", value: "mismatch" } as const

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Message,
  events: Log,
}).make({
  init: () => null,
  update: ($, message) =>
    Message.match(message, {
      Subscribed: ({ email }) => $.emit(log(`Subscribed ${email}`)),
    }),
  view: (h) =>
    h.form
      .attr("data-slot", "stack")
      .on("submit", ({ entries }) =>
        Message.Subscribed({
          email: entries.find(([key]) => key === "email")?.[1] ?? "",
        })
      )
      .children(
        Field(h, {
          key: "email",
          props: { name: "email" },
          view: (field) =>
            field.root(h.div).children(
              field.label(h.label).children("Email"),
              Input(h, {
                view: (input) =>
                  input.root(field.control(h.input), { required: true }).attrs({
                    type: "email",
                    placeholder: "hollis@example.com",
                  }),
              }),
              field
                .description(h.p)
                .children(
                  field.stateOf("description").valid
                    ? "Looks good."
                    : "We'll send you a confirmation link."
                ),
              field.present("error", missing)
                ? field
                    .error(h.div.key("missing"), missing)
                    .children("Enter your email address.")
                : null,
              field.present("error", mismatch)
                ? field
                    .error(h.div.key("mismatch"), mismatch)
                    .children("Enter an email address like hollis@example.com.")
                : null
            ),
        }),
        Field(h, {
          key: "website",
          props: { name: "website" },
          view: (field) =>
            field.root(h.div).children(
              field.label(h.label).children("Website"),
              Input(h, {
                view: (input) =>
                  input.root(field.control(h.input), { required: true }).attrs({
                    type: "url",
                    placeholder: "https://example.com",
                  }),
              }),
              field.present("error")
                ? field.error(h.div).children(field.stateOf("error").message)
                : null
            ),
        }),
        h.button
          .attrs({ type: "submit", "data-variant": "solid" })
          .children("Subscribe")
      ),
})

export { Example }
