import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Field } from "@ui-sdk/effect/field"
import { contents } from "@ui-sdk/effect/primitive"
import { Select } from "@ui-sdk/effect/select"
import { Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

type Member = { id: number; name: string; email: string }

const members: Member[] = [
  { id: 1, name: "Hollis Grant", email: "hollis@example.com" },
  { id: 2, name: "Inès Moreau", email: "ines@example.com" },
  { id: 3, name: "Kofi Mensah", email: "kofi@example.com" },
  { id: 4, name: "Wren Takahashi", email: "wren@example.com" },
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
              items: members,
              defaultValue: { ...members[1] },
              name: "assignee",
              itemToValue: (member: Member) => String(member.id),
              itemToLabel: (member: Member) => member.name,
              isItemEqualToValue: (item: Member, value: Member) =>
                item.id === value.id,
              placeholder: "Unassigned",
            },
            onEmit: (event) => {
              if (event._tag !== "ValueChange") {
                return undefined
              }
              const member = event.args[0] as Member | null
              return Message.Logged({
                message: `Submits assignee=${member ? member.id : ""}`,
              })
            },
            view: (select) => {
              const value = select.stateOf("value")
              return contents(h).children(
                select
                  .trigger(field.control(h.button), { named: true })
                  .children(
                    select
                      .value(h.span)
                      .children(value.placeholder ? "Unassigned" : value.label),
                    chevron(h)
                  ),
                select.present("content")
                  ? select.content(h.div).children(
                      ...members.map((member) => {
                        const key = select.api.internal.keyOf(member)
                        const indicator = { item: key }
                        return select
                          .item(h.div.key(key), { value: member })
                          .children(
                            h.span
                              .attr("data-slot", "stack")
                              .children(
                                member.name,
                                h.span
                                  .attr("data-slot", "hint")
                                  .children(member.email)
                              ),
                            select.present("item-indicator", indicator)
                              ? select
                                  .itemIndicator(h.span, indicator)
                                  .children(check(h))
                              : null
                          )
                      })
                    )
                  : null,
                select.formInput(h.textarea)
              )
            },
          })
        ),
    }),
})

export { Example }
