import { Html } from "@effect/ui/html"
import { AlertDialog } from "@ui-sdk/effect/alert-dialog"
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
    AlertDialog(h, {
      view: (alert) =>
        contents(h).children(
          alert.trigger(h.button).children("Delete Project"),
          alert.present("backdrop") ? alert.backdrop(h.div) : null,
          alert.present("content")
            ? alert
                .content(h.div)
                .children(
                  h.div
                    .attr("data-slot", "stack")
                    .children(
                      alert.title(h.h2).children("Delete this project?"),
                      alert
                        .description(h.p)
                        .children(
                          "This permanently deletes the project, its files and its deployment history for everyone on your team."
                        )
                    ),
                  h.div
                    .attr("data-slot", "row")
                    .children(
                      alert.close(h.button).children("Cancel"),
                      alert
                        .close(h.button, { value: "confirm" })
                        .attr("data-variant", "solid")
                        .children("Delete")
                    )
                )
            : null
        ),
    }),
})

export { Example }
