import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Command } from "@ui-sdk/effect/command"
import { Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

const themes = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
  { value: "system", label: "System" },
]

const Message = UiSchema.TaggedEnum({
  ChangedValue: { value: Schema.NullOr(Schema.String), reason: Schema.String },
  ChangedQuery: { query: Schema.String, reason: Schema.String },
  ChangedPages: { pages: Schema.Array(Schema.String), reason: Schema.String },
  Ran: { value: Schema.String },
})

const Example = Html.component({
  name: "Example",
  model: Schema.Struct({
    value: Schema.NullOr(Schema.String),
    query: Schema.String,
    pages: Schema.Array(Schema.String),
  }),
  message: Message,
  events: Log,
}).make({
  init: () => ({ value: "dark", query: "", pages: ["theme"] }),
  update: ($, message) =>
    Message.match(message, {
      ChangedValue: ({ value, reason }) =>
        $.evolve({ value }).emit(
          log(`Highlighted ${value ?? "nothing"} (${reason})`)
        ),
      ChangedQuery: ({ query, reason }) =>
        $.evolve({ query }).emit(log(`Query “${query}” (${reason})`)),
      ChangedPages: ({ pages, reason }) =>
        $.evolve({ pages }).emit(
          log(`Pages [${pages.join(", ")}] (${reason})`)
        ),
      Ran: ({ value }) => $.emit(log(`Ran ${value}`)),
    }),
  view: (h, model) =>
    Command(h, {
      props: {
        value: model.value,
        query: model.query,
        pages: [...model.pages],
      },
      onEmit: (event) => {
        switch (event._tag) {
          case "ValueChange":
            return Message.ChangedValue({
              value: event.args[0],
              reason: event.args[1].reason,
            })
          case "QueryChange":
            return Message.ChangedQuery({
              query: event.args[0],
              reason: event.args[1].reason,
            })
          case "PagesChange":
            return Message.ChangedPages({
              pages: event.args[0],
              reason: event.args[1].reason,
            })
          case "Action":
            return Message.Ran({ value: event.args[0] })
          default:
            return undefined
        }
      },
      view: (command) =>
        command.root(h.div).children(
          command.input(h.input).attrs({
            "aria-label": "Search themes",
            placeholder: "Search themes…",
          }),
          command.list(h.div).children(
            command.present("page", {})
              ? command
                  .item(h.div.key("theme"), {
                    value: "theme",
                    page: "theme",
                    inPage: null,
                  })
                  .children("Change theme…")
              : null,
            ...(command.present("page", { value: "theme" })
              ? themes.map((theme) =>
                  command
                    .item(h.div.key(theme.value), {
                      value: theme.value,
                      inPage: "theme",
                    })
                    .children(theme.label)
                )
              : [])
          )
        ),
    }),
})

export { Example }
