import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Field } from "@ui-sdk/effect/field"
import { contents } from "@ui-sdk/effect/primitive"
import { Select } from "@ui-sdk/effect/select"
import { Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

const people = [
  { value: "hollis", label: "Hollis Grant" },
  { value: "ines", label: "Inès Moreau" },
  { value: "kofi", label: "Kofi Mensah" },
  { value: "wren", label: "Wren Takahashi" },
  { value: "tomasz", label: "Tomasz Wójcik" },
]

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
    Field(h, {
      view: (field) =>
        field.root(h.div).children(
          field.label(h.label).children("Assignee"),
          Select(h, {
            props: {
              items: people,
              defaultValue: "ines",
              placeholder: "Unassigned",
            },
            onEmit: (event) =>
              event._tag === "ValueChange"
                ? Message.Logged({
                    message: `value: ${JSON.stringify(event.args[0])} (${event.args[1].reason})`,
                  })
                : undefined,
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
                h.div.attr("data-slot", "row").children(
                  select
                    .trigger(field.control(h.button), { named: true })
                    .children(
                      select
                        .value(h.span)
                        .children(
                          value.placeholder ? "Unassigned" : value.label
                        ),
                      chevron(h)
                    ),
                  select.present("clear")
                    ? select
                        .clear(h.button)
                        .key("clear")
                        .attr("aria-label", "Clear assignee")
                        .children(
                          svg(h).children(
                            h.path.attr("d", "M18 6 6 18"),
                            h.path.attr("d", "m6 6 12 12")
                          )
                        )
                    : null
                ),
                select.present("content")
                  ? select.content(h.div).children(...people.map(option))
                  : null
              )
            },
          })
        ),
    }),
})

export { Example }
