import { Html } from "@effect/ui/html"
import { Field } from "@ui-sdk/effect/field"
import { contents } from "@ui-sdk/effect/primitive"
import { type ListData, Select } from "@ui-sdk/effect/select"
import { Schema } from "effect"

const sizeGroups = [
  { type: "group", label: "Common", items: ["Small", "Medium", "Large"] },
  { type: "group", label: "Extended", items: ["Extra small", "Extra large"] },
] satisfies ListData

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
          field.label(h.label).children("Size"),
          Select(h, {
            props: { items: sizeGroups, name: "size", defaultValue: "Medium" },
            view: (select) => {
              const value = select.stateOf("value")
              const option = (entry: string, group: string) => {
                const indicator = { item: entry }
                return select
                  .item(h.div.key(entry), { value: entry, group })
                  .children(
                    entry,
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
                  ? select.content(h.div).children(
                      ...sizeGroups.map((group) => {
                        const id = `group-${group.label}`
                        return select
                          .group(h.div.key(id), { id })
                          .children(
                            select
                              .groupLabel(h.div, { id, group: id })
                              .children(group.label),
                            ...group.items.map((size) => option(size, id))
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
