import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Field } from "@ui-sdk/effect/field"
import { contents } from "@ui-sdk/effect/primitive"
import { Select } from "@ui-sdk/effect/select"
import { Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

const statuses = [
  { value: "backlog", label: "Backlog" },
  { value: "todo", label: "Todo" },
  { value: "in-progress", label: "In Progress" },
  { value: "done", label: "Done" },
]

const modes = [
  { value: "pointer", label: "Pointer" },
  { value: true, label: "Modal" },
  { value: false, label: "Non-modal" },
] as const

const Modal = Schema.Union([Schema.Boolean, Schema.Literal("pointer")])

const Message = UiSchema.TaggedEnum({
  ChangedModal: { modal: Modal },
  Logged: { message: Schema.String },
})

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

const chevron = <M>(h: Html.H<M>) =>
  svg(h).children(h.path.attr("d", "m6 9 6 6 6-6"))

const check = <M>(h: Html.H<M>) =>
  svg(h).children(h.path.attr("d", "M20 6 9 17l-5-5"))

const Example = Html.component({
  name: "Example",
  model: Modal,
  message: Message,
  events: Log,
}).make({
  init: () => "pointer" as const,
  update: ($, message) =>
    Message.match(message, {
      ChangedModal: ({ modal }) => $.set(modal),
      Logged: ({ message }) => $.emit(log(message)),
    }),
  view: (h, modal) =>
    h.div.attr("data-slot", "stack").children(
      h.div
        .attrs({
          "data-slot": "controls",
          role: "group",
          "aria-label": "Modal",
        })
        .children(
          ...modes.map((mode) =>
            h.button
              .key(mode.label)
              .attrs({
                type: "button",
                "aria-pressed": modal === mode.value ? "true" : "false",
              })
              .on("click", () => Message.ChangedModal({ modal: mode.value }))
              .children(mode.label)
          )
        ),
      Field(h, {
        key: "field",
        view: (field) =>
          field.root(h.div).children(
            field.label(h.label).children("Status"),
            Select(h, {
              props: { items: statuses, modal, defaultValue: "todo" },
              view: (select) => {
                const value = select.stateOf("value")
                const option = (entry: {
                  value: string
                  label: string
                  disabled?: boolean
                }) => {
                  const indicator = { item: entry.value }
                  return select
                    .item(h.div.key(entry.value), { value: entry.value })
                    .children(
                      entry.label,
                      select.present("item-indicator", indicator)
                        ? select
                            .itemIndicator(h.span, indicator)
                            .children(check(h))
                        : null
                    )
                }

                return contents(h).children(
                  select
                    .trigger(field.control(h.button), { named: true })
                    .children(
                      select
                        .value(h.span)
                        .children(value.placeholder ? null : value.label),
                      chevron(h)
                    ),
                  select.present("content")
                    ? select.content(h.div).children(...statuses.map(option))
                    : null
                )
              },
            })
          ),
      }),
      h.button
        .key("save")
        .attr("type", "button")
        .on("click", () => Message.Logged({ message: "Pressed Save Draft" }))
        .children("Save Draft")
    ),
})

export { Example }
