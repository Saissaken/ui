import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Command } from "@ui-sdk/effect/command"
import { Dialog } from "@ui-sdk/effect/dialog"
import { contents } from "@ui-sdk/effect/primitive"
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

const Calendar = <M>(h: Html.H<M>) =>
  icon(h).children(
    h.path.attr("d", "M8 2v3"),
    h.path.attr("d", "M16 2v3"),
    h.rect.attrs({ x: "3", y: "3", width: "18", height: "18", rx: "2" }),
    h.path.attr("d", "M3 9h18")
  )

const Smile = <M>(h: Html.H<M>) =>
  icon(h).children(
    h.path.attr("d", "M15 10V9"),
    h.path.attr("d", "M16.472 15a6 6 0 01-8.943 0"),
    h.path.attr("d", "M9 10V9"),
    h.circle.attrs({ cx: "12", cy: "12", r: "10" })
  )

const Calculator = <M>(h: Html.H<M>) =>
  icon(h).children(
    h.rect.attrs({ width: "16", height: "20", x: "4", y: "2", rx: "2" }),
    h.line.attrs({ x1: "8", x2: "16", y1: "6", y2: "6" }),
    h.line.attrs({ x1: "16", x2: "16", y1: "14", y2: "18" }),
    h.path.attr("d", "M16 10h.01"),
    h.path.attr("d", "M12 10h.01"),
    h.path.attr("d", "M8 10h.01"),
    h.path.attr("d", "M12 14h.01"),
    h.path.attr("d", "M8 14h.01"),
    h.path.attr("d", "M12 18h.01"),
    h.path.attr("d", "M8 18h.01")
  )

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

const Search = <M>(h: Html.H<M>) =>
  icon(h).children(
    h.path.attr("d", "m21 21-4.34-4.34"),
    h.circle.attrs({ cx: "11", cy: "11", r: "8" })
  )

const commands = [
  { value: "calendar", label: "Calendar", icon: Calendar, disabled: false },
  { value: "emoji", label: "Search Emoji", icon: Smile, disabled: false },
  {
    value: "calculator",
    label: "Calculator",
    icon: Calculator,
    disabled: true,
  },
  { value: "profile", label: "Profile", icon: User, disabled: false },
  { value: "billing", label: "Billing", icon: CreditCard, disabled: false },
  { value: "settings", label: "Settings", icon: Settings, disabled: false },
]

const Message = UiSchema.TaggedEnum({
  ChangedOpen: { open: Schema.Boolean },
  Ran: { value: Schema.String },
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
      ChangedOpen: ({ open }) => $.set(open),
      Ran: ({ value }) => $.set(false).emit(log(`Ran ${value}`)),
    }),
  view: (h, open) =>
    h.div.attr("data-slot", "stack").children(
      Dialog(h, {
        props: { open },
        onEmit: (event) =>
          event._tag === "OpenChange"
            ? Message.ChangedOpen({ open: event.args[0] })
            : undefined,
        view: (dialog) =>
          contents(h).children(
            dialog
              .trigger(h.button, { shortcut: "mod+k" })
              .children(
                "Search…",
                dialog.shortcut(h.kbd).children(dialog.stateOf("shortcut").text)
              ),
            dialog.present("backdrop") ? dialog.backdrop(h.div) : null,
            dialog.present("content")
              ? dialog.content(h.div).children(
                  dialog.title(h.h2).children("Command palette"),
                  Command(h, {
                    onEmit: (event) =>
                      event._tag === "Action"
                        ? Message.Ran({ value: event.args[0] })
                        : undefined,
                    view: (command) =>
                      command.root(h.div).children(
                        h.div.attr("data-slot", "row").children(
                          Search(h),
                          command.input(h.input).attrs({
                            "aria-label": "Search commands",
                            placeholder: "Type a command or search…",
                          })
                        ),
                        command
                          .empty(h.div)
                          .children(
                            command.stateOf("empty").empty
                              ? "No results found."
                              : null
                          ),
                        command.list(h.div).children(
                          command
                            .group(h.div.key("suggestions"), {
                              id: "suggestions",
                            })
                            .children(
                              command
                                .groupLabel(h.div, {
                                  id: "suggestions",
                                  group: "suggestions",
                                })
                                .children("Suggestions"),
                              ...commands.map((item) =>
                                command
                                  .item(h.div.key(item.value), {
                                    value: item.value,
                                    disabled: item.disabled,
                                    group: "suggestions",
                                  })
                                  .children(
                                    command
                                      .itemIcon(h.span)
                                      .children(item.icon(h)),
                                    item.label
                                  )
                              )
                            )
                        )
                      ),
                  })
                )
              : null
          ),
      })
    ),
})

export { Example }
