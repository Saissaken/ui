import { Html } from "@effect/ui/html"
import { Autocomplete } from "@ui-sdk/effect/autocomplete"
import { contents } from "@ui-sdk/effect/primitive"
import { Schema } from "effect"

const fruitGroups = [
  {
    label: "Tree fruits",
    items: ["Apple", "Apricot", "Cherry", "Lemon", "Peach", "Pear"],
  },
  {
    label: "Berries",
    items: ["Blackberry", "Blueberry", "Grape", "Strawberry"],
  },
  { label: "Tropical", items: ["Avocado", "Banana", "Mango", "Pineapple"] },
]

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    Autocomplete(h, {
      view: (autocomplete) =>
        contents(h).children(
          h.div
            .attr("data-slot", "stack")
            .children(
              autocomplete.label(h.label).children("Fruit"),
              autocomplete.input(h.input).attr("placeholder", "e.g. Pear")
            ),
          autocomplete.present("content")
            ? autocomplete.content(h.div).children(
                autocomplete
                  .empty(h.div)
                  .children(
                    autocomplete.stateOf("empty").empty
                      ? "No fruits found."
                      : null
                  ),
                autocomplete.list(h.div).children(
                  ...fruitGroups.flatMap((group, index) => {
                    const id = `group-${group.label}`
                    return [
                      index > 0
                        ? autocomplete.separator(
                            h.div.key(`separator-${index}`)
                          )
                        : null,
                      autocomplete.group(h.div.key(id), { id }).children(
                        autocomplete
                          .groupLabel(h.div, { id, group: id })
                          .children(group.label),
                        ...group.items.map((fruit) =>
                          autocomplete
                            .item(h.div.key(fruit), {
                              value: fruit,
                              group: id,
                            })
                            .children(fruit)
                        )
                      ),
                    ]
                  })
                )
              )
            : null
        ),
    }),
})

export { Example }
