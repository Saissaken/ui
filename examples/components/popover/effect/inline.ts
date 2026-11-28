import { Html } from "@effect/ui/html"
import { Popover } from "@ui-sdk/effect/popover"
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
    h.div.attr("data-slot", "popover-frame").children(
      h.div.attr("data-slot", "popover-corner").children(
        Popover(h, {
          view: (popover) =>
            contents(h).children(
              popover.trigger(h.button).children("Feedback"),
              popover.present("content", content)
                ? popover
                    .content(h.div, content)
                    .children(
                      popover.title(h.h2).children("Send feedback"),
                      popover
                        .description(h.p)
                        .children(
                          "The panel sits in the corner box, above its trigger."
                        ),
                      h.div
                        .attr("data-slot", "row")
                        .children(popover.close(h.button).children("Close"))
                    )
                : null
            ),
        })
      )
    ),
})

export { Example }
