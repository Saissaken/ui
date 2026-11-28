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
      props: { defaultLayout: [25, 35, 40] },
      view: (resizable) =>
        resizable
          .root(h.div)
          .children(
            resizable
              .panel(h.div, { minSize: 15 })
              .children(
                h.h3("Mail"),
                h.ul.children(h.li("Inbox"), h.li("Drafts"), h.li("Sent"))
              ),
            resizable.handle(h.div).attr("aria-label", "Resize folders"),
            resizable
              .panel(h.div, { minSize: 15 })
              .children(
                h.h3("Inbox"),
                h.ul.children(
                  h.li("Hollis Grant"),
                  h.li("Inès Moreau"),
                  h.li("Kofi Mensah")
                )
              ),
            resizable.handle(h.div).attr("aria-label", "Resize inbox"),
            resizable
              .panel(h.div, { minSize: 15 })
              .children(
                h.h3("Quarterly report"),
                h.span.attr("data-slot", "hint").children("From Hollis Grant")
              )
          ),
    }),
})

export { Example }
