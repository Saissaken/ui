import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Command } from "@ui-sdk/effect/command"
import { contents } from "@ui-sdk/effect/primitive"
import { Select } from "@ui-sdk/effect/select"
import { Schema } from "effect"

const commands = [
  { label: "Home" },
  { label: "Inbox", keywords: ["mail", "messages"] },
  { label: "Documents" },
  { label: "Downloads" },
  { label: "New file" },
  { label: "New folder" },
  { label: "Copy" },
  { label: "Paste" },
  { label: "Delete", keywords: ["remove", "trash"] },
  { label: "Zoom in" },
  { label: "Zoom out" },
  { label: "Search emoji", keywords: ["smiley", "face"] },
  { label: "Keyboard shortcuts", keywords: ["hotkeys"] },
  { label: "Settings", keywords: ["preferences"] },
]

const modes = [
  { value: "fuzzy", label: "Fuzzy" },
  { value: "contains", label: "Contains" },
  { value: "startsWith", label: "Starts with" },
  { value: "words", label: "Words" },
]

const Mode = Schema.Literals(["fuzzy", "contains", "startsWith", "words"])
type Mode = typeof Mode.Type

function words(item: { label: string }, query: string) {
  return query
    .toLowerCase()
    .split(/\s+/)
    .every((word) =>
      item.label
        .toLowerCase()
        .split(" ")
        .some((part) => part.startsWith(word))
    )
}

const svg = <M>(h: Html.H<M>) =>
  h.svg.attrs({
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    "stroke-width": "2",
    "stroke-linecap": "round",
    "stroke-linejoin": "round",
    "aria-hidden": "true",
  })

const Message = UiSchema.TaggedEnum({ ChangedMode: { mode: Mode } })

const Example = Html.component({
  name: "Example",
  model: Mode,
  message: Message,
}).make({
  init: () => "fuzzy" as Mode,
  update: ($, message) =>
    Message.match(message, { ChangedMode: ({ mode }) => $.set(mode) }),
  view: (h, mode) =>
    h.div.attr("data-slot", "stack").children(
      h.div.attr("data-slot", "controls").children(
        Select(h, {
          key: "mode",
          props: { items: modes, value: mode },
          onEmit: (event) =>
            event._tag === "ValueChange" && event.args[0]
              ? Message.ChangedMode({ mode: event.args[0] as Mode })
              : undefined,
          view: (select) => {
            const value = select.stateOf("value")
            return contents(h).children(
              select.label(h.div).children("Filter"),
              select
                .trigger(h.button)
                .children(
                  select
                    .value(h.span)
                    .children(value.placeholder ? null : value.label),
                  svg(h).children(h.path.attr("d", "m6 9 6 6 6-6"))
                ),
              select.present("content")
                ? select.content(h.div).children(
                    ...modes.map((option) => {
                      const indicator = { item: option.value }
                      return select
                        .item(h.div.key(option.value), { value: option.value })
                        .children(
                          option.label,
                          select.present("item-indicator", indicator)
                            ? select
                                .itemIndicator(h.span, indicator)
                                .children(
                                  svg(h).children(
                                    h.path.attr("d", "M20 6 9 17l-5-5")
                                  )
                                )
                            : null
                        )
                    })
                  )
                : null
            )
          },
        })
      ),
      Command(h, {
        key: "commands",
        props: { filter: mode === "words" ? words : mode },
        view: (command) =>
          command.root(h.div).children(
            command.input(h.input).attrs({
              "aria-label": "Search commands",
              placeholder: "Try “nf”, “zo in” or “smiley”",
            }),
            command
              .empty(h.div)
              .children(
                command.stateOf("empty").empty ? "No results found." : null
              ),
            command.list(h.div).children(
              ...commands.map((item) =>
                command
                  .item(h.div.key(item.label), {
                    value: item.label,
                    keywords: item.keywords,
                  })
                  .children(item.label)
              )
            )
          ),
      })
    ),
})

export { Example }
