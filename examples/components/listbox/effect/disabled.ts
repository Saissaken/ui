import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Listbox } from "@ui-sdk/effect/listbox"
import { Schema } from "effect"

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

const Message = UiSchema.TaggedEnum({ Toggled: {} })

const Example = Html.component({
  name: "Example",
  model: Schema.Boolean,
  message: Message,
}).make({
  init: () => false,
  update: ($, message) =>
    Message.match(message, { Toggled: () => $.set(!$.model) }),
  view: (h, disabled) =>
    h.div.attr("data-slot", "stack").children(
      h.div.attr("data-slot", "controls").children(
        h.button
          .attr("type", "button")
          .on("click", () => Message.Toggled())
          .children(disabled ? "Enable the List" : "Disable the List")
      ),
      Listbox(h, {
        props: { multiple: true, disabled, defaultValue: ["basil"] },
        view: (listbox) =>
          listbox
            .root(h.div)
            .attr("aria-label", "Toppings")
            .children(
              ...toppings.map((entry) => {
                const indicator = { item: entry.value }
                return listbox
                  .item(h.div.key(entry.value), {
                    value: entry.value,
                    disabled: entry.value === "olive",
                  })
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
      })
    ),
})

export { Example }
