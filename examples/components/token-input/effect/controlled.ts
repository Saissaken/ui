import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Field } from "@ui-sdk/effect/field"
import { contents } from "@ui-sdk/effect/primitive"
import {
  TokenInput,
  type TokenInputValue,
  toText,
} from "@ui-sdk/effect/token-input"
import {
  type TriggerMenuDataItem,
  TriggerMenu,
} from "@ui-sdk/effect/trigger-menu"
import { Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

const files = [
  { value: "src/app.tsx", label: "app.tsx", keywords: ["src"] },
  { value: "src/routes.ts", label: "routes.ts", keywords: ["src"] },
  { value: "src/styles.css", label: "styles.css", keywords: ["src"] },
  { value: "README.md", label: "README.md" },
  { value: "package.json", label: "package.json" },
]

const Token = Schema.Struct({
  type: Schema.String,
  value: Schema.String,
  label: Schema.String,
  id: Schema.optional(Schema.String),
  status: Schema.optional(Schema.Literals(["pending", "unresolved"])),
  data: Schema.optional(Schema.Record(Schema.String, Schema.Unknown)),
})

const Value = Schema.Array(Schema.Union([Schema.String, Token]))

const draft: TokenInputValue = [
  "Explain ",
  { type: "file", value: "src/routes.ts", label: "routes.ts" },
  " in two sentences.",
]

const Message = UiSchema.TaggedEnum({
  Changed: {
    value: Value,
    reason: Schema.String,
    removed: Schema.Array(Schema.String),
  },
})

const Example = Html.component({
  name: "Example",
  model: Value,
  message: Message,
  events: Log,
}).make({
  init: () => draft,
  update: ($, message) =>
    Message.match(message, {
      Changed: ({ value, reason, removed }) => {
        const names = removed.join(", ")
        return $.set(value).emit(
          log(
            `${toText([...value])} (${reason}${names ? `, removed ${names}` : ""})`
          )
        )
      },
    }),
  view: (h, value) =>
    Field(h, {
      view: (field) =>
        field.root(h.div).children(
          field.label(h.label).children("Prompt"),
          TokenInput(h, {
            props: {
              value: [...value],
              history: { limit: 50, groupDelay: 1000 },
              getTokenDescription: (token) =>
                token.type === "file" ? "attached file" : token.type,
            },
            onEmit: (event) =>
              event._tag === "ValueChange"
                ? Message.Changed({
                    value: event.args[0],
                    reason: event.args[1].reason,
                    removed: event.args[1].removed.map((token) => token.label),
                  })
                : undefined,
            view: (input) =>
              contents(h).children(
                input.editor(field.control(h.div)),
                TriggerMenu(h, {
                  props: {
                    editor: input.api.editor,
                    triggers: [{ char: "@", type: "file", items: files }],
                  },
                  view: (menu) =>
                    contents(h).children(
                      menu.present("content")
                        ? menu.content(h.div).children(
                            menu.list(h.div).children(
                              ...(
                                menu.stateOf("list")
                                  .items as TriggerMenuDataItem[]
                              ).map((item) =>
                                menu
                                  .item(h.div.key(item.value), {
                                    value: item.value,
                                    label: item.label,
                                  })
                                  .children(item.label)
                              )
                            )
                          )
                        : null
                    ),
                })
              ),
          })
        ),
    }),
})

export { Example }
