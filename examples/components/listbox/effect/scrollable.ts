import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Listbox } from "@ui-sdk/effect/listbox"
import { Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

const timezones = Array.from({ length: 27 }, (_, index) => {
  const offset = index - 12
  const label = `UTC${offset < 0 ? "−" : "+"}${String(Math.abs(offset)).padStart(2, "0")}:00`
  return { value: `utc${offset}`, label }
})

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

const Message = UiSchema.TaggedEnum({ Highlighted: { index: Schema.Number } })

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Message,
  events: Log,
}).make({
  init: () => null,
  update: ($, message) =>
    Message.match(message, {
      Highlighted: ({ index }) =>
        $.emit(
          log(
            `Focused ${timezones[index].label} (${index + 1} of ${timezones.length})`
          )
        ),
    }),
  view: (h) =>
    Listbox(h, {
      props: { defaultValue: "utc9" },
      onEmit: (event) =>
        event._tag === "Highlight" && event.args[0]
          ? Message.Highlighted({ index: event.args[1].index })
          : undefined,
      view: (listbox) =>
        listbox
          .root(h.div)
          .attr("aria-label", "Time zone")
          .children(
            ...timezones.map((zone, index) => {
              const indicator = { item: zone.value }
              return listbox
                .item(h.div.key(zone.value), { value: zone.value, index })
                .children(
                  zone.label,
                  listbox.present("item-indicator", indicator)
                    ? listbox
                        .itemIndicator(h.span, indicator)
                        .children(check(h))
                    : null
                )
            })
          ),
    }),
})

export { Example }
