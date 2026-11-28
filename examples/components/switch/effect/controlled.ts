import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { createSwitchController, Switch } from "@ui-sdk/effect/switch"
import { Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

const wifi = createSwitchController()

const Message = UiSchema.TaggedEnum({
  ChangedChecked: { checked: Schema.Boolean, reason: Schema.String },
})

const Example = Html.component({
  name: "Example",
  model: Schema.Boolean,
  message: Message,
  events: Log,
}).make({
  init: () => true,
  update: ($, message) =>
    Message.match(message, {
      ChangedChecked: ({ checked, reason }) =>
        $.set(checked).emit(log(`${checked ? "On" : "Off"} (${reason})`)),
    }),
  view: (h, checked) =>
    h.div.attr("data-slot", "stack").children(
      h.div.attr("data-slot", "controls").children(
        h.button
          .attr("type", "button")
          .on("click", () => {
            wifi.toggle()
            return undefined
          })
          .children("Toggle")
      ),
      Switch(h, {
        props: { checked, controller: wifi },
        onEmit: {
          CheckedChange: ({ args: [next, details] }) =>
            Message.ChangedChecked({ checked: next, reason: details.reason }),
        },
        view: (control) =>
          h.label
            .attr("data-slot", "label")
            .children(
              "Wi-Fi",
              control.root(h.button).children(control.thumb(h.span)),
              control.input(h.input)
            ),
      })
    ),
})

export { Example }
