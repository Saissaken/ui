import { Html } from "@effect/ui/html"
import { Dialog } from "@ui-sdk/effect/dialog"
import { contents } from "@ui-sdk/effect/primitive"
import { Schema } from "effect"

const trigger = { shortcut: "mod+i" }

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
          dialog
            .trigger(h.button, trigger)
            .children(
              dialog.stateOf("trigger", trigger).open
                ? "Viewing"
                : "View Details",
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
                    dialog.title(h.h3).children("Details"),
                    dialog
                      .description(h.p)
                      .children(
                        dialog.stateOf("content").nested
                          ? "Opened from another dialog."
                          : "Quarterly report, updated today."
                      )
                  ),
                h.div.attr("data-slot", "row").children(
                  dialog.close(h.button).children("Close"),
                  dialog
                    .close(h.a)
                    .attrs({
                      "data-variant": "solid",
                      href: "https://example.com/details",
                    })
                    .children("Open the Full Page")
                )
              )
            : null
        ),
    }),
})

export { Example }
