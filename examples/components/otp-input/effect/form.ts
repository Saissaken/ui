import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Field } from "@ui-sdk/effect/field"
import { OTPInput } from "@ui-sdk/effect/otp-input"
import { Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

const Entries = Schema.Array(Schema.Tuple([Schema.String, Schema.String]))

const Message = UiSchema.TaggedEnum({
  Submitted: { entries: Entries },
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
      Submitted: ({ entries }) =>
        $.emit(
          log(
            `Submitted ${entries.map(([name, value]) => `${name}=${value}`).join(", ")}`
          )
        ),
    }),
  view: (h) =>
    h.div.attr("data-slot", "stack").children(
      h.form
        .attr("id", "verify-sign-in")
        .on("submit", ({ entries }) => Message.Submitted({ entries }))
        .children(
          Field(h, {
            key: "code",
            view: (field) =>
              field.root(h.div).children(
                field.label(h.label).children("Verification code"),
                OTPInput(h, {
                  props: { name: "code", required: true },
                  view: (otp) =>
                    otp.root(h.div).children(
                      otp.group(h.div).children(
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
                field
                  .description(h.p)
                  .children(
                    "Enter the six-digit code we sent to hollis@example.com."
                  ),
                field.present("error")
                  ? field.error(h.div).children(field.stateOf("error").message)
                  : null
              ),
          })
        ),
      Field(h, {
        key: "recovery",
        view: (field) =>
          field.root(h.div).children(
            field.label(h.label).children("Recovery code (optional)"),
            OTPInput(h, {
              props: {
                name: "recovery",
                form: "verify-sign-in",
                maxLength: 8,
                pattern: "alphanumeric",
              },
              view: (otp) =>
                otp.root(h.div).children(
                  otp.group(h.div).children(
                    ...[0, 1, 2, 3, 4, 5, 6, 7].map((index) => {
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
              ? field.error(h.div).children(field.stateOf("error").message)
              : null
          ),
      }),
      h.div.attr("data-slot", "row").children(
        h.button
          .attrs({ type: "reset", form: "verify-sign-in" })
          .children("Reset"),
        h.button
          .attrs({
            type: "submit",
            form: "verify-sign-in",
            "data-variant": "solid",
          })
          .children("Verify")
      )
    ),
})

export { Example }
