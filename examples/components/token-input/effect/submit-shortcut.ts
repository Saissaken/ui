import { Html } from "@effect/ui/html"
import { Field } from "@ui-sdk/effect/field"
import { toLabel, TokenInput } from "@ui-sdk/effect/token-input"
import { Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Log,
  events: Log,
}).make({
  init: () => null,
  update: ($, message) => $.emit(message),
  view: (h) =>
    Field(h, {
      view: (field) =>
        field.root(h.div).children(
          field.label(h.label).children("Message"),
          TokenInput(h, {
            props: { submitShortcut: "mod+enter", onSubmit: () => {} },
            onEmit: (event) =>
              event._tag === "Submit"
                ? log(`Sent ${toLabel(event.args[0])}`)
                : undefined,
            view: (input) =>
              input.editor(field.control(h.div), {
                placeholder: "Write a message…",
              }),
          })
        ),
    }),
})

export { Example }
