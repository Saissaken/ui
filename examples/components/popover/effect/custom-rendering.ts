import { Html } from "@effect/ui/html"
import { Popover } from "@ui-sdk/effect/popover"
import { contents } from "@ui-sdk/effect/primitive"
import { Schema } from "effect"

const trigger = { shortcut: "mod+u" }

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
          popover
            .trigger(h.button, trigger)
            .children(
              popover.stateOf("trigger", trigger).open
                ? "Hide Updates"
                : "Show Updates",
              popover
                .shortcut(h.span, trigger)
                .children(popover.stateOf("shortcut", trigger).text)
            ),
          popover.present("content")
            ? popover
                .content(h.div)
                .children(
                  popover.title(h.h3).children("Updates"),
                  popover
                    .description(h.p)
                    .children("Version 2.4 adds threaded comments."),
                  popover
                    .close(h.a)
                    .attr("href", "#")
                    .children("Read the Changelog")
                )
            : null
        ),
    }),
})

export { Example }
