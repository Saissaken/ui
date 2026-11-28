import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { createListboxController, Listbox } from "@ui-sdk/effect/listbox"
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

const controller = createListboxController<string, true>()

const Message = UiSchema.TaggedEnum({
  Changed: { count: Schema.Number, reason: Schema.String },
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
      Changed: ({ count, reason }) =>
        $.emit(log(`${count} selected (${reason})`)),
    }),
  view: (h) =>
    h.div.attr("data-slot", "stack").children(
      h.div.attr("data-slot", "controls").children(
        h.button
          .attr("type", "button")
          .on("click", () => {
            controller.selectAll()
            return undefined
          })
          .children("Select All"),
        h.button
          .attr("type", "button")
          .on("click", () => {
            controller.clear()
            return undefined
          })
          .children("Clear"),
        h.button
          .attr("type", "button")
          .on("click", () => {
            controller.focus()
            return undefined
          })
          .children("Focus")
      ),
      Listbox(h, {
        props: { multiple: true, controller },
        onEmit: (event) =>
          event._tag === "ValueChange"
            ? Message.Changed({
                count: event.args[0].length,
                reason: event.args[1].reason,
              })
            : undefined,
        view: (listbox) =>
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
      })
    ),
})

export { Example }
