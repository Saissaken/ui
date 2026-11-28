import { Html } from "@effect/ui/html"
import { Dialog } from "@ui-sdk/effect/dialog"
import { Field } from "@ui-sdk/effect/field"
import { Input } from "@ui-sdk/effect/input"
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
    Dialog(h, {
      view: (dialog) =>
        contents(h).children(
          dialog.trigger(h.button).children("Share"),
          dialog.present("backdrop") ? dialog.backdrop(h.div) : null,
          dialog.present("content")
            ? dialog.content(h.div).children(
                h.div
                  .attr("data-slot", "stack")
                  .children(
                    dialog.title(h.h2).children("Share link"),
                    dialog
                      .description(h.p)
                      .children(
                        "Anyone who has this link will be able to view this."
                      )
                  ),
                Field(h, {
                  view: (field) =>
                    field.root(h.div).children(
                      field.label(h.label).children("Link"),
                      Input(h, {
                        props: { defaultValue: "https://example.com/project" },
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
                    dialog
                      .close(h.button)
                      .attr("data-variant", "solid")
                      .children("Done")
                  ),
                dialog
                  .close(h.button)
                  .attr("aria-label", "Close")
                  .children(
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
                        h.path.attr("d", "M18 6 6 18"),
                        h.path.attr("d", "m6 6 12 12")
                      )
                  )
              )
            : null
        ),
    }),
})

export { Example }
