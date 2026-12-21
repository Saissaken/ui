import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { createStepperController, Stepper } from "@ui-sdk/effect/stepper"
import { Schema } from "effect"
import { stepperFixture as f, stepperOptions } from "tests/fixtures/stepper.ts"
import { mountEffect } from "../../effect/mount"

const FixtureMessage = UiSchema.TaggedEnum({
  Changed: { value: Schema.NullOr(Schema.String), reason: Schema.String },
})

// Everything read from the URL, and the controller, belong to one render.
function fixture() {
  const controller = createStepperController()
  const { options, completed, disabled } = stepperOptions()

  return Html.component({
    name: "Fixture",
    model: Schema.Array(Schema.String),
    message: FixtureMessage,
  }).make({
    init: () => [],
    update: ($, message) =>
      FixtureMessage.match(message, {
        Changed: ({ value, reason }) => [...$.model, `${value}:${reason}`],
      }),
    view: (h, changes) =>
      h.div.class("fixture").children(
        h.button("Before"),
        Stepper(h, {
          props: { ...options, controller },
          onEmit: {
            ValueChange: ({ args: [value, details] }) =>
              FixtureMessage.Changed({ value, reason: details.reason }),
          },
          view: (stepper) =>
            stepper
              .root(h.div)
              .class("stepper")
              .attr("aria-label", f.label)
              .children(
                stepper.list(h.ol).children(
                  ...f.steps.map((step, index) => {
                    const value = { value: step.value }
                    return stepper
                      .item(h.li.key(step.value), {
                        value: step.value,
                        completed: completed.includes(step.value),
                        disabled: disabled.includes(step.value),
                      })
                      .children(
                        stepper
                          .trigger(h.button, value)
                          .children(
                            stepper
                              .indicator(h.span, value)
                              .children(String(index + 1))
                          ),
                        stepper.title(h.div, value).children(step.title),
                        stepper
                          .description(h.div, value)
                          .children(step.description),
                        index < f.steps.length - 1
                          ? stepper.separator(h.div, value)
                          : null
                      )
                  })
                ),
                ...f.steps
                  .filter((step) =>
                    stepper.present("panel", { value: step.value })
                  )
                  .map((step) =>
                    stepper
                      .panel(h.div.key(step.value), { value: step.value })
                      .children(`${step.title} form`)
                  ),
                stepper.previous(h.button).children("Back"),
                stepper.next(h.button).children("Next")
              ),
        }),
        h.button("After"),
        h.button
          .on("click", () => {
            controller.setValue("review")
            return undefined
          })
          .children("Go to Review"),
        h.output.attr("data-testid", "changes").children(changes.join(" "))
      ),
  })
}

function mount(root: HTMLElement) {
  return mountEffect(fixture(), root)
}

export { fixture, mount }
