import { Html } from "@effect/ui/html"
import { AlertDialog } from "@ui-sdk/effect/alert-dialog"
import { contents } from "@ui-sdk/effect/primitive"
import { Schema } from "effect"

const trigger = { shortcut: "mod+shift+h" }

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
          alert
            .trigger(h.button, trigger)
            .children(
              "Clear History",
              alert
                .shortcut(h.kbd, trigger)
                .children(alert.stateOf("shortcut", trigger).text)
            ),
          alert.present("backdrop") ? alert.backdrop(h.div) : null,
          alert.present("content")
            ? alert
                .content(h.div)
                .children(
                  h.div
                    .attr("data-slot", "stack")
                    .children(
                      alert.title(h.h2).children("Clear your history?"),
                      alert
                        .description(h.p)
                        .children(
                          "Recent searches and visited pages are removed from this device."
                        )
                    ),
                  h.div
                    .attr("data-slot", "row")
                    .children(
                      alert.close(h.button).children("Cancel"),
                      alert
                        .close(h.button, { value: "confirm" })
                        .attr("data-variant", "solid")
                        .children("Clear")
                    )
                )
            : null
        ),
    }),
})

export { Example }
