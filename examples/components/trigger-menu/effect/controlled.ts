import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Field } from "@ui-sdk/effect/field"
import { contents } from "@ui-sdk/effect/primitive"
import {
  type TriggerMenuData,
  type TriggerMenuDataItem,
  TriggerMenu,
} from "@ui-sdk/effect/trigger-menu"
import { Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

const people = [
  { value: "hollis", label: "Hollis Grant" },
  { value: "ines", label: "Inès Moreau" },
  { value: "kofi", label: "Kofi Mensah" },
  { value: "wren", label: "Wren Takahashi" },
  { value: "tomasz", label: "Tomasz Wójcik" },
]

const commands = [
  {
    value: "status",
    label: "status",
    arguments: [
      {
        name: "status",
        hint: "<status>",
        required: true,
        items: ["available", "busy", "away"],
      },
    ],
  },
]

const itemsOf = (data: TriggerMenuData<unknown>) =>
  data.flatMap((entry): TriggerMenuDataItem[] =>
    typeof entry === "string"
      ? [{ value: entry, label: entry }]
      : "value" in entry
        ? [entry as TriggerMenuDataItem]
        : []
  )

const Message = UiSchema.TaggedEnum({
  ChangedOpen: { open: Schema.Boolean, reason: Schema.String },
  Completed: { open: Schema.Boolean },
  ChangedQuery: {
    query: Schema.String,
    argument: Schema.NullOr(Schema.String),
  },
})

const Example = Html.component({
  name: "Example",
  model: Schema.Boolean,
  message: Message,
  events: Log,
}).make({
  init: () => false,
  update: ($, message) =>
    Message.match(message, {
      ChangedOpen: ({ open, reason }) =>
        $.set(open).emit(log(`${open ? "Opening" : "Closing"} (${reason})`)),
      Completed: ({ open }) => $.emit(log(open ? "Open" : "Closed")),
      ChangedQuery: ({ query, argument }) =>
        $.emit(log(`Query “${query}”${argument ? ` for ${argument}` : ""}`)),
    }),
  view: (h, open) =>
    TriggerMenu(h, {
      props: {
        triggers: [
          { char: "@", items: people },
          { char: "/", boundary: "start", items: commands },
        ],
        open,
        shortcut: "ctrl+j",
      },
      onEmit: (event) => {
        switch (event._tag) {
          case "OpenChange":
            return Message.ChangedOpen({
              open: event.args[0],
              reason: event.args[1].reason,
            })
          case "OpenChangeComplete":
            return Message.Completed({ open: event.args[0] })
          case "QueryChange":
            return Message.ChangedQuery({
              query: event.args[0],
              argument: event.args[1].argument ?? null,
            })
          default:
            return undefined
        }
      },
      view: (menu) =>
        contents(h).children(
          Field(h, {
            key: "field",
            view: (field) =>
              field
                .root(h.div)
                .children(
                  field.label(h.label).children("Message"),
                  menu
                    .input(field.control(h.textarea))
                    .attr("placeholder", "Type @ or /…")
                ),
          }),
          menu.present("content")
            ? menu.content(h.div.key("content")).children(
                menu.list(h.div).children(
                  ...itemsOf(menu.stateOf("list").items).map((item) =>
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
    }),
})

export { Example }
