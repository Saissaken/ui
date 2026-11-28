import { Html } from "@effect/ui/html"
import {
  Autocomplete,
  createAutocompleteController,
} from "@ui-sdk/effect/autocomplete"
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

const fruit = createAutocompleteController()

const control = <M>(h: Html.H<M>, label: string, run: () => void) =>
  h.button
    .key(label)
    .attrs({ type: "button", "data-size": "sm" })
    .on("click", () => {
      run()
      return undefined
    })
    .children(label)

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    h.div.attr("data-slot", "stack").children(
      h.div.attr("data-slot", "controls").children(
        control(h, "Open", () => fruit.open()),
        control(h, "Type “Pea”", () => fruit.setValue("Pea")),
        control(h, "Clear", () => fruit.clear()),
        control(h, "Focus", () => fruit.focus())
      ),
      Autocomplete(h, {
        props: { controller: fruit },
        view: (autocomplete) =>
          contents(h).children(
            autocomplete.label(h.label).children("Fruit"),
            autocomplete.input(h.input),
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
                        ...fruits.map((item) =>
                          autocomplete
                            .item(h.div.key(item), { value: item })
                            .children(item)
                        )
                      )
                  )
              : null
          ),
      })
    ),
})

export { Example }
