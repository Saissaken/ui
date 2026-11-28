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
      view: (popover) =>
        contents(h).children(
          popover.trigger(h.button).children("Share"),
          popover.present("content")
            ? popover.content(h.div).children(
                popover.title(h.h2).children("Share this document"),
                popover
                  .description(h.p)
                  .children("Anyone with the link can view it."),
                Field(h, {
                  view: (field) =>
                    field.root(h.div).children(
                      field.label(h.label).children("Link"),
                      Input(h, {
                        props: { defaultValue: "acme.app/d/q3-roadmap" },
                        view: (input) =>
                          input.root(field.control(h.input), {
                            readOnly: true,
                          }),
                      })
                    ),
                }),
                h.div
                  .attr("data-slot", "row")
                  .children(
                    popover.close(h.button.key("cancel")).children("Cancel"),
                    popover
                      .close(h.button.key("copy"))
                      .attr("data-variant", "solid")
                      .children("Copy Link")
                  )
              )
            : null
        ),
    }),
})

export { Example }
