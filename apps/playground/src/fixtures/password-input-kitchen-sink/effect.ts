import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Field } from "@ui-sdk/effect/field"
import {
  createPasswordInputController,
  PasswordInput,
} from "@ui-sdk/effect/password-input"
import { Schema } from "effect"
import { mountEffect } from "../../effect/mount"
import * as classes from "./classes"
import { kitchenSink, type Env } from "./shell"
import type { Variant } from "./variants"

type H = Html.H<typeof FixtureMessage.Type>

const FixtureMessage = UiSchema.TaggedEnum({
  ChangedVisible: { visible: Schema.Boolean },
})

function eye(h: H) {
  return h.svg
    .class("size-4")
    .attrs({
      "aria-hidden": "true",
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      "stroke-width": "2",
    })
    .children(
      h.path.attr("d", "M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"),
      h.circle.attrs({ cx: "12", cy: "12", r: "3" })
    )
}

// One component per card, made with the card's variant and log.
function fixture(variant: Variant, env: Env) {
  const { fieldDisabled, ...options } = (variant.options ?? {}) as Record<
    string,
    unknown
  >
  const controller = variant.controller
    ? createPasswordInputController()
    : undefined
  if (controller) {
    env.controls([
      ["toggleVisible()", () => controller.toggleVisible()],
      ["setVisible(true)", () => controller.setVisible(true)],
      ["isVisible()", () => controller.isVisible()],
      ['setValue("hunter22")', () => controller.setValue("hunter22")],
      ["getValue()", () => controller.getValue()],
      ["clear()", () => controller.clear()],
      ["focus()", () => controller.focus()],
    ])
  }

  const input = (h: H, visible: boolean) =>
    PasswordInput(h, {
      props: {
        ...options,
        ...(variant.controlled && { visible }),
        controller,
        onValueChange: (value, details) =>
          env.log(`valueChange "${value}" (${details.reason})`),
        onVisibleChange: (next, details) => {
          if (variant.cancel) {
            return details.cancel()
          }
          env.log(
            `visibleChange ${next} (${details.reason}, ${details.source})`
          )
        },
      },
      onEmit: (event) =>
        event._tag === "VisibleChange" && variant.controlled
          ? FixtureMessage.ChangedVisible({ visible: event.args[0] })
          : undefined,
      view: (password) =>
        password
          .root(h.div)
          .class(classes.root)
          .children(
            password
              .control(h.input)
              .class(classes.input)
              .attr("aria-label", variant.field ? undefined : "Password"),
            variant.render === "span"
              ? password
                  .toggle(h.span)
                  .class(classes.toggle)
                  .attr("aria-label", "Show password")
                  .children(eye(h))
              : password
                  .toggle(h.button)
                  .class(classes.toggle)
                  .attr("aria-label", "Show password")
                  .children(eye(h))
          ),
    })

  return Html.component({
    name: "VariantPasswordInput",
    model: Schema.Boolean,
    message: FixtureMessage,
  }).make({
    init: () => false,
    update: (_$, message) =>
      FixtureMessage.match(message, {
        ChangedVisible: ({ visible }) => visible,
      }),
    view: (h, visible) => {
      if (variant.field) {
        return Field(h, {
          props: { disabled: !!fieldDisabled },
          view: (field) =>
            field
              .root(h.div)
              .class("flex flex-col gap-1.5")
              .children(
                field.label(h.label).class(classes.label).children("Password"),
                input(h, visible),
                field
                  .description(h.p)
                  .class(classes.description)
                  .children("At least 8 characters.")
              ),
        })
      }
      if (variant.id === "caps-lock") {
        return h.div
          .class("group flex flex-col gap-1")
          .children(
            input(h, visible),
            h.p.class(classes.capsLock).children("Caps Lock is on")
          )
      }
      if (!variant.form) {
        return input(h, visible)
      }
      return h.form
        .class("flex flex-col items-start gap-2")
        .on("submit", ({ fields }) => {
          env.log(`submit password=${JSON.stringify(fields.password ?? null)}`)
          return undefined
        })
        .on("reset", () => {
          env.log("reset")
          return undefined
        })
        .children(
          input(h, visible),
          h.div
            .class("flex gap-2")
            .children(
              h.button.class(classes.button).children("Submit"),
              h.button
                .attr("type", "reset")
                .class(classes.control)
                .children("Reset")
            )
        )
    },
  })
}

function mount(root: HTMLElement) {
  // The shell names React, Vue and web components only, so its framework
  // links leave Effect out, and the title is set after it.
  kitchenSink(root, "effect" as never, (slot, variant, env) => {
    void mountEffect(fixture(variant, env), slot)
  })
  document.title = "Kitchen sink · Effect"
}

export { fixture, mount }
