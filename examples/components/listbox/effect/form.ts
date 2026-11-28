import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { contents } from "@ui-sdk/effect/primitive"
import { Listbox } from "@ui-sdk/effect/listbox"
import { Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

const toppings = [
  { value: "basil", label: "Basil" },
  { value: "cheese", label: "Extra cheese" },
  { value: "mushroom", label: "Mushroom" },
  { value: "olive", label: "Olive" },
  { value: "onion", label: "Onion" },
  { value: "pepper", label: "Pepper" },
]

const check = <M>(h: Html.H<M>) =>
  h.svg
    .attrs({
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      "stroke-width": "2",
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
      "aria-hidden": "true",
    })
    .children(h.path.attr("d", "M20 6 9 17l-5-5"))

const Message = UiSchema.TaggedEnum({
  Ordered: { toppings: Schema.Array(Schema.String) },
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
      Ordered: ({ toppings }) => $.emit(log(`Ordered ${toppings.join(", ")}`)),
    }),
  view: (h) =>
    h.div.attr("data-slot", "stack").children(
      Listbox(h, {
        props: {
          multiple: true,
          name: "toppings",
          form: "pizza-order",
          required: true,
          defaultValue: ["cheese"],
        },
        view: (listbox) =>
          contents(h).children(
            listbox
              .root(h.div)
              .attr("aria-label", "Toppings")
              .children(
                ...toppings.map((entry) => {
                  const indicator = { item: entry.value }
                  return listbox
                    .item(h.div.key(entry.value), { value: entry.value })
                    .children(
                      entry.label,
                      listbox.present("item-indicator", indicator)
                        ? listbox
                            .itemIndicator(h.span, indicator)
                            .children(check(h))
                        : null
                    )
                })
              ),
            listbox.formInput(h.textarea),
            ...listbox.api.internal
              .serialized()
              .map((key) =>
                listbox.valueInput(h.input.key(key), { id: key, value: key })
              )
          ),
      }),
      h.form
        .attrs({ id: "pizza-order", "data-slot": "row" })
        .on("submit", ({ entries }) =>
          Message.Ordered({
            toppings: entries
              .filter(([name]) => name === "toppings")
              .map(([, value]) => value),
          })
        )
        .children(
          h.button.attr("type", "reset").children("Reset"),
          h.button.attr("data-variant", "solid").children("Order")
        )
    ),
})

export { Example }
