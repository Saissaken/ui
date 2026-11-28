import { Html } from "@effect/ui/html"
import { Field } from "@ui-sdk/effect/field"
import { Input } from "@ui-sdk/effect/input"
import { Popover } from "@ui-sdk/effect/popover"
import { contents } from "@ui-sdk/effect/primitive"
import { Schema } from "effect"

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    Popover(h, {
      props: { presentation: "sheet" },
      view: (popover) => {
        const content = popover.content(h.div).children(
          popover.title(h.h2).children("New reminder"),
          popover
            .description(h.p)
            .children("We'll notify you at the time you pick."),
          Field(h, {
            view: (field) =>
              field.root(h.div).children(
                field.label(h.label).children("Remind me to"),
                Input(h, {
                  props: { defaultValue: "Send the Q3 roadmap" },
                  view: (input) => input.root(field.control(h.input)),
                })
              ),
          }),
          h.div
            .attr("data-slot", "row")
            .children(
              popover.close(h.button).children("Cancel"),
              popover
                .close(h.button)
                .attr("data-variant", "solid")
                .children("Save")
            )
        )
        return contents(h).children(
          popover.trigger(h.button).children("Add Reminder"),
          popover.present("content")
            ? popover.present("viewport")
              ? popover.viewport(h.div).children(content)
              : content
            : null
        )
      },
    }),
})

export { Example }
