import { Mount, Subscription, UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { createOTPInputController, OTPInput } from "@ui-sdk/effect/otp-input"
import { Effect, Schema } from "effect"
import { mountEffect } from "../../effect/mount"
import * as classes from "./classes"
import { kitchenSink, type Env } from "./shell"
import {
  groupStarts,
  maxLengthOf,
  patterns,
  presets,
  type Variant,
} from "./variants"

// Logs why a field in the form is invalid. `invalid` doesn't bubble and Effect
// UI has no handler for it, so the form listens for it while it's mounted.
const LogInvalid = Mount.make(
  "LogInvalid",
  { args: Schema.Struct({ log: Schema.Any }) },
  (form: HTMLFormElement, { log }) =>
    Effect.acquireRelease(
      Effect.sync(() => {
        const listener = (event: Event) =>
          (log as Env["log"])(
            `invalid: ${(event.target as HTMLInputElement).validationMessage}`
          )
        form.addEventListener("invalid", listener, true)
        return listener
      }),
      (listener) =>
        Effect.sync(() => form.removeEventListener("invalid", listener, true))
    ).pipe(Effect.andThen(Effect.never))
)

const VariantMessage = UiSchema.TaggedEnum({
  SetValue: { value: Schema.String },
  SetInvalid: { invalid: Schema.Boolean },
  Changed: { next: Schema.String },
  Logged: {},
})
type VariantMessage = typeof VariantMessage.Type

function variantOTPInput(variant: Variant, env: Env) {
  const { defaultValue, ...options } = variant.options ?? {}
  const controller = variant.controller ? createOTPInputController() : undefined
  if (controller) {
    env.controls([
      ["setValue(123456)", () => controller.setValue("123456")],
      ["clear()", () => controller.clear()],
      ["focus()", () => controller.focus()],
      ["getValue()", () => controller.getValue()],
    ])
  }
  // The card's preset buttons sit outside the component, so they reach it
  // through a listener the component's subscription puts here.
  let send: ((message: VariantMessage) => void) | undefined
  if (!controller && variant.controlled) {
    env.controls(
      presets[variant.controlled].map(([label, next]) => [
        label,
        () => void send?.(VariantMessage.SetValue({ value: next })),
      ])
    )
  }
  const starts = groupStarts(variant)
  return Html.component({
    name: "VariantOTPInput",
    model: Schema.Struct({ value: Schema.String, invalid: Schema.Boolean }),
    message: VariantMessage,
  }).make({
    init: () => ({ value: defaultValue ?? "", invalid: !!variant.invalid }),
    update: ($, message) =>
      VariantMessage.match(message, {
        SetValue: ({ value }) => $.evolve({ value }),
        SetInvalid: ({ invalid }) => $.evolve({ invalid }),
        Changed: ({ next }) =>
          $.evolve({
            ...(variant.controlled && {
              value:
                variant.controlled === "uppercase" ? next.toUpperCase() : next,
            }),
            ...(variant.verify && { invalid: false }),
          }),
        Logged: () => $.model,
      }),
    subscriptions: () => [
      Subscription.direct<null, VariantMessage>(
        "presets",
        undefined,
        null,
        (_context, { emit }) => {
          send = emit
          return () => {
            send = undefined
          }
        }
      ),
    ],
    view: (h, model) => {
      const otp = OTPInput(h, {
        props: {
          ...options,
          ...(variant.controlled ? { value: model.value } : { defaultValue }),
          maxLength: maxLengthOf(variant),
          ...(variant.pattern && { pattern: patterns[variant.pattern] }),
          controller,
          debug: variant.debug,
          onValueChange: (next, details) => {
            if (variant.cancel && next.includes(variant.cancel)) {
              return details.cancel()
            }
            env.log(`valueChange "${next}" (${details.reason})`)
          },
          onValueCommit: (next) => env.log(`complete "${next}"`),
        },
        onEmit: (event) => {
          if (event._tag === "ValueChange") {
            return VariantMessage.Changed({ next: event.args[0] })
          }
          if (event._tag === "ValueCommit" && variant.verify) {
            return VariantMessage.SetInvalid({
              invalid: event.args[0] !== variant.verify,
            })
          }
          return undefined
        },
        view: (parts) =>
          parts
            .root(h.div)
            .class(classes.root)
            .children(
              ...variant.groups.flatMap((size, group) => [
                group > 0
                  ? parts
                      .separator(h.div.key(`separator-${group}`))
                      .class(classes.separator)
                      .children("-")
                  : null,
                parts
                  .group(h.div.key(`group-${group}`))
                  .class(classes.group)
                  .children(
                    ...Array.from({ length: size }, (_, offset) => {
                      // Slots are told apart by their index.
                      const index = starts[group] + offset
                      const slot = { index, id: String(index) }
                      const { char } = parts.stateOf("slot", slot)
                      return parts
                        .slot(h.div.key(slot.id), slot)
                        .class(classes.slot)
                        .children(variant.masked ? (char ? "•" : "") : char)
                    })
                  ),
              ]),
              parts.control(h.input).attrs({
                "aria-label": "Verification code",
                "aria-invalid": model.invalid ? "true" : undefined,
              })
            ),
      })
      if (variant.place === "fieldset") {
        return h.fieldset.attr("disabled", "").children(otp)
      }
      if (!variant.form) {
        return otp
      }
      return h.form
        .class(classes.form)
        .onMount(LogInvalid({ log: env.log }))
        .on("submit", ({ entries }) => {
          env.log(
            `submit ${new URLSearchParams(entries as [string, string][]).toString() || "(nothing)"}`
          )
          return VariantMessage.Logged()
        })
        .on("reset", () => {
          env.log("reset")
          return undefined
        })
        .children(
          otp,
          h.div
            .class(classes.row)
            .children(
              h.button.class(classes.button).children("Submit"),
              h.button
                .attr("type", "reset")
                .class(classes.button)
                .children("Reset")
            )
        )
    },
  })
}

function mount(root: HTMLElement) {
  // The shell lists the frameworks it links to, and Effect isn't one of them.
  kitchenSink(root, "effect" as never, (slot, variant, env) => {
    void mountEffect(variantOTPInput(variant, env), slot)
  })
  document.title = "OTP Input kitchen sink · Effect"
}

export { mount }
