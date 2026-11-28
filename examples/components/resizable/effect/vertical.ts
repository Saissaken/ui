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
      props: { orientation: "vertical" },
      view: (resizable) =>
        resizable
          .root(h.div)
          .children(
            resizable
              .panel(h.div, { defaultSize: 45, minSize: 25 })
              .children(
                h.h3("Inbox"),
                h.span.attr("data-slot", "hint").children("3 unread messages")
              ),
            resizable.handle(h.div).attr("aria-label", "Resize inbox"),
            resizable
              .panel(h.div, { defaultSize: 55, minSize: 25 })
              .children(
                h.h3("Quarterly report"),
                h.span.attr("data-slot", "hint").children("From Hollis Grant")
              )
          ),
    }),
})

export { Example }
