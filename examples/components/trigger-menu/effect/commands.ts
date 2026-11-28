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
      {
        name: "until",
        hint: "[until]",
        items: ["30m", "1h", "4h", "today"],
        allowCustomValue: false,
      },
    ],
  },
  {
    value: "search",
    label: "search",
    arguments: [{ name: "query", hint: "<query>", required: true }],
  },
  { value: "away", label: "away", after: "submit" as const },
  { value: "clear", label: "clear" },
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
  Submitted: {
    entries: Schema.Array(Schema.Tuple([Schema.String, Schema.String])),
  },
  Chose: { value: Schema.String, arguments: Schema.Array(Schema.String) },
})

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Message,
  events: Log,
}).make({
  init: () => null,
  update: ($, message) =>
    Message.match(message, {
      Submitted: ({ entries }) =>
        $.emit(
          log(
            `Sent ${entries.find(([name]) => name === "message")?.[1] ?? null}`
          )
        ),
      Chose: ({ value, arguments: args }) =>
        $.emit(log(["Chose", `/${value}`, ...args].join(" "))),
    }),
  view: (h) =>
    h.form
      .attr("data-slot", "stack")
      .on("submit", ({ entries }) => Message.Submitted({ entries }))
      .children(
        TriggerMenu(h, {
          props: {
            triggers: [
              {
                char: "/",
                boundary: "start",
                type: "command",
                items: commands,
              },
            ],
          },
          onEmit: (event) =>
            event._tag === "Select"
              ? Message.Chose({
                  value: event.args[0],
                  arguments: Object.values(event.args[1].arguments),
                })
              : undefined,
          view: (menu) =>
            contents(h).children(
              Field(h, {
                key: "field",
                props: { name: "message" },
                view: (field) =>
                  field
                    .root(h.div)
                    .children(
                      field.label(h.label).children("Message"),
                      menu
                        .input(field.control(h.textarea))
                        .attr("placeholder", "Type / for commands…")
                    ),
              }),
              menu.present("hint", { text: true })
                ? menu.hint(h.span.key("hint"), { text: true })
                : null,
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
        })
      ),
})

export { Example }
