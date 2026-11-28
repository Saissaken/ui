import { Html } from "@effect/ui/html"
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
    OTPInput(h, {
      props: { maxLength: 5 },
      view: (otp) =>
        otp.root(h.div).children(
          otp.group(h.div).children(
            ...otp.stateOf("root").slots.map((_, index) => {
              const slot = { index, id: String(index) }
              const state = otp.stateOf("slot", slot)
              return otp
                .slot(h.span.key(slot.id), slot)
                .children(state.char ?? (state.hasFakeCaret ? h.span : null))
            })
          ),
          otp.control(h.input).attr("aria-label", "Invite code")
        ),
    }),
})

export { Example }
