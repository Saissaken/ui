import { Html } from "@effect/ui/html"
import { Resizable, type ResizableStorage } from "@ui-sdk/effect/resizable"
import { Schema } from "effect"

const session: ResizableStorage = {
  getItem: (key) => sessionStorage.getItem(key),
  setItem: (key, value) => sessionStorage.setItem(key, value),
}

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    Resizable(h, {
      props: { autoSaveId: "docs-storage", storage: session },
      view: (resizable) =>
        resizable.root(h.div).children(
          resizable
            .panel(h.div, {
              id: "session-chats",
              defaultSize: 35,
              minSize: 20,
            })
            .children(
              h.h3("Messages"),
              h.ul.children(
                h.li("Inès Moreau"),
                h.li("Kofi Mensah"),
                h.li("Wren Takahashi")
              )
            ),
          resizable.handle(h.div).attr("aria-label", "Resize messages"),
          resizable
            .panel(h.div, { id: "session-thread", minSize: 20 })
            .children(
              h.h3("Inès Moreau"),
              h.span
                .attr("data-slot", "hint")
                .children("Can we move the review to Friday?")
            )
        ),
    }),
})

export { Example }
