import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Command } from "@ui-sdk/effect/command"
import { Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

const icon = <M>(h: Html.H<M>) =>
  h.svg.attrs({
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    "stroke-width": "2",
    "stroke-linecap": "round",
    "stroke-linejoin": "round",
    "aria-hidden": "true",
  })

const User = <M>(h: Html.H<M>) =>
  icon(h).children(
    h.path.attr("d", "M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"),
    h.circle.attrs({ cx: "12", cy: "7", r: "4" })
  )

const CreditCard = <M>(h: Html.H<M>) =>
  icon(h).children(
    h.rect.attrs({ width: "20", height: "14", x: "2", y: "5", rx: "2" }),
    h.line.attrs({ x1: "2", x2: "22", y1: "10", y2: "10" }),
    h.path.attr("d", "M6 14h2")
  )

const Settings = <M>(h: Html.H<M>) =>
  icon(h).children(
    h.path.attr(
      "d",
      "M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915"
    ),
    h.circle.attrs({ cx: "12", cy: "12", r: "3" })
  )

const settings = [
  { value: "profile", label: "Profile", icon: User, shortcut: "mod+p" },
  { value: "billing", label: "Billing", icon: CreditCard, shortcut: "mod+b" },
  { value: "settings", label: "Settings", icon: Settings, shortcut: "mod+s" },
]

const Message = UiSchema.TaggedEnum({ Logged: { message: Schema.String } })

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
        onEmit: (event) =>
          event._tag === "Action"
            ? Message.Logged({ message: `Ran ${event.args[0]}` })
            : undefined,
        view: (command) =>
          command.root(h.div).children(
            command.input(h.input).attrs({
              "aria-label": "Search settings",
              placeholder: "Search settings…",
            }),
            command.list(h.div).children(
              command.group(h.div.key("settings"), { id: "settings" }).children(
                command
                  .groupLabel(h.div, { id: "settings", group: "settings" })
                  .children("Settings"),
                ...settings.map((item) => {
                  const shortcut = { id: item.value, shortcut: item.shortcut }
                  return command
                    .item(h.div.key(item.value), {
                      value: item.value,
                      shortcut: item.shortcut,
                      group: "settings",
                    })
                    .children(
                      command.itemIcon(h.span).children(item.icon(h)),
                      h.span.children(item.label),
                      command
                        .shortcut(h.span, shortcut)
                        .children(command.stateOf("shortcut", shortcut).text)
                    )
                })
              )
            )
          ),
      })
    ),
})

export { Example }
