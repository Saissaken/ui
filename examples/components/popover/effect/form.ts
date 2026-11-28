import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Field } from "@ui-sdk/effect/field"
import { Input } from "@ui-sdk/effect/input"
import { Popover } from "@ui-sdk/effect/popover"
import { contents } from "@ui-sdk/effect/primitive"
import { Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

const Message = UiSchema.TaggedEnum({
  ChangedOpen: { open: Schema.Boolean },
  Saved: { name: Schema.String },
})

const Example = Html.component({
  name: "Example",
  model: Schema.Boolean,
  message: Message,
  events: Log,
}).make({
  init: () => false,
  update: ($, message) =>
    Message.match(message, {
      ChangedOpen: ({ open }) => $.set(open),
      Saved: ({ name }) => $.set(false).emit(log(`Saved ${name}`)),
    }),
  view: (h, open) =>
    Popover(h, {
      props: { open },
      onEmit: (event) =>
        event._tag === "OpenChange"
          ? Message.ChangedOpen({ open: event.args[0] })
          : undefined,
      view: (popover) =>
        contents(h).children(
          popover.trigger(h.button).children("Edit Profile"),
          popover.present("content")
            ? popover.content(h.div).children(
                popover.title(h.h2).children("Edit profile"),
                popover
                  .description(h.p)
                  .children("Your name shows on your posts."),
                h.form
                  .attr("data-slot", "stack")
                  .on("submit", ({ fields }) =>
                    Message.Saved({ name: fields.name ?? "" })
                  )
                  .children(
                    Field(h, {
                      view: (field) =>
                        field.root(h.div).children(
                          field.label(h.label).children("Name"),
                          Input(h, {
                            props: { defaultValue: "Hollis Grant" },
                            view: (input) =>
                              input
                                .root(field.control(h.input), {
                                  required: true,
                                })
                                .attr("name", "name"),
                          })
                        ),
                    }),
                    h.div
                      .attr("data-slot", "row")
                      .children(
                        popover.close(h.button).children("Cancel"),
                        h.button
                          .attrs({ type: "submit", "data-variant": "solid" })
                          .children("Save")
                      )
                  )
              )
            : null
        ),
    }),
})

export { Example }
