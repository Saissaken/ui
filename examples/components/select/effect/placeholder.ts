import { Html } from "@effect/ui/html"
import { Field } from "@ui-sdk/effect/field"
import { contents } from "@ui-sdk/effect/primitive"
import { Select } from "@ui-sdk/effect/select"
import { Schema } from "effect"

const sizes = ["Extra small", "Small", "Medium", "Large", "Extra large"]

const wraps = ["Paper", "Ribbon", "Box"]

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
    h.div.attr("data-slot", "stack").children(
      Field(h, {
        key: "size",
        view: (field) =>
          field.root(h.div).children(
            field.label(h.label).children("Size"),
            Select(h, {
              props: { placeholder: "Select a size" },
              view: (select) => {
                const value = select.stateOf("value")
                const option = (entry: string) => {
                  const indicator = { item: entry }
                  return select
                    .item(h.div.key(entry), { value: entry })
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
                        .children(
                          value.placeholder ? "Select a size" : value.label
                        ),
                      chevron(h)
                    ),
                  select.present("content")
                    ? select.content(h.div).children(...sizes.map(option))
                    : null
                )
              },
            })
          ),
      }),
      Field(h, {
        key: "wrap",
        view: (field) =>
          field.root(h.div).children(
            field.label(h.label).children("Gift wrap"),
            Select(h, {
              props: {},
              view: (select) => {
                const value = select.stateOf("value", { placeholder: "None" })
                const option = (entry: string) => {
                  const indicator = { item: entry }
                  return select
                    .item(h.div.key(entry), { value: entry })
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
                        .value(h.span, { placeholder: "None" })
                        .children(value.placeholder ? "None" : value.label),
                      chevron(h)
                    ),
                  select.present("content")
                    ? select.content(h.div).children(...wraps.map(option))
                    : null
                )
              },
            })
          ),
      })
    ),
})

export { Example }
