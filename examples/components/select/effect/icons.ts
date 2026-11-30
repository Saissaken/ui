import { Html } from "@effect/ui/html"
import { Field } from "@ui-sdk/effect/field"
import { contents } from "@ui-sdk/effect/primitive"
import { Select, selectItemIcons } from "@ui-sdk/effect/select"
import { Schema } from "effect"

const SelectWithIcons = Select.with(selectItemIcons)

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

const alignments = [
  {
    value: "start",
    label: "Start",
    mirror: true,
    paths: ["M21 5H3", "M15 12H3", "M17 19H3"],
  },
  {
    value: "center",
    label: "Center",
    mirror: false,
    paths: ["M21 5H3", "M17 12H7", "M19 19H5"],
  },
  {
    value: "end",
    label: "End",
    mirror: true,
    paths: ["M21 5H3", "M21 12H9", "M21 19H7"],
  },
]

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
          field.label(h.label).children("Text alignment"),
          SelectWithIcons(h, {
            props: {
              items: alignments.map(({ value, label }) => ({ value, label })),
              defaultValue: "start",
            },
            view: (select) => {
              const value = select.stateOf("value")
              return contents(h).children(
                select
                  .trigger(field.control(h.button), { named: true })
                  .children(
                    select.present("value-icon")
                      ? select.valueIcon(h.span)
                      : null,
                    select
                      .value(h.span)
                      .children(value.placeholder ? null : value.label),
                    chevron(h)
                  ),
                select.present("content")
                  ? select.content(h.div).children(
                      ...alignments.map((alignment) => {
                        const icon = {
                          id: `${alignment.value}-icon`,
                          item: alignment.value,
                          mirror: alignment.mirror,
                        }
                        const indicator = { item: alignment.value }
                        return select
                          .item(h.div.key(alignment.value), {
                            value: alignment.value,
                          })
                          .children(
                            select
                              .itemIcon(h.span, icon)
                              .children(
                                svg(h).children(
                                  ...alignment.paths.map((d) =>
                                    h.path.key(d).attr("d", d)
                                  )
                                )
                              ),
                            alignment.label,
                            select.present("item-indicator", indicator)
                              ? select
                                  .itemIndicator(h.span, indicator)
                                  .children(check(h))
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
