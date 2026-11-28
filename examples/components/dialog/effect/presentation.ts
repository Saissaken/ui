import { Html } from "@effect/ui/html"
import { Dialog } from "@ui-sdk/effect/dialog"
import { Field } from "@ui-sdk/effect/field"
import { Input } from "@ui-sdk/effect/input"
import { contents } from "@ui-sdk/effect/primitive"
import { Schema } from "effect"

const fields = [
  { label: "Name", value: "Hollis Grant" },
  { label: "Username", value: "@hollis" },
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
      props: { presentation: "sheet" },
      view: (dialog) => {
        const content = dialog.content(h.div).children(
          h.div
            .attr("data-slot", "stack")
            .children(
              dialog.title(h.h2).children("Edit profile"),
              dialog
                .description(h.p)
                .children(
                  "Make changes to your profile here. Save when you're done."
                )
            ),
          ...fields.map((entry) =>
            Field(h, {
              key: entry.label,
              view: (field) =>
                field.root(h.div).children(
                  field.label(h.label).children(entry.label),
                  Input(h, {
                    props: { defaultValue: entry.value },
                    view: (input) => input.root(field.control(h.input)),
                  })
                ),
            })
          ),
          h.div
            .attr("data-slot", "row")
            .children(
              dialog.close(h.button).children("Cancel"),
              dialog
                .close(h.button, { value: "save" })
                .attr("data-variant", "solid")
                .children("Save Changes")
            )
        )
        return contents(h).children(
          dialog.trigger(h.button).children("Edit Profile"),
          dialog.present("content")
            ? dialog.present("viewport")
              ? dialog.viewport(h.div).children(content)
              : content
            : null
        )
      },
    }),
})

export { Example }
