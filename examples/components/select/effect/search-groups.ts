import { Html } from "@effect/ui/html"
import { Field } from "@ui-sdk/effect/field"
import { contents } from "@ui-sdk/effect/primitive"
import { Select } from "@ui-sdk/effect/select"
import { Schema } from "effect"

const regions = [
  {
    label: "Americas",
    items: [
      { value: "br", label: "Brazil" },
      { value: "ca", label: "Canada" },
      { value: "mx", label: "Mexico" },
    ],
  },
  {
    label: "Europe",
    items: [
      { value: "fr", label: "France" },
      { value: "de", label: "Germany" },
      { value: "es", label: "Spain" },
    ],
  },
  {
    label: "Asia Pacific",
    items: [
      { value: "au", label: "Australia" },
      { value: "jp", label: "Japan" },
      { value: "sg", label: "Singapore" },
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
          field.label(h.label).children("Country"),
          Select(h, {
            props: { placeholder: "Select a country" },
            view: (select) => {
              const value = select.stateOf("value")
              return contents(h).children(
                select
                  .trigger(field.control(h.button), { named: true })
                  .children(
                    select
                      .value(h.span)
                      .children(
                        value.placeholder ? "Select a country" : value.label
                      ),
                    chevron(h)
                  ),
                select.present("content")
                  ? select.content(h.div).children(
                      select.input(h.input).attrs({
                        "aria-label": "Search countries",
                        placeholder: "Search countries…",
                      }),
                      select.present("empty")
                        ? select
                            .empty(h.div)
                            .children(
                              select.stateOf("empty").empty
                                ? "No countries found."
                                : null
                            )
                        : null,
                      select.list(h.div).children(
                        ...regions.map((group) => {
                          const id = `group-${group.label}`
                          return select.group(h.div.key(id), { id }).children(
                            select
                              .groupLabel(h.div, { id, group: id })
                              .children(group.label),
                            ...group.items.map((item) => {
                              const text = { id: item.value, text: item.label }
                              const indicator = { item: item.value }
                              return select
                                .item(h.div.key(item.value), {
                                  value: item.value,
                                  label: item.label,
                                  group: id,
                                })
                                .children(
                                  select
                                    .itemText(h.span, text)
                                    .children(
                                      ...select
                                        .stateOf("item-text", text)
                                        .segments.map((segment, index) =>
                                          segment.match
                                            ? h.b
                                                .key(String(index))
                                                .children(segment.text)
                                            : segment.text
                                        )
                                    ),
                                  select.present("item-indicator", indicator)
                                    ? select
                                        .itemIndicator(h.span, indicator)
                                        .children(check(h))
                                    : null
                                )
                            })
                          )
                        })
                      )
                    )
                  : null
              )
            },
          })
        ),
    }),
})

export { Example }
