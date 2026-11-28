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
      props: { autoSaveId: "docs-persistence" },
      view: (resizable) =>
        resizable.root(h.div).children(
          resizable
            .panel(h.div, {
              id: "docs-sidebar",
              defaultSize: 30,
              minSize: 20,
            })
            .children(
              h.h3("Outline"),
              h.ul.children(
                h.li("Introduction"),
                h.li("Installation"),
                h.li("Usage")
              )
            ),
          resizable
            .handle(h.div)
            .attr("aria-label", "Resize outline")
            .children(h.div),
          resizable
            .panel(h.div, { id: "docs-content", minSize: 30 })
            .children(
              h.h3("Introduction"),
              h.span
                .attr("data-slot", "hint")
                .children("Last edited by Wren Takahashi")
            )
        ),
    }),
})

export { Example }
