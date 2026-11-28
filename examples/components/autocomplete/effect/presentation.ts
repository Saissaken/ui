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
      props: { presentation: "sheet" },
      view: (autocomplete) => {
        const input = autocomplete
          .input(h.input)
          .attr("placeholder", "e.g. Mango")
        const header = autocomplete.present("header")
        const content = autocomplete.present("content")
          ? autocomplete
              .content(h.div)
              .children(
                header
                  ? autocomplete.header(h.div.key("header")).children(input)
                  : null,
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
        return contents(h).children(
          h.div
            .attr("data-slot", "stack")
            .children(
              autocomplete.label(h.label).children("Favorite fruit"),
              header ? null : input
            ),
          content && autocomplete.present("viewport")
            ? autocomplete.viewport(h.div).children(content)
            : content
        )
      },
    }),
})

export { Example }
