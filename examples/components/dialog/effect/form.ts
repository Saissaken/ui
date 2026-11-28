import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Dialog } from "@ui-sdk/effect/dialog"
import { Field } from "@ui-sdk/effect/field"
import { Input } from "@ui-sdk/effect/input"
import { contents } from "@ui-sdk/effect/primitive"
import { Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

const Message = UiSchema.TaggedEnum({
  Closed: {
    reason: Schema.String,
    returnValue: Schema.optional(Schema.String),
  },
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
      Closed: ({ reason, returnValue }) =>
        $.emit(
          log(returnValue ? `Saved as ${returnValue}` : `Closed (${reason})`)
        ),
    }),
  view: (h) =>
    Dialog(h, {
      onEmit: (event) => {
        if (event._tag !== "OpenChange" || event.args[0]) {
          return undefined
        }
        const { reason, returnValue } = event.args[1]
        return returnValue
          ? Message.Closed({ reason, returnValue })
          : Message.Closed({ reason })
      },
      view: (dialog) =>
        contents(h).children(
          dialog.trigger(h.button).children("New Article"),
          dialog.present("backdrop") ? dialog.backdrop(h.div) : null,
          dialog.present("content")
            ? dialog.content(h.div).children(
                h.div
                  .attr("data-slot", "stack")
                  .children(
                    dialog.title(h.h2).children("New article"),
                    dialog
                      .description(h.p)
                      .children("Save it as a draft or publish it now.")
                  ),
                h.form
                  .attrs({ "data-slot": "stack", method: "dialog" })
                  .children(
                    Field(h, {
                      view: (field) =>
                        field.root(h.div).children(
                          field.label(h.label).children("Title"),
                          Input(h, {
                            props: {
                              defaultValue: "Shipping updates for spring",
                            },
                            view: (input) =>
                              input.root(field.control(h.input), {
                                required: true,
                              }),
                          })
                        ),
                    }),
                    h.div.attr("data-slot", "row").children(
                      h.button
                        .attrs({ type: "submit", value: "draft" })
                        .children("Save Draft"),
                      h.button
                        .attrs({
                          "data-variant": "solid",
                          type: "submit",
                          value: "published",
                        })
                        .children("Publish")
                    )
                  )
              )
            : null
        ),
    }),
})

export { Example }
