import { Html } from "@effect/ui/html"
import { Field } from "@ui-sdk/effect/field"
import { contents } from "@ui-sdk/effect/primitive"
import { Select } from "@ui-sdk/effect/select"
import { Schema } from "effect"

const statuses = [
  { value: "backlog", label: "Backlog" },
  { value: "todo", label: "Todo" },
  { value: "in-progress", label: "In Progress" },
  { value: "in-review", label: "In Review" },
  { value: "done", label: "Done" },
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

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    Field(h, {
      view: (field) =>
        field.root(h.div).children(
          field.label(h.label).children("Status"),
          Select(h, {
            props: {
              items: statuses,
              defaultValue: "todo",
              presentation: "sheet",
            },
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
                  ? select.present("viewport")
                    ? select
                        .viewport(h.div)
                        .children(
                          select
                            .content(h.div)
                            .children(...statuses.map(option))
                        )
                    : select.content(h.div).children(...statuses.map(option))
                  : null
              )
            },
          })
        ),
    }),
})

export { Example }
