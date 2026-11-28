import { Html } from "@effect/ui/html"
import { Listbox } from "@ui-sdk/effect/listbox"
import { Schema } from "effect"

const produce = [
  {
    label: "Fruits",
    items: [
      { value: "apple", label: "Apple" },
      { value: "banana", label: "Banana" },
      { value: "orange", label: "Orange" },
    ],
  },
  {
    label: "Vegetables",
    items: [
      { value: "carrot", label: "Carrot" },
      { value: "broccoli", label: "Broccoli" },
      { value: "spinach", label: "Spinach" },
    ],
  },
]

const check = <M>(h: Html.H<M>) =>
  h.svg
    .attrs({
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      "stroke-width": "2",
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
      "aria-hidden": "true",
    })
    .children(h.path.attr("d", "M20 6 9 17l-5-5"))

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    Listbox(h, {
      props: { multiple: true, defaultValue: ["banana"] },
      view: (listbox) =>
        listbox
          .root(h.div)
          .attr("aria-label", "Produce")
          .children(
            ...produce.flatMap((group, index) => {
              const id = `group-${group.label}`
              return [
                index > 0
                  ? listbox.separator(h.div.key(`separator-${index}`))
                  : null,
                listbox.group(h.div.key(id), { id }).children(
                  listbox
                    .groupLabel(h.div, { id, group: id })
                    .children(group.label),
                  ...group.items.map((item) => {
                    const indicator = { item: item.value }
                    return listbox
                      .item(h.div.key(item.value), {
                        value: item.value,
                        group: id,
                      })
                      .children(
                        item.label,
                        listbox.present("item-indicator", indicator)
                          ? listbox
                              .itemIndicator(h.span, indicator)
                              .children(check(h))
                          : null
                      )
                  })
                ),
              ]
            })
          ),
    }),
})

export { Example }
