import { Html } from "@effect/ui/html"
import { OTPInput } from "@ui-sdk/effect/otp-input"
import { Schema } from "effect"

const groups = [
  [0, 1],
  [2, 3],
  [4, 5],
]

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
    OTPInput(h, {
      props: { maxLength: 6 },
      view: (otp) =>
        otp.root(h.div).children(
          ...groups.flatMap((indexes, group) => [
            group > 0
              ? otp.separator(h.div.key(`separator-${group}`)).children(dash(h))
              : null,
            otp.group(h.div.key(`group-${group}`)).children(
              ...indexes.map((index) => {
                const slot = { index, id: String(index) }
                return otp
                  .slot(h.div.key(slot.id), slot)
                  .children(otp.stateOf("slot", slot).char)
              })
            ),
          ]),
          otp.control(h.input).attr("aria-label", "Verification code")
        ),
    }),
})

export { Example }
