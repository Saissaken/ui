import { Command, UiSchema } from "@effect/ui"
import { Html, HtmlCommand } from "@effect/ui/html"
import { Dialog } from "@ui-sdk/effect/dialog"
import { Field } from "@ui-sdk/effect/field"
import { contents } from "@ui-sdk/effect/primitive"
import { Schema } from "effect"

const Post = Html.ref("Post", "textarea")

const Model = Schema.Struct({
  open: Schema.Boolean,
  dirty: Schema.Boolean,
  asking: Schema.Boolean,
})

const Message = UiSchema.TaggedEnum({
  Opened: {},
  Closed: {},
  Typed: { dirty: Schema.Boolean },
  Asked: {},
  KeptEditing: {},
})

const closed = { open: false, dirty: false, asking: false }

const Example = Html.component({
  name: "Example",
  model: Model,
  message: Message,
}).make({
  init: () => closed,
  update: ($, message) =>
    Message.match(message, {
      Opened: () => $.evolve({ open: true }),
      Closed: () => $.set(closed),
      Typed: ({ dirty }) => $.evolve({ dirty }),
      Asked: () => $.evolve({ asking: true }),
      KeptEditing: () =>
        $.evolve({ asking: false }).run(
          Command.asNoop(HtmlCommand.Focus.make({ ref: Post }))
        ),
    }),
  view: (h, model) =>
    Dialog(h, {
      props: { open: model.open, dismissible: !model.dirty },
      onEmit: (event) =>
        event._tag === "OpenChange"
          ? event.args[0]
            ? Message.Opened()
            : Message.Closed()
          : event._tag === "DismissAttempt"
            ? Message.Asked()
            : undefined,
      view: (dialog) =>
        contents(h).children(
          dialog.trigger(h.button).children("Write a Post"),
          dialog.present("backdrop") ? dialog.backdrop(h.div) : null,
          dialog.present("content")
            ? dialog.content(h.div).children(
                h.div
                  .attr("data-slot", "stack")
                  .children(
                    dialog.title(h.h2).children("New post"),
                    dialog
                      .description(h.p)
                      .children("Share an update with your team.")
                  ),
                Field(h, {
                  view: (field) =>
                    field.root(h.div).children(
                      field.label(h.label).children("Post"),
                      field
                        .control(h.textarea)
                        .ref(Post)
                        .attr("placeholder", "What's new?")
                        .on("input", ({ value }) =>
                          Message.Typed({ dirty: value !== "" })
                        )
                    ),
                }),
                model.asking
                  ? h.div.attrs({ "data-slot": "row", role: "alert" }).children(
                      "Discard your changes?",
                      h.div.attr("data-slot", "row").children(
                        h.button
                          .attr("type", "button")
                          .on("click", () => Message.KeptEditing())
                          .children("Keep Editing"),
                        h.button
                          .attrs({ "data-variant": "solid", type: "button" })
                          .on("click", () => Message.Closed())
                          .children("Discard")
                      )
                    )
                  : h.div
                      .attr("data-slot", "row")
                      .children(
                        dialog
                          .close(h.button, { value: "post" })
                          .attr("data-variant", "solid")
                          .children("Post")
                      )
              )
            : null
        ),
    }),
})

export { Example }
