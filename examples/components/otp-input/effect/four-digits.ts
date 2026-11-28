import { Html } from "@effect/ui/html"
import { Field } from "@ui-sdk/effect/field"
import { OTPInput } from "@ui-sdk/effect/otp-input"
import { Schema } from "effect"

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    Field(h, {
      view: (field) =>
        field.root(h.div).children(
          field.label(h.label).children("PIN"),
          OTPInput(h, {
            props: { maxLength: 4, textAlign: "center" },
            view: (otp) =>
              otp.root(h.div).children(
                otp.group(h.div.key("group-0")).children(
                  ...[0, 1, 2, 3].map((index) => {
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
