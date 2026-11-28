import { Command, UiSchema } from "@effect/ui"
import { Html, HtmlCommand } from "@effect/ui/html"
import { Field } from "@ui-sdk/effect/field"
import { Popover } from "@ui-sdk/effect/popover"
import { contents } from "@ui-sdk/effect/primitive"
import { Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

const Note = Html.ref("Note", "textarea")

const Model = Schema.Struct({
  open: Schema.Boolean,
  note: Schema.String,
  asking: Schema.Boolean,
})

const Message = UiSchema.TaggedEnum({
  Opened: {},
  Closed: {},
  Typed: { note: Schema.String },
  KeptOpen: { reason: Schema.String },
  Saved: {},
  KeptEditing: {},
  Discarded: {},
})

const closed = { open: false, note: "", asking: false }

const Example = Html.component({
  name: "Example",
  model: Model,
  message: Message,
  events: Log,
}).make({
  init: () => closed,
  update: ($, message) =>
    Message.match(message, {
      Opened: () => $.evolve({ open: true }),
      Closed: () => $.set(closed),
      Typed: ({ note }) => $.evolve({ note }),
      KeptOpen: ({ reason }) =>
        $.evolve({ asking: true }).emit(log(`Kept open (${reason})`)),
      Saved: () =>
        $.set(closed).emit(
          log($.model.note ? "Saved the note" : "Nothing to save")
        ),
      KeptEditing: () =>
        $.evolve({ asking: false }).run(
          Command.asNoop(HtmlCommand.Focus.make({ ref: Note }))
        ),
      Discarded: () => $.set(closed).emit(log("Discarded the note")),
    }),
  view: (h, model) =>
    Popover(h, {
      props: { open: model.open, dismissible: model.note === "" },
      onEmit: (event) =>
        event._tag === "OpenChange"
          ? event.args[0]
            ? Message.Opened()
            : Message.Closed()
          : event._tag === "DismissAttempt"
            ? Message.KeptOpen({ reason: event.args[0].reason })
            : undefined,
      view: (popover) =>
        contents(h).children(
          popover.trigger(h.button).children("Add Note"),
          popover.present("content")
            ? popover.content(h.div).children(
                popover.title(h.h2).children("Add a note"),
                popover.description(h.p).children("Only your team can see it."),
                Field(h, {
                  view: (field) =>
                    field.root(h.div).children(
                      field.label(h.label).children("Note"),
                      field
                        .control(h.textarea)
                        .ref(Note)
                        .attr(
                          "placeholder",
                          "Call the printer about the proofs."
                        )
                        .value(model.note)
                        .on("input", ({ value }) =>
                          Message.Typed({ note: value })
                        )
                    ),
                }),
                model.asking
                  ? h.div.attrs({ "data-slot": "row", role: "alert" }).children(
                      "Discard your note?",
                      h.div.attr("data-slot", "row").children(
                        h.button
                          .attrs({ type: "button", "data-size": "sm" })
                          .on("click", () => Message.KeptEditing())
                          .children("Keep Editing"),
                        h.button
                          .attrs({
                            type: "button",
                            "data-size": "sm",
                            "data-variant": "solid",
                          })
                          .on("click", () => Message.Discarded())
                          .children("Discard")
                      )
                    )
                  : h.div.attr("data-slot", "row").children(
                      popover.close(h.button).children("Cancel"),
                      h.button
                        .attrs({ type: "button", "data-variant": "solid" })
                        .on("click", () => Message.Saved())
                        .children("Save")
                    )
              )
            : null
        ),
    }),
})

export { Example }
