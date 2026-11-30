import { Html } from "@effect/ui/html"
import { selectAllKey } from "@ui-sdk/core/renderer"
import { Field } from "@ui-sdk/effect/field"
import { contents } from "@ui-sdk/effect/primitive"
import { Select, selectSelectAll } from "@ui-sdk/effect/select"
import { Schema } from "effect"

const SelectWithSelectAll = Select.with(selectSelectAll)

const regions = [
  { value: "us-east", label: "US East" },
  { value: "us-west", label: "US West" },
  { value: "europe", label: "Europe" },
  { value: "asia-pacific", label: "Asia Pacific" },
  { value: "south-america", label: "South America" },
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

const dash = <M>(h: Html.H<M>) => svg(h).children(h.path.attr("d", "M5 12h14"))

const valueProps = {
  maxLabels: 2,
  getMoreLabel: (count: number) => `${count} more`,
}

const selectAll = { id: selectAllKey() }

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
          field.label(h.label).children("Regions"),
          SelectWithSelectAll(h, {
            props: {
              items: regions,
              multiple: true,
              defaultValue: ["us-east", "europe", "asia-pacific"],
              placeholder: "Select regions",
            },
            view: (select) => {
              const value = select.stateOf("value", valueProps)
              const all = select.stateOf("select-all", selectAll)
              return contents(h).children(
                select
                  .trigger(field.control(h.button), { named: true })
                  .children(
                    select
                      .value(h.span, valueProps)
                      .children(
                        value.placeholder ? "Select regions" : value.label
                      ),
                    chevron(h)
                  ),
                select.present("content")
                  ? select.content(h.div).children(
                      select.present("select-all", selectAll)
                        ? select
                            .selectAll(h.div.key(selectAll.id), selectAll)
                            .children(
                              "Select all",
                              all.checked ? check(h) : null,
                              all.indeterminate ? dash(h) : null
                            )
                        : null,
                      select.separator(h.div.key("separator")),
                      ...regions.map((region) => {
                        const indicator = { item: region.value }
                        return select
                          .item(h.div.key(region.value), {
                            value: region.value,
                          })
                          .children(
                            region.label,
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
