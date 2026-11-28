import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Autocomplete } from "@ui-sdk/effect/autocomplete"
import { Field } from "@ui-sdk/effect/field"
import { contents } from "@ui-sdk/effect/primitive"
import { Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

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

const Message = UiSchema.TaggedEnum({
  Submitted: {
    entries: Schema.Array(Schema.Tuple([Schema.String, Schema.String])),
  },
})

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Message,
  events: Log,
}).make({
  init: () => null,
  update: ($, message) =>
    Message.match(message, {
      Submitted: ({ entries }) =>
        $.emit(
          log(
            `Submitted ${entries.map(([name, value]) => `${name}=${value}`).join("&")}`
          )
        ),
    }),
  view: (h) =>
    h.form
      .attrs({ id: "order", "data-slot": "stack" })
      .on("submit", ({ entries }) => Message.Submitted({ entries }))
      .children(
        Field(h, {
          view: (field) =>
            field.root(h.div).children(
              field.label(h.label).children("Fruit"),
              Autocomplete(h, {
                props: {
                  name: "fruit",
                  form: "order",
                  required: true,
                  defaultValue: "Apple",
                },
                view: (autocomplete) =>
                  contents(h).children(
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
              field.description(h.p).children("Any fruit, listed or not."),
              h.div.children(
                field.present("error")
                  ? field.error(h.div).children(field.stateOf("error").message)
                  : null
              )
            ),
        }),
        h.div
          .attr("data-slot", "row")
          .children(
            h.button
              .attrs({ type: "submit", "data-variant": "solid" })
              .children("Submit"),
            h.button.attr("type", "reset").children("Reset")
          )
      ),
})

export { Example }
