import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { numberInput } from "@ui-sdk/core/number-input"
import { Field } from "@ui-sdk/effect/field"
import {
  createNumberInputController,
  NumberInput,
} from "@ui-sdk/effect/number-input"
import { contents, createConnected } from "@ui-sdk/effect/primitive"
import { Schema } from "effect"
import { mountEffect } from "../../effect/mount"
import { classes as c } from "./classes"
import { renderShell, type Log } from "./shell"
import { describe, formats, type Variant } from "./variants"

// A scrub area before the number input, which finds it through its controller.
const ConnectedNumberInput = createConnected(numberInput, {
  "scrub-area": {},
  "scrub-area-cursor": {},
})

const FixtureMessage = UiSchema.TaggedEnum({
  Set: { value: Schema.NullOr(Schema.Number) },
})

// One variant's card: its number input in a form, logging each change and commit.
function fixture(variant: Variant, log: Log) {
  const options = (variant.options ?? {}) as Record<string, any>
  const { defaultValue, ...rest } = options
  const controller = createNumberInputController()
  const field = variant.place === "field"
  const scrub = variant.scrub
  const vertical = scrub?.orientation === "vertical"
  const scrubProps = {
    orientation: scrub?.orientation,
    pixelsPerStep: scrub?.pixelsPerStep,
  }
  return Html.component({
    name: "Fixture",
    model: Schema.NullOr(Schema.Number),
    message: FixtureMessage,
  }).make({
    init: () => (defaultValue as number | undefined) ?? null,
    update: (_$, message) =>
      FixtureMessage.match(message, {
        Set: ({ value }) => value,
      }),
    view: (h, value) => {
      const outsideScrub = scrub?.outside
        ? ConnectedNumberInput(h, {
            props: { controller },
            view: (remote) => {
              const cursor = remote.stateOf("scrub-area-cursor")
              return remote
                .scrubArea(h.span, scrubProps)
                .class(c.scrub)
                .children(
                  vertical ? "↕ Drag" : "↔ Drag",
                  cursor?.scrubbing
                    ? remote
                        .scrubAreaCursor(h.span)
                        .class(c.cursor)
                        .children(vertical ? "↕" : "↔")
                    : null
                )
            },
          })
        : null
      const control = NumberInput(h, {
        props: {
          ...rest,
          ...(variant.controlled ? { value } : { defaultValue }),
          // The field finds the control itself, so the name goes here, on
          // the number input's own hidden input.
          ...(field && { name: "quantity" }),
          format: variant.format && formats[variant.format],
          form: variant.place === "outside" ? variant.id : undefined,
          controller:
            variant.controller || scrub?.outside ? controller : undefined,
          onValueChange: (next: number | null, details: { reason: string }) =>
            log.change(`${describe(next)} (${details.reason})`),
          onValueCommit: (next: number | null, details: { reason: string }) =>
            log.commit(`${describe(next)} (${details.reason})`),
        },
        onEmit: (event) =>
          event._tag === "ValueChange"
            ? FixtureMessage.Set({ value: event.args[0] })
            : undefined,
        view: (input) =>
          input
            .root(h.div)
            .class(c.root)
            .children(
              scrub && !scrub.outside
                ? input
                    .scrubArea(h.span, scrubProps)
                    .class(c.scrub)
                    .children(
                      vertical ? "↕ Drag" : "↔ Drag",
                      input.present("scrub-area-cursor")
                        ? input
                            .scrubAreaCursor(h.span)
                            .class(c.cursor)
                            .children(vertical ? "↕" : "↔")
                        : null
                    )
                : null,
              input
                .group(h.div)
                .class(c.group)
                .children(
                  input
                    .decrement(h.button)
                    .class(c.step)
                    .attr("aria-label", "Decrease")
                    .children("−"),
                  input
                    .control(h.input)
                    .class(c.input)
                    .attr("aria-label", field ? undefined : "Amount"),
                  input
                    .increment(h.button)
                    .class(c.step)
                    .attr("aria-label", "Increase")
                    .children("+")
                ),
              input.hiddenInput(h.input)
            ),
      })
      const button = (label: string, onClick: () => unknown) =>
        h.button
          .attr("type", "button")
          .class(c.button)
          .on("click", () => {
            onClick()
            return undefined
          })
          .children(label)
      const presets = variant.presets
        ? h.div.class(c.row).children(
            ...variant.presets.map((preset) =>
              h.button
                .key(describe(preset))
                .attr("type", "button")
                .class(c.button)
                .on("click", () => {
                  if (variant.controller) {
                    controller.setValue(preset)
                    return undefined
                  }
                  return FixtureMessage.Set({ value: preset })
                })
                .children(`Set ${describe(preset)}`)
            ),
            ...(variant.controller
              ? [
                  button("Decrement", () => controller.decrement()),
                  button("Increment large", () =>
                    controller.increment({ large: true })
                  ),
                  button("Focus", () => controller.focus()),
                ]
              : [])
          )
        : null
      const controlBlock = contents(h).children(
        outsideScrub,
        control,
        variant.controlled
          ? h.span.class(c.description).children(`value: ${describe(value)}`)
          : null,
        presets
      )
      const error = { value: "error" }
      const inner = field
        ? Field(h, {
            view: (f) =>
              f
                .root(h.div)
                .class(c.form)
                .children(
                  f.label(h.label).class(c.label).children("Quantity"),
                  controlBlock,
                  f
                    .description(h.p)
                    .class(c.description)
                    .children("How many to order."),
                  f.present("error", error)
                    ? f
                        .error(h.div, error)
                        .class(c.error)
                        .children(f.stateOf("error", error).message)
                    : null
                ),
          })
        : controlBlock
      const body =
        variant.place === "fieldset"
          ? h.fieldset.attr("disabled", "").children(inner)
          : variant.place === "rtl"
            ? h.div.attr("dir", "rtl").children(inner)
            : variant.place === "transformed"
              ? h.div.class(c.transformed).children(inner)
              : inner
      const buttons = h.div
        .class(c.row)
        .children(
          h.button.class(c.button).children("Save"),
          h.button.attr("type", "reset").class(c.button).children("Reset")
        )
      if (variant.place === "outside") {
        return contents(h).children(
          h.form.attr("id", variant.id).class(c.form).children(buttons),
          body
        )
      }
      return h.form.attr("id", variant.id).class(c.form).children(body, buttons)
    },
  })
}

function mount(root: HTMLElement) {
  renderShell(root, "effect" as never, (slot, variant, log) => {
    void mountEffect(fixture(variant, log), slot)
  })
  // The shell names the frameworks it knows, and Effect isn't one of them yet.
  document.title = "Number input kitchen sink · Effect"
}

export { fixture, mount }
