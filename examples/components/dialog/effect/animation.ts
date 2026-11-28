import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Dialog } from "@ui-sdk/effect/dialog"
import { contents } from "@ui-sdk/effect/primitive"
import { Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

const Message = UiSchema.TaggedEnum({ Finished: { open: Schema.Boolean } })

const content = { keepMounted: true }

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Message,
  events: Log,
}).make({
  init: () => null,
  update: ($, message) =>
    Message.match(message, {
      Finished: ({ open }) =>
        $.emit(log(open ? "Finished opening" : "Finished closing")),
    }),
  view: (h) =>
    Dialog(h, {
      onEmit: (event) =>
        event._tag === "OpenChangeComplete"
          ? Message.Finished({ open: event.args[0] })
          : undefined,
      view: (dialog) =>
        contents(h).children(
          dialog.trigger(h.button).children("Slide In"),
          dialog.present("backdrop") ? dialog.backdrop(h.div) : null,
          dialog.present("content", content)
            ? dialog
                .content(h.div, content)
                .children(
                  h.div
                    .attr("data-slot", "stack")
                    .children(
                      dialog.title(h.h2).children("Slide and fade"),
                      dialog
                        .description(h.p)
                        .children(
                          "300ms in and out. Focus returns as soon as it starts closing."
                        )
                    ),
                  h.div
                    .attr("data-slot", "row")
                    .children(
                      dialog
                        .close(h.button)
                        .attr("data-variant", "solid")
                        .children("Close")
                    )
                )
            : null
        ),
    }),
})

export { Example }
