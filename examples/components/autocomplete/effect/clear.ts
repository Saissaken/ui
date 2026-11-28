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

const icon = <M>(h: Html.H<M>) =>
  h.svg.attrs({
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    "stroke-width": "2",
    "stroke-linecap": "round",
    "stroke-linejoin": "round",
    "aria-hidden": "true",
  })

const XIcon = <M>(h: Html.H<M>) =>
  icon(h).children(
    h.path.attr("d", "M18 6 6 18"),
    h.path.attr("d", "m6 6 12 12")
  )

const ChevronIcon = <M>(h: Html.H<M>) =>
  icon(h).children(h.path.attr("d", "m6 9 6 6 6-6"))

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    Autocomplete(h, {
      props: { defaultValue: "Mango" },
      view: (autocomplete) =>
        contents(h).children(
          h.div
            .attr("data-slot", "stack")
            .children(
              autocomplete.label(h.label).children("Fruit"),
              h.div
                .attr("data-slot", "row")
                .children(
                  autocomplete.input(h.input),
                  autocomplete.present("clear")
                    ? autocomplete
                        .clear(h.button)
                        .key("clear")
                        .attr("aria-label", "Clear")
                        .children(XIcon(h))
                    : null,
                  autocomplete
                    .trigger(h.button)
                    .attr("aria-label", "Show fruits")
                    .children(ChevronIcon(h))
                )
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
