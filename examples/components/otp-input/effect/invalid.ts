import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Field } from "@ui-sdk/effect/field"
import { OTPInput } from "@ui-sdk/effect/otp-input"
import { Schema } from "effect"

const Message = UiSchema.TaggedEnum({
  Edited: {},
})

const Example = Html.component({
  name: "Example",
  model: Schema.Boolean,
  message: Message,
}).make({
  init: () => true,
  update: ($, message) =>
    Message.match(message, {
      Edited: () => $.set(false),
    }),
  view: (h, invalid) =>
    Field(h, {
      props: { invalid },
      view: (field) =>
        field.root(h.div).children(
          field.label(h.label).children("Verification code"),
          OTPInput(h, {
            props: { defaultValue: "482913" },
            onEmit: (event) =>
              event._tag === "ValueChange" ? Message.Edited() : undefined,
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
          }),
          field.present("error")
            ? field
                .error(h.div)
                .children("That code has expired. Request a new one.")
            : null
        ),
    }),
})

export { Example }
