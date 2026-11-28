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
]

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) => {
    const box = h.id("box")
    const placement = {
      side: "top",
      align: "end",
      sideOffset: 10,
      alignOffset: -4,
      collisionPadding: 8,
      anchor: `[id="${box}"]`,
      keepMounted: true,
    } as const
    return h.div.attrs({ id: box, "data-slot": "card" }).children(
      Autocomplete(h, {
        props: { modal: "pointer" },
        view: (autocomplete) =>
          contents(h).children(
            h.div
              .attr("data-slot", "stack")
              .children(
                autocomplete.label(h.label).children("Fruit"),
                autocomplete.input(h.input)
              ),
            autocomplete.present("content", placement)
              ? autocomplete
                  .content(h.div, placement)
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
      })
    )
  },
})

export { Example }
