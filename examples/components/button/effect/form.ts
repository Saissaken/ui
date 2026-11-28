import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Button } from "@ui-sdk/effect/button"
import { Field } from "@ui-sdk/effect/field"
import { Input } from "@ui-sdk/effect/input"
import { Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

const Entries = Schema.Array(Schema.Tuple([Schema.String, Schema.String]))

const Message = UiSchema.TaggedEnum({ Submitted: { entries: Entries } })

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Message,
  events: Log,
}).make({
  init: () => null,
  update: ($, message) =>
    Message.match(message, {
      Submitted: ({ entries }) => {
        const email = entries.find(([name]) => name === "email")?.[1]
        return $.emit(log(`Subscribed ${String(email ?? null)}`))
      },
    }),
  view: (h) =>
    h.form
      .attr("data-slot", "stack")
      .on("submit", ({ entries }) => Message.Submitted({ entries }))
      .children(
        Field(h, {
          view: (field) =>
            field.root(h.div).children(
              field.label(h.label).children("Email"),
              Input(h, {
                props: { defaultValue: "ada@example.com" },
                view: (input) =>
                  input
                    .root(field.control(h.input))
                    .attrs({ name: "email", type: "email" }),
              })
            ),
        }),
        h.div.attr("data-slot", "row").children(
          Button(h, {
            key: "subscribe",
            props: { type: "submit" },
            view: (button) => button.root(h.button).children("Subscribe"),
          }),
          Button(h, {
            key: "reset",
            props: { type: "reset" },
            view: (button) => button.root(h.button).children("Reset"),
          })
        )
      ),
})

export { Example }
