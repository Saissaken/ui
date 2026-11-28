import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Button } from "@ui-sdk/effect/button"
import { Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

const Message = UiSchema.TaggedEnum({ Pressed: {} })

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Message,
  events: Log,
}).make({
  init: () => null,
  update: ($, message) =>
    Message.match(message, { Pressed: () => $.emit(log("Pressed")) }),
  view: (h) =>
    Button(h, {
      onEmit: () => Message.Pressed(),
      view: (button) => button.root(h.button).children("Button"),
    }),
})

export { Example }
