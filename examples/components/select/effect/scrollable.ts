import { Html } from "@effect/ui/html"
import { Field } from "@ui-sdk/effect/field"
import { contents } from "@ui-sdk/effect/primitive"
import { Select } from "@ui-sdk/effect/select"
import { Schema } from "effect"

const timezones = [
  {
    label: "North America",
    items: [
      { value: "est", label: "Eastern Standard Time" },
      { value: "cst", label: "Central Standard Time" },
      { value: "mst", label: "Mountain Standard Time" },
      { value: "pst", label: "Pacific Standard Time" },
      { value: "akst", label: "Alaska Standard Time" },
      { value: "hst", label: "Hawaii Standard Time" },
    ],
  },
  {
    label: "Europe & Africa",
    items: [
      { value: "gmt", label: "Greenwich Mean Time" },
      { value: "cet", label: "Central European Time" },
      { value: "eet", label: "Eastern European Time" },
      { value: "west", label: "Western European Summer Time" },
      { value: "cat", label: "Central Africa Time" },
      { value: "eat", label: "East Africa Time" },
    ],
  },
  {
    label: "Asia",
    items: [
      { value: "msk", label: "Moscow Time" },
      { value: "ist", label: "India Standard Time" },
      { value: "cst-china", label: "China Standard Time" },
      { value: "jst", label: "Japan Standard Time" },
      { value: "kst", label: "Korea Standard Time" },
      { value: "ist-indonesia", label: "Indonesia Central Standard Time" },
    ],
  },
  {
    label: "Australia & Pacific",
    items: [
      { value: "awst", label: "Australian Western Standard Time" },
      { value: "acst", label: "Australian Central Standard Time" },
      { value: "aest", label: "Australian Eastern Standard Time" },
      { value: "nzst", label: "New Zealand Standard Time" },
      { value: "fjt", label: "Fiji Time" },
    ],
  },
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

const chevronUp = <M>(h: Html.H<M>) =>
  svg(h).children(h.path.attr("d", "m18 15-6-6-6 6"))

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
          field.label(h.label).children("Time zone"),
          Select(h, {
            props: { placeholder: "Select a time zone" },
            view: (select) => {
              const value = select.stateOf("value")
              const option = (
                entry: { value: string; label: string },
                group: string
              ) => {
                const indicator = { item: entry.value }
                return select
                  .item(h.div.key(entry.value), { value: entry.value, group })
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
                      .children(
                        value.placeholder ? "Select a time zone" : value.label
                      ),
                    chevron(h)
                  ),
                select.present("content")
                  ? select.content(h.div).children(
                      select.scrollUpArrow(h.div).children(chevronUp(h)),
                      select.list(h.div).children(
                        ...timezones.map((group) => {
                          const id = `group-${group.label}`
                          return select
                            .group(h.div.key(id), { id })
                            .children(
                              select
                                .groupLabel(h.div, { id, group: id })
                                .children(group.label),
                              ...group.items.map((entry) => option(entry, id))
                            )
                        })
                      ),
                      select.scrollDownArrow(h.div).children(chevron(h))
                    )
                  : null
              )
            },
          })
        ),
    }),
})

export { Example }
