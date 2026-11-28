import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Field } from "@ui-sdk/effect/field"
import { OTPInput } from "@ui-sdk/effect/otp-input"
import { Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

const Message = UiSchema.TaggedEnum({
  ChangedValue: { value: Schema.String, reason: Schema.String },
})

const Example = Html.component({
  name: "Example",
  model: Schema.String,
  message: Message,
  events: Log,
}).make({
  init: () => "",
  update: ($, message) =>
    Message.match(message, {
      ChangedValue: ({ value, reason }) =>
        $.set(value).emit(log(`${value || "Empty"} (${reason})`)),
    }),
  view: (h, value) =>
    Field(h, {
      view: (field) =>
        field.root(h.div).children(
          field.label(h.label).children("One-time password"),
          OTPInput(h, {
            props: { value },
            onEmit: (event) =>
              event._tag === "ValueChange"
                ? Message.ChangedValue({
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
