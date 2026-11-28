import { Html } from "@effect/ui/html"
import { Separator } from "@ui-sdk/effect/separator"
import { Schema } from "effect"

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    h.div
      .attr("data-slot", "stack")
      .children(
        h.div
          .attr("data-slot", "stack")
          .children(
            h.h3("Hollis Grant"),
            h.p.attr("data-slot", "hint").children("hollis@example.com")
          ),
        Separator(h, { view: (separator) => separator.root(h.div) }),
        h.p(
          "Designs the billing and onboarding flows, and reviews every new pricing page."
        )
      ),
})

export { Example }
