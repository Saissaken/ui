import { Html } from "@effect/ui/html"
import { Label } from "@ui-sdk/effect/label"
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
      view: (toggle) =>
        h.div.attr("data-slot", "row").children(
          toggle
            .root(h.button)
            .attr("id", "updates")
            .children(toggle.thumb(h.span)),
          toggle.input(h.input),
          Label(h, {
            view: (label) =>
              label
                .root(h.label)
                .attr("for", "updates")
                .children("Email me product updates"),
          })
        ),
    }),
})

export { Example }
