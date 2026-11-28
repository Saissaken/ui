import { Html } from "@effect/ui/html"
import { Field } from "@ui-sdk/effect/field"
import { OTPInput } from "@ui-sdk/effect/otp-input"
import { Schema } from "effect"

const dash = <M>(h: Html.H<M>) =>
  h.svg
    .attrs({
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      "stroke-width": "2",
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
      "aria-hidden": "true",
    })
    .children(h.path.attr("d", "M5 12h14"))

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
          field.label(h.label).children("Recovery code"),
          OTPInput(h, {
            props: { maxLength: 8, pattern: "alphanumeric" },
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
                otp.separator(h.div.key("separator-1")).children(dash(h)),
                otp.group(h.div.key("group-1")).children(
                  ...[4, 5, 6, 7].map((index) => {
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
