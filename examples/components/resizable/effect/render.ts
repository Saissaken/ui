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
      view: (resizable) => {
        const files = {
          id: h.id("panel", "files"),
          defaultSize: 35,
          minSize: 20,
          collapsible: true,
        }
        const editor = { id: h.id("panel", "editor"), minSize: 30 }
        const filesState = resizable.stateOf("panel", files)
        const editorState = resizable.stateOf("panel", editor)
        return resizable
          .root(h.div)
          .children(
            resizable
              .panel(h.div, files)
              .children(
                h.h3("Files"),
                h.span
                  .attr("data-slot", "hint")
                  .children(
                    filesState.collapsed
                      ? "Collapsed"
                      : `${Math.round(filesState.size)}%`
                  )
              ),
            resizable.handle(h.div).attr("aria-label", "Resize files"),
            resizable
              .panel(h.div, editor)
              .children(
                h.h3("Editor"),
                h.span
                  .attr("data-slot", "hint")
                  .children(`${Math.round(editorState.size)}%`)
              )
          )
      },
    }),
})

export { Example }
