import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Popover } from "@ui-sdk/effect/popover"
import { contents } from "@ui-sdk/effect/primitive"
import { Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

const Message = UiSchema.TaggedEnum({ Logged: { text: Schema.String } })

const content = { keepMounted: true }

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
    Popover(h, {
      onEmit: (event) =>
        event._tag === "OpenChange"
          ? Message.Logged({ text: event.args[0] ? "Opening" : "Closing" })
          : event._tag === "OpenChangeComplete"
            ? Message.Logged({ text: event.args[0] ? "Open" : "Closed" })
            : undefined,
      view: (popover) =>
        contents(h).children(
          popover.trigger(h.button).children("What's New"),
          popover.present("content", content)
            ? popover
                .content(h.div, content)
                .children(
                  popover.title(h.h2).children("What's new"),
                  popover
                    .description(h.p)
                    .children("Comments now support threads and reactions."),
                  h.div
                    .attr("data-slot", "row")
                    .children(
                      popover
                        .close(h.button)
                        .attr("data-variant", "solid")
                        .children("Got It")
                    )
                )
            : null
        ),
    }),
})

export { Example }
