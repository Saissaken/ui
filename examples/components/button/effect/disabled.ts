import { Html } from "@effect/ui/html"
import { Button } from "@ui-sdk/effect/button"
import { Schema } from "effect"

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    Button(h, {
      props: { disabled: true },
      view: (button) => button.root(h.button).children("Disabled"),
    }),
})

export { Example }
