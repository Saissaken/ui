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
    h.div.attr("data-slot", "stack").children(
      Autocomplete(h, {
        key: "disabled",
        props: { disabled: true, defaultValue: "Banana" },
        view: (autocomplete) =>
          h.div
            .attr("data-slot", "stack")
            .children(
              autocomplete.label(h.label).children("Disabled"),
              autocomplete.input(h.input)
            ),
      }),
      Autocomplete(h, {
        key: "read-only",
        props: { readOnly: true, defaultValue: "Cherry" },
        view: (autocomplete) =>
          h.div
            .attr("data-slot", "stack")
            .children(
              autocomplete.label(h.label).children("Read-only"),
              autocomplete.input(h.input)
            ),
      }),
      Autocomplete(h, {
        key: "suggestions",
        view: (autocomplete) =>
          contents(h).children(
            h.div
              .attr("data-slot", "stack")
              .children(
                autocomplete
                  .label(h.label)
                  .children("Some suggestions disabled"),
                autocomplete.input(h.input).attr("placeholder", "Type “b”")
              ),
            autocomplete.present("content")
              ? autocomplete.content(h.div).children(
                  autocomplete.list(h.div).children(
                    ...fruits.map((fruit, index) =>
                      autocomplete
                        .item(h.div.key(fruit), {
                          value: fruit,
                          disabled: index % 3 === 0,
                        })
                        .children(fruit)
                    )
                  )
                )
              : null
          ),
      })
    ),
})

export { Example }
