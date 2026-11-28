import { Html } from "@effect/ui/html"
import { Field } from "@ui-sdk/effect/field"
import {
  fromText,
  type TokenCodec,
  TokenInput,
  toText,
} from "@ui-sdk/effect/token-input"
import { Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

const chat: TokenCodec = {
  format: (token) => `<@${token.value}>`,
  parse: (text) =>
    text.split(/(<@[\w.-]+>)/).map((part) => {
      const id = /^<@([\w.-]+)>$/.exec(part)?.[1]
      return id ? { type: "mention", value: id, label: `@${id}` } : part
    }),
}

const draft = fromText("Ping <@hollis> and <@ines> about the launch", chat)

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
            props: { codec: chat, copy: "label", defaultValue: draft },
            onEmit: (event) =>
              event._tag === "ValueChange"
                ? log(toText(event.args[0], chat))
                : undefined,
            view: (input) => input.editor(field.control(h.div)),
          })
        ),
    }),
})

export { Example }
