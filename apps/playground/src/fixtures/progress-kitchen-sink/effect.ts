import { Subscription, UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Progress } from "@ui-sdk/effect/progress"
import { Schema } from "effect"
import { mountEffect } from "../../effect/mount"
import * as classes from "./classes"
import { kitchenSink, type Env } from "./shell"
import { formats, progressSteps, valueLabels, type Variant } from "./variants"

// The props every variant passes, with named formats and value labels resolved.
const rich = (variant: Variant) => ({
  ...variant.options,
  format: variant.format && formats[variant.format],
  getValueLabel: variant.valueLabel && valueLabels[variant.valueLabel],
})

const VariantMessage = UiSchema.TaggedEnum({
  Stepped: { value: Schema.NullOr(Schema.Number) },
})

// One card's component. The step buttons are the shell's, outside the
// component, so they reach it through a listener its subscription attaches.
function variantProgress(variant: Variant, env: Env) {
  const listeners = new Set<(value: number | null) => void>()
  // Only the step buttons change the value, so they keep the latest one here.
  let latest = variant.options.value
  if (variant.steps) {
    env.controls(
      progressSteps.map(([label, step]) => [
        label,
        () => {
          latest = step(latest)
          listeners.forEach((listener) => listener(latest))
          env.log(`value ${latest}`)
        },
      ])
    )
  }
  return Html.component({
    name: "VariantProgress",
    model: Schema.NullOr(Schema.Number),
    message: VariantMessage,
  }).make({
    init: () => variant.options.value,
    update: (_$, message) =>
      VariantMessage.match(message, {
        Stepped: ({ value }) => value,
      }),
    subscriptions: () => [
      Subscription.direct<null, typeof VariantMessage.Type>(
        "steps",
        undefined,
        null,
        (_context, { emit }) => {
          const listener = (value: number | null) =>
            emit(VariantMessage.Stepped({ value }))
          listeners.add(listener)
          return () => listeners.delete(listener)
        }
      ),
    ],
    view: (h, value) =>
      Progress(h, {
        props: { ...rich(variant), value },
        view: (progress) => {
          const state = progress.stateOf("value")
          return progress
            .root(h.div)
            .class(classes.root)
            .children(
              progress
                .label(h.span)
                .class(classes.label)
                .children(variant.label),
              progress
                .value(h.span)
                .class(classes.value)
                .children(
                  variant.render
                    ? `${state.text || "…"} · ${state.status}`
                    : state.text
                ),
              progress
                .track(h.div)
                .class(classes.track)
                .children(
                  progress.indicator(h.div).class(classes.progressIndicator)
                )
            )
        },
      }),
  })
}

function mount(root: HTMLElement) {
  // The shell names the frameworks it links to, and Effect isn't one of them yet.
  kitchenSink(root, "effect" as never, (slot, variant, env) => {
    void mountEffect(variantProgress(variant, env), slot)
  })
  document.title = "Progress kitchen sink · Effect"
}

export { mount }
