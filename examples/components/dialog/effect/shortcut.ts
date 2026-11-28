import { Html } from "@effect/ui/html"
import { Dialog } from "@ui-sdk/effect/dialog"
import { Field } from "@ui-sdk/effect/field"
import { Input } from "@ui-sdk/effect/input"
import { contents } from "@ui-sdk/effect/primitive"
import { Schema } from "effect"

const trigger = { shortcut: "mod+j" }

const fields = [
  { label: "Name", name: "name", type: "text", placeholder: "Kofi Mensah" },
  {
    label: "Email",
    name: "email",
    type: "email",
    placeholder: "kofi@example.com",
  },
]

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    Dialog(h, {
      view: (dialog) =>
        contents(h).children(
          dialog.trigger(h.button, trigger).children(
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
              .children(
                h.path.attr("d", "M5 12h14"),
                h.path.attr("d", "M12 5v14")
              ),
            "New Contact",
            dialog
              .shortcut(h.kbd, trigger)
              .children(dialog.stateOf("shortcut", trigger).text)
          ),
          dialog.present("backdrop") ? dialog.backdrop(h.div) : null,
          dialog.present("content")
            ? dialog.content(h.div).children(
                h.div
                  .attr("data-slot", "stack")
                  .children(
                    dialog.title(h.h2).children("New contact"),
                    dialog
                      .description(h.p)
                      .children("Add someone to your address book.")
                  ),
                h.form
                  .attrs({ "data-slot": "stack", method: "dialog" })
                  .children(
                    ...fields.map((entry) =>
                      Field(h, {
                        key: entry.name,
                        view: (field) =>
                          field.root(h.div).children(
                            field.label(h.label).children(entry.label),
                            Input(h, {
                              view: (input) =>
                                input
                                  .root(field.control(h.input), {
                                    required: true,
                                  })
                                  .attrs(
                                    entry.type === "email"
                                      ? {
                                          name: entry.name,
                                          type: "email",
                                          placeholder: entry.placeholder,
                                        }
                                      : {
                                          name: entry.name,
                                          placeholder: entry.placeholder,
                                        }
                                  ),
                            })
                          ),
                      })
                    ),
                    h.div.attr("data-slot", "row").children(
                      dialog.close(h.button).children("Cancel"),
                      h.button
                        .attrs({
                          "data-variant": "solid",
                          type: "submit",
                          value: "save",
                        })
                        .children("Save Contact")
                    )
                  )
              )
            : null
        ),
    }),
})

export { Example }
