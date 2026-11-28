import { Html } from "@effect/ui/html"
import { Dialog } from "@ui-sdk/effect/dialog"
import { contents } from "@ui-sdk/effect/primitive"
import { Schema } from "effect"

const content = { inline: true }

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    h.div.attr("data-slot", "dialog-frame").children(
      Dialog(h, {
        props: { modal: "trap-focus", closeOnOutsidePress: false },
        view: (dialog) =>
          contents(h).children(
            dialog.trigger(h.button).children("Delete Draft"),
            dialog.present("backdrop") ? dialog.backdrop(h.div) : null,
            dialog.present("content", content)
              ? dialog
                  .content(h.div, content)
                  .children(
                    h.div
                      .attr("data-slot", "stack")
                      .children(
                        dialog.title(h.h2).children("Delete this draft?"),
                        dialog
                          .description(h.p)
                          .children(
                            "The preview keeps its dialog inside the frame."
                          )
                      ),
                    h.div
                      .attr("data-slot", "row")
                      .children(
                        dialog.close(h.button).children("Cancel"),
                        dialog
                          .close(h.button)
                          .attr("data-variant", "destructive")
                          .children("Delete")
                      )
                  )
              : null
          ),
      })
    ),
})

export { Example }
