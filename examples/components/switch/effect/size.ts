import { Html } from "@effect/ui/html"
import { Switch } from "@ui-sdk/effect/switch"
import { Schema } from "effect"

const sizes = [
  { label: "Small", size: "sm" },
  { label: "Default", size: undefined },
]

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    h.div.attr("data-slot", "stack").children(
      ...sizes.map((size) =>
        Switch(h, {
          key: size.label,
          view: (control) =>
            h.label
              .attr("data-slot", "label")
              .children(
                size.label,
                control
                  .root(h.button)
                  .attr("data-size", size.size)
                  .children(control.thumb(h.span)),
                control.input(h.input)
              ),
        })
      )
    ),
})

export { Example }
