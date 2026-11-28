import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Field } from "@ui-sdk/effect/field"
import { OTPInput } from "@ui-sdk/effect/otp-input"
import { Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

const Message = UiSchema.TaggedEnum({
  Committed: { value: Schema.String, reason: Schema.String },
})

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Message,
  events: Log,
}).make({
  init: () => null,
  update: ($, message) =>
    Message.match(message, {
      Committed: ({ value, reason }) =>
        $.emit(log(`Checking ${value} (${reason})`)),
    }),
  view: (h) =>
    Field(h, {
      view: (field) =>
        field.root(h.div).children(
          field.label(h.label).children("Verification code"),
          OTPInput(h, {
            onEmit: (event) =>
              event._tag === "ValueCommit"
                ? Message.Committed({
                    value: event.args[0],
                    reason: event.args[1].reason,
                  })
                : undefined,
            view: (otp) =>
              otp.root(h.div).children(
                otp.group(h.div.key("group-0")).children(
                  ...[0, 1, 2, 3, 4, 5].map((index) => {
                    const slot = { index, id: String(index) }
                    return otp
                      .slot(h.div.key(slot.id), slot)
                      .children(otp.stateOf("slot", slot).char)
                  })
                ),
                otp.control(field.control(h.input))
              ),
          })
        ),
    }),
})

export { Example }
