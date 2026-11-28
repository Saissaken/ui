import { Html } from "@effect/ui/html"
import { Resizable } from "@ui-sdk/effect/resizable"
import { Schema } from "effect"

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    Resizable(h, {
      view: (resizable) =>
        resizable.root(h.div).children(
          resizable
            .panel(h.div, {
              defaultSize: "200px",
              minSize: "160px",
              maxSize: "320px",
            })
            .children(
              h.h3("Docs"),
              h.ul.children(
                h.li("Getting Started"),
                h.li("Components"),
                h.li("Guides")
              )
            ),
          resizable
            .handle(h.div)
            .attr("aria-label", "Resize navigation")
            .children(h.div),
          resizable
            .panel(h.div, { minSize: 30 })
            .children(
              h.h3("Getting Started"),
              h.span.attr("data-slot", "hint").children("Install the packages")
            )
        ),
    }),
})

export { Example }
