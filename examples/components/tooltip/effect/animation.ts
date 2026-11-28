import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { contents } from "@ui-sdk/effect/primitive"
import { Tooltip } from "@ui-sdk/effect/tooltip"
import { Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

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

const Message = UiSchema.TaggedEnum({ Logged: { text: Schema.String } })

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Message,
  events: Log,
}).make({
  init: () => null,
  update: ($, message) =>
    Message.match(message, { Logged: ({ text }) => $.emit(log(text)) }),
  view: (h) =>
    Tooltip(h, {
      onEmit: (event) =>
        event._tag === "OpenChange"
          ? Message.Logged({ text: event.args[0] ? "Opening" : "Closing" })
          : event._tag === "OpenChangeComplete"
            ? Message.Logged({ text: event.args[0] ? "Open" : "Closed" })
            : undefined,
      view: (tooltip) =>
        contents(h).children(
          tooltip
            .trigger(h.button)
            .attr("aria-label", "Archive")
            .children(
              icon(h).children(
                h.rect.attrs({
                  width: "20",
                  height: "5",
                  x: "2",
                  y: "3",
                  rx: "1",
                }),
                h.path.attr("d", "M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8"),
                h.path.attr("d", "M10 12h4")
              )
            ),
          tooltip.present("content")
            ? tooltip.content(h.div).children("Archive")
            : null
        ),
    }),
})

export { Example }
