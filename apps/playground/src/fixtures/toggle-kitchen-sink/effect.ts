import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Button } from "@ui-sdk/effect/button"
import { Separator } from "@ui-sdk/effect/separator"
import {
  createToggleController,
  createToggleGroupController,
  Toggle,
  ToggleGroup,
} from "@ui-sdk/effect/toggle"
import { Schema } from "effect"
import { mountEffect } from "../../effect/mount"
import * as classes from "./classes"
import { kitchenSink, type Env } from "./shell"
import { items, pendingAction, type Variant } from "./variants"

type Details = { cancel: () => void; reason: string; source: string }

// Each card mounts its own root, so the variant and its log are closed over.
// A controller's buttons are added as the card mounts, as the other
// frameworks add them once their part has.
function variantToggle(variant: Variant, env: Env) {
  const controller = variant.controller ? createToggleController() : undefined
  if (controller) {
    env.controls([
      ["toggle()", () => controller.toggle()],
      ["setPressed(true)", () => controller.setPressed(true)],
      ["isPressed()", () => controller.isPressed()],
      ["focus()", () => controller.focus()],
    ])
  }

  // Runs before the change: cancels it when the variant does, and logs.
  function onPressedChange(next: boolean, details: Details) {
    if (variant.cancel) {
      details.cancel()
      return
    }
    env.log(`pressedChange ${next} (${details.reason}, ${details.source})`)
  }

  const Message = UiSchema.TaggedEnum({ Pressed: { pressed: Schema.Boolean } })
  return Html.component({
    name: "VariantToggle",
    model: Schema.Boolean,
    message: Message,
  }).make({
    init: () => false,
    update: (_$, message) =>
      Message.match(message, { Pressed: ({ pressed }) => pressed }),
    view: (h, pressed) =>
      Toggle(h, {
        props: {
          ...variant.options,
          ...(variant.controlled && { pressed }),
          controller,
          onPressedChange,
        },
        onEmit: (event) =>
          event._tag === "PressedChange" && variant.controlled
            ? Message.Pressed({ pressed: event.args[0] })
            : undefined,
        view: (toggle) =>
          toggle
            .root(variant.render === "span" ? h.span : h.button)
            .class(classes.toggle)
            .children("Bookmark"),
      }),
  })
}

function variantGroup(variant: Variant, env: Env) {
  const controller = variant.controller
    ? createToggleGroupController()
    : undefined
  if (controller) {
    env.controls([
      [
        "setValue([bold, italic])",
        () => controller.setValue(["bold", "italic"]),
      ],
      ["toggle(underline)", () => controller.toggle("underline")],
      ["getValue()", () => controller.getValue()],
      ["focus()", () => controller.focus()],
    ])
  }

  // Runs before the change: cancels it when the variant does, and logs.
  function onValueChange(next: string[], details: Details) {
    if (variant.cancel) {
      details.cancel()
      return
    }
    env.log(`valueChange [${next}] (${details.reason}, ${details.source})`)
  }

  const Message = UiSchema.TaggedEnum({
    Changed: { value: Schema.Array(Schema.String) },
  })
  return Html.component({
    name: "VariantGroup",
    model: Schema.Array(Schema.String),
    message: Message,
  }).make({
    init: () => [],
    update: (_$, message) =>
      Message.match(message, { Changed: ({ value }) => value }),
    view: (h, value) =>
      ToggleGroup(h, {
        props: {
          ...variant.options,
          ...(variant.controlled && { value: [...value] }),
          controller,
          onValueChange,
        },
        onEmit: (event) =>
          event._tag === "ValueChange" && variant.controlled
            ? Message.Changed({ value: event.args[0] })
            : undefined,
        view: (group) =>
          group
            .group(h.div)
            .class(classes.group)
            .attr("aria-label", variant.title)
            .children(
              ...items[variant.items ?? "alignment"].map((item) =>
                Toggle(h, {
                  key: item.value,
                  props: {
                    group: () => group.api,
                    value: item.value,
                    disabled: "disabled" in item && item.disabled,
                  },
                  view: (toggle) =>
                    toggle
                      .root(variant.render === "span" ? h.span : h.button)
                      .class(classes.toggle)
                      .children(item.label),
                })
              )
            ),
      }),
  })
}

function variantButton(variant: Variant, env: Env) {
  // A returned Promise makes the button pending until it settles.
  const action = () => {
    env.log("click")
    if (variant.action !== "resolve" && variant.action !== "reject") {
      return
    }
    return pendingAction(variant).then(
      () => env.log("done"),
      (error: Error) => {
        env.log(`failed: ${error.message}`)
        throw error
      }
    )
  }
  const label =
    variant.form === "reset"
      ? "Reset"
      : variant.render === "link"
        ? "Docs"
        : "Save"

  return Html.component({
    name: "VariantButton",
    model: Schema.Null,
    message: Schema.Never,
  }).make({
    init: () => null,
    update: ($) => $.model,
    view: (h) => {
      const button = Button(h, {
        props: {
          ...variant.options,
          type: variant.form,
          ...(variant.action && { action }),
        },
        view: (part) =>
          (variant.render === "link"
            ? part.root(h.a).attr("href", "#kitchen-sink-link")
            : part.root(variant.render === "span" ? h.span : h.button)
          )
            .class(classes.button)
            .children(label),
      })
      if (!variant.form) {
        return button
      }
      return h.form
        .class("flex items-center gap-2")
        .on("submit", () => {
          env.log("submit")
          return undefined
        })
        .on("reset", () => {
          env.log("reset")
          return undefined
        })
        .children(
          h.input
            .class(
              "h-8 w-28 rounded-md border border-neutral-200 px-2 text-[13px]"
            )
            .attrs({ "aria-label": "Name", value: "Ada" }),
          button
        )
    },
  })
}

function variantSeparator(variant: Variant) {
  return Html.component({
    name: "VariantSeparator",
    model: Schema.Null,
    message: Schema.Never,
  }).make({
    init: () => null,
    update: ($) => $.model,
    view: (h) =>
      h.div
        .class(
          variant.options?.orientation === "vertical"
            ? classes.row
            : classes.column
        )
        .children(
          h.span("Blog"),
          Separator(h, {
            props: { ...variant.options },
            view: (separator) =>
              separator
                .root(variant.render === "hr" ? h.hr : h.div)
                .class(classes.separator),
          }),
          h.span("Docs")
        ),
  })
}

function variantPart(variant: Variant, env: Env) {
  switch (variant.section) {
    case "Toggle":
      return variantToggle(variant, env)
    case "Toggle Group":
      return variantGroup(variant, env)
    case "Button":
      return variantButton(variant, env)
    default:
      return variantSeparator(variant)
  }
}

function mount(root: HTMLElement) {
  // The shell lists the frameworks it links to, and Effect isn't one of them.
  kitchenSink(root, "effect" as never, (slot, variant, env) => {
    void mountEffect(variantPart(variant, env), slot)
  })
  document.title = document.title.replace("undefined", "Effect")
}

export { mount }
