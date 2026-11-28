import { UiSchema, type View } from "@effect/ui"
import { Html } from "@effect/ui/html"
import {
  Command,
  type CommandData,
  type CommandDataItem,
} from "@ui-sdk/effect/command"
import { Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

const commands: CommandData = [
  {
    type: "group",
    label: "Navigation",
    items: [
      { value: "home", label: "Go home", keywords: ["start"] },
      { value: "inbox", label: "Open inbox", shortcut: "mod+i" },
    ],
  },
  { type: "separator" },
  {
    type: "group",
    label: "Preferences",
    items: [
      {
        value: "theme",
        label: "Change theme…",
        items: [
          { value: "light", label: "Light" },
          { value: "dark", label: "Dark" },
          { value: "system", label: "System" },
        ],
      },
      {
        value: "language",
        label: "Change language…",
        items: ["English", "Français", "Deutsch", "日本語"],
      },
      { value: "sign-out", label: "Sign out", shortcut: "mod+shift+q" },
    ],
  },
]

type Parts = Parameters<NonNullable<Parameters<typeof Command>[1]["view"]>>[0]

const Message = UiSchema.TaggedEnum({ Logged: { message: Schema.String } })

function commandsOf(
  h: Html.H<typeof Message.Type>,
  command: Parts,
  items: CommandData,
  group?: string
): View.Children<typeof Message.Type> {
  return items.map((entry, index) => {
    if (typeof entry !== "string" && "type" in entry) {
      if (entry.type === "separator") {
        const id = `separator-${group ?? ""}-${index}`
        return command.separator(h.div.key(id), { id })
      }
      const id = `group-${entry.label ?? index}`
      return command
        .group(h.div.key(id), { id })
        .children(
          command.groupLabel(h.div, { id, group: id }).children(entry.label),
          ...commandsOf(h, command, entry.items, id)
        )
    }
    const item: CommandDataItem =
      typeof entry === "string" ? { value: entry, label: entry } : entry
    const shortcut = { id: item.value, shortcut: item.shortcut }
    return command
      .item(h.div.key(item.value), {
        value: item.value,
        label: item.label,
        disabled: item.disabled,
        shortcut: item.shortcut,
        group,
      })
      .children(
        item.label ?? item.value,
        item.shortcut
          ? command
              .shortcut(h.span, shortcut)
              .children(command.stateOf("shortcut", shortcut).text)
          : null
      )
  })
}

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Message,
  events: Log,
}).make({
  init: () => null,
  update: ($, message) =>
    Message.match(message, { Logged: ({ message }) => $.emit(log(message)) }),
  view: (h) =>
    h.div.attr("data-slot", "stack").children(
      Command(h, {
        props: { items: commands },
        onEmit: (event) =>
          event._tag === "Action"
            ? Message.Logged({ message: `Ran ${event.args[0]}` })
            : undefined,
        view: (command) =>
          command.root(h.div).children(
            command.input(h.input).attrs({
              "aria-label": "Search commands",
              placeholder: "Type a command…",
            }),
            command
              .empty(h.div)
              .children(
                command.stateOf("empty").empty ? "No results found." : null
              ),
            command
              .list(h.div)
              .children(
                ...commandsOf(h, command, command.stateOf("list").items)
              )
          ),
      })
    ),
})

export { Example }
