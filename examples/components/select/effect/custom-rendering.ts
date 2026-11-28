import { Html } from "@effect/ui/html"
import { Field } from "@ui-sdk/effect/field"
import { contents } from "@ui-sdk/effect/primitive"
import { Select } from "@ui-sdk/effect/select"
import { Schema } from "effect"

const members = [
  { value: "hollis", name: "Hollis Grant", email: "hollis@example.com" },
  { value: "ines", name: "Inès Moreau", email: "ines@example.com" },
  { value: "kofi", name: "Kofi Mensah", email: "kofi@example.com" },
  { value: "wren", name: "Wren Takahashi", email: "wren@example.com" },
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
          field.label(h.label).children("Reviewer"),
          Select(h, {
            props: {
              items: members.map((member) => ({
                value: member.value,
                label: member.name,
                disabled: member.value === "wren",
              })),
              defaultValue: "hollis",
            },
            view: (select) => {
              const value = select.stateOf("value")
              return contents(h).children(
                select
                  .trigger(field.control(h.button), { named: true })
                  .children(
                    select
                      .value(h.span)
                      .children(
                        h.span
                          .attr("data-slot", "badge")
                          .children(value.label.slice(0, 1)),
                        value.label
                      ),
                    chevron(h)
                  ),
                select.present("content")
                  ? select.content(h.div).children(
                      ...members.map((member) => {
                        const props = {
                          value: member.value,
                          label: member.name,
                          disabled: member.value === "wren",
                        }
                        const state = select.stateOf("item", props)
                        const indicator = { item: member.value }
                        return select
                          .item(h.div.key(member.value), props)
                          .children(
                            h.span
                              .attr("data-slot", "badge")
                              .children(member.name.slice(0, 1)),
                            h.span
                              .attr("data-slot", "stack")
                              .children(
                                member.name,
                                h.span
                                  .attr("data-slot", "hint")
                                  .children(
                                    state.disabled
                                      ? "Out of office"
                                      : member.email
                                  )
                              ),
                            select.present("item-indicator", indicator)
                              ? select
                                  .itemIndicator(h.span, indicator)
                                  .children(
                                    select.stateOf("item-indicator", indicator)
                                      .selected
                                      ? check(h)
                                      : null
                                  )
                              : null
                          )
                      })
                    )
                  : null
              )
            },
          })
        ),
    }),
})

export { Example }
