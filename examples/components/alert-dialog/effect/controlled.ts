import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { AlertDialog } from "@ui-sdk/effect/alert-dialog"
import { contents } from "@ui-sdk/effect/primitive"
import { Schema } from "effect"

const Message = UiSchema.TaggedEnum({
  ChangedOpen: { open: Schema.Boolean },
})

const Example = Html.component({
  name: "Example",
  model: Schema.Boolean,
  message: Message,
}).make({
  init: () => false,
  update: ($, message) =>
    Message.match(message, { ChangedOpen: ({ open }) => $.set(open) }),
  view: (h, open) =>
    h.div.attr("data-slot", "stack").children(
      AlertDialog(h, {
        props: { open },
        onEmit: (event) =>
          event._tag === "OpenChange"
            ? Message.ChangedOpen({ open: event.args[0] })
            : undefined,
        view: (alert) =>
          contents(h).children(
            alert.trigger(h.button).children("Review Changes"),
            alert.present("backdrop") ? alert.backdrop(h.div) : null,
            alert.present("content")
              ? alert
                  .content(h.div)
                  .children(
                    h.div
                      .attr("data-slot", "stack")
                      .children(
                        alert.title(h.h2).children("Discard unsaved changes?"),
                        alert
                          .description(h.p)
                          .children(
                            "Your edits will be lost if you leave without saving."
                          )
                      ),
                    h.div
                      .attr("data-slot", "row")
                      .children(
                        alert.close(h.button).children("Keep Editing"),
                        alert
                          .close(h.button, { value: "confirm" })
                          .attr("data-variant", "solid")
                          .children("Discard")
                      )
                  )
              : null
          ),
      })
    ),
})

export { Example }
