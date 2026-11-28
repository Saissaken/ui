import { Html } from "@effect/ui/html"
import { Switch } from "@ui-sdk/effect/switch"
import { Schema } from "effect"

const settings = [
  { label: "Product updates", defaultChecked: false, disabled: false },
  { label: "Security alerts", defaultChecked: true, disabled: true },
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
      ...settings.map((setting) =>
        Switch(h, {
          key: setting.label,
          props: {
            defaultChecked: setting.defaultChecked,
            disabled: setting.disabled,
          },
          view: (control) =>
            h.label
              .attr("data-slot", "label")
              .children(
                setting.label,
                control.root(h.button).children(control.thumb(h.span)),
                control.input(h.input)
              ),
        })
      )
    ),
})

export { Example }
