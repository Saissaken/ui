import { Html } from "@effect/ui/html"
import { Autocomplete } from "@ui-sdk/effect/autocomplete"
import { contents } from "@ui-sdk/effect/primitive"
import { Schema } from "effect"

const fruits = [
  "Apple",
  "Apricot",
  "Avocado",
  "Banana",
  "Blackberry",
  "Blueberry",
  "Cherry",
  "Grape",
  "Lemon",
  "Mango",
  "Orange",
  "Peach",
  "Pear",
  "Pineapple",
  "Strawberry",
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
              autocomplete.label(h.label).children("Favorite fruit"),
              autocomplete.input(h.input).attr("placeholder", "e.g. berry")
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
                  ...fruits.map((fruit) => {
                    const text = { id: fruit, text: fruit }
                    return autocomplete
                      .item(h.div.key(fruit), { value: fruit })
                      .children(
                        autocomplete
                          .itemText(h.span, text)
                          .children(
                            ...autocomplete
                              .stateOf("item-text", text)
                              .segments.map((segment, index) =>
                                segment.match
                                  ? h.strong
                                      .key(String(index))
                                      .children(segment.text)
                                  : segment.text
                              )
                          )
                      )
                  })
                )
              )
            : null
        ),
    }),
})

export { Example }
