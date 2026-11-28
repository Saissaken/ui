import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Autocomplete } from "@ui-sdk/effect/autocomplete"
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

function refuseLong(next: string, details: { cancel: () => void }) {
  if (next.length > 12) {
    details.cancel()
  }
}

const Message = UiSchema.TaggedEnum({
  ChangedValue: { value: Schema.String, reason: Schema.String },
  ChangedOpen: { open: Schema.Boolean, reason: Schema.String },
  Settled: { open: Schema.Boolean },
  Highlighted: { value: Schema.String },
})

const Example = Html.component({
  name: "Example",
  model: Schema.Struct({ value: Schema.String, open: Schema.Boolean }),
  message: Message,
  events: Log,
}).make({
  init: () => ({ value: "", open: false }),
  update: ($, message) =>
    Message.match(message, {
      ChangedValue: ({ value, reason }) =>
        $.evolve({ value }).emit(log(`text: ${reason}`)),
      ChangedOpen: ({ open, reason }) =>
        $.evolve({ open }).emit(
          log(`${open ? "opened" : "closed"}: ${reason}`)
        ),
      Settled: ({ open }) =>
        $.emit(log(`${open ? "opened" : "closed"} and settled`)),
      Highlighted: ({ value }) => $.emit(log(`highlighted ${value}`)),
    }),
  view: (h, model) =>
    h.div.attr("data-slot", "stack").children(
      Autocomplete(h, {
        props: {
          value: model.value,
          onValueChange: refuseLong,
          open: model.open,
          debug: true,
        },
        onEmit: (event) => {
          switch (event._tag) {
            case "ValueChange":
              return Message.ChangedValue({
                value: event.args[0],
                reason: event.args[1].reason,
              })
            case "OpenChange":
              return Message.ChangedOpen({
                open: event.args[0],
                reason: event.args[1].reason,
              })
            case "OpenChangeComplete":
              return Message.Settled({ open: event.args[0] })
            case "Highlight":
              return event.args[0]
                ? Message.Highlighted({ value: event.args[0] })
                : undefined
            default:
              return undefined
          }
        },
        view: (autocomplete) =>
          contents(h).children(
            autocomplete
              .label(h.label)
              .children("Fruit (12 characters at most)"),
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
      })
    ),
})

export { Example }
