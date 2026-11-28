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
        resizable
          .root(h.div)
          .children(
            resizable
              .panel(h.div, { defaultSize: 35, minSize: 20 })
              .children(
                h.h3("Channels"),
                h.ul.children(h.li("general"), h.li("design"), h.li("releases"))
              ),
            resizable
              .handle(h.div)
              .attr("aria-label", "Resize channels")
              .children(h.div),
            resizable
              .panel(h.div, { defaultSize: 65, minSize: 20 })
              .children(
                h.h3("general"),
                h.span
                  .attr("data-slot", "hint")
                  .children("Kofi Mensah: The release notes are ready.")
              )
          ),
    }),
})

export { Example }
