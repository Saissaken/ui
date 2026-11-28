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
            .panel(h.div, { defaultSize: 35, minSize: 20 })
            .children(
              h.h3("Files"),
              h.ul.children(
                h.li("page.tsx"),
                h.li("layout.tsx"),
                h.li("globals.css")
              )
            ),
          resizable.handle(h.div).attr("aria-label", "Resize files"),
          resizable.panel(h.div, { defaultSize: 65, minSize: 40 }).children(
            Resizable(h, {
              props: { orientation: "vertical" },
              view: (editor) =>
                editor
                  .root(h.div)
                  .children(
                    editor
                      .panel(h.div, { defaultSize: 60, minSize: 30 })
                      .children(
                        h.h3("page.tsx"),
                        h.span
                          .attr("data-slot", "hint")
                          .children("Saved just now")
                      ),
                    editor.handle(h.div).attr("aria-label", "Resize editor"),
                    editor
                      .panel(h.div, { defaultSize: 40, minSize: 30 })
                      .children(
                        h.h3("Terminal"),
                        h.span
                          .attr("data-slot", "hint")
                          .children("Ready on port 3000")
                      )
                  ),
            })
          )
        ),
    }),
})

export { Example }
