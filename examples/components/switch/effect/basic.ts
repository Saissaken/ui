import { Html } from "@effect/ui/html"
import { Switch } from "@ui-sdk/effect/switch"
import { Schema } from "effect"

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    Switch(h, {
      view: (control) =>
        h.label
          .attr("data-slot", "label")
          .children(
            "Airplane mode",
            control.root(h.button).children(control.thumb(h.span)),
            control.input(h.input)
          ),
    }),
})

export { Example }
