import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Combobox } from "@ui-sdk/effect/combobox"
import { contents } from "@ui-sdk/effect/primitive"
import { Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

const titles = [
  "Designer",
  "Engineer",
  "Engineering manager",
  "Product manager",
  "Researcher",
]

const svg = <M>(h: Html.H<M>) =>
  h.svg.attrs({
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    "stroke-width": "2",
    "stroke-linecap": "round",
    "stroke-linejoin": "round",
    "aria-hidden": "true",
  })

const check = <M>(h: Html.H<M>) =>
  svg(h).children(h.path.attr("d", "M20 6 9 17l-5-5"))

const Message = UiSchema.TaggedEnum({
  Changed: { value: Schema.NullOr(Schema.String), reason: Schema.String },
})

const Example = Html.component({
  name: "Example",
  model: Schema.NullOr(Schema.String),
  message: Message,
  events: Log,
}).make({
  init: () => null,
  update: ($, message) =>
    Message.match(message, {
      Changed: ({ value, reason }) =>
        $.set(value).emit(
          log(`${value ? `“${value}”` : "No title"} (${reason})`)
        ),
    }),
  view: (h, value) =>
    Combobox(h, {
      props: { allowCustomValue: true, value },
      onEmit: (event) =>
        event._tag === "ValueChange"
          ? Message.Changed({
              value: event.args[0],
              reason: event.args[1].reason,
            })
          : undefined,
      view: (combobox) => {
        const empty = combobox.stateOf("empty")
        return contents(h).children(
          h.div
            .attr("data-slot", "stack")
            .children(
              combobox.label(h.label).children("Job title"),
              combobox.input(h.input).attr("placeholder", "Type any title…")
            ),
          combobox.present("content")
            ? combobox.content(h.div).children(
                combobox.present("empty")
                  ? combobox
                      .empty(h.div)
                      .children(
                        empty.empty
                          ? `Press Enter to use “${empty.query}”.`
                          : null
                      )
                  : null,
                combobox.list(h.div).children(
                  ...titles.map((title) => {
                    const indicator = { item: title }
                    return combobox
                      .item(h.div.key(title), { value: title })
                      .children(
                        title,
                        combobox.present("item-indicator", indicator)
                          ? combobox
                              .itemIndicator(h.span, indicator)
                              .children(check(h))
                          : null
                      )
                  })
                )
              )
            : null
        )
      },
    }),
})

export { Example }
