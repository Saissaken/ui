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
      props: { step: 5, largeStep: 25 },
      view: (resizable) =>
        resizable
          .root(h.div)
          .children(
            resizable
              .panel(h.div, { defaultSize: 50, minSize: 20 })
              .children(
                h.h3("Original"),
                h.span.attr("data-slot", "hint").children("v1.2.0")
              ),
            resizable.handle(h.div).attr("aria-label", "Resize original"),
            resizable
              .panel(h.div, { defaultSize: 50, minSize: 20 })
              .children(
                h.h3("Changes"),
                h.span.attr("data-slot", "hint").children("v1.3.0")
              )
          ),
    }),
})

export { Example }
