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
      props: { autoHighlight: true, loop: false },
      view: (autocomplete) =>
        contents(h).children(
          h.div
            .attr("data-slot", "stack")
            .children(
              autocomplete.label(h.label).children("Fruit"),
              autocomplete
                .input(h.input)
                .attr("placeholder", "Type, then Enter")
            ),
          autocomplete.present("content")
            ? autocomplete
                .content(h.div)
                .children(
                  autocomplete
                    .empty(h.div)
                    .children(
                      autocomplete.stateOf("empty").empty
                        ? "No fruits found."
                        : null
                    ),
                  autocomplete
                    .list(h.div)
                    .children(
                      ...fruits.map((fruit) =>
                        autocomplete
                          .item(h.div.key(fruit), { value: fruit })
                          .children(fruit)
                      )
                    )
                )
            : null
        ),
    }),
})

export { Example }
