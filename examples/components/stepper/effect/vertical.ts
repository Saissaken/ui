import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { createStepperController, Stepper } from "@ui-sdk/effect/stepper"
import { Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

const steps = [
  { value: "account", title: "Account", description: "Your name and email" },
  {
    value: "workspace",
    title: "Workspace",
    description: "Name it and pick a region",
    completed: true,
  },
  { value: "invite", title: "Invite", description: "Bring your team" },
  {
    value: "billing",
    title: "Billing",
    description: "Not on the free plan",
    disabled: true,
  },
]

const stepper = createStepperController()

const Message = UiSchema.TaggedEnum({
  ChangedValue: { value: Schema.NullOr(Schema.String), reason: Schema.String },
})

const Example = Html.component({
  name: "Example",
  model: Schema.NullOr(Schema.String),
  message: Message,
  events: Log,
}).make({
  init: () => "account",
  update: ($, message) =>
    Message.match(message, {
      ChangedValue: ({ value, reason }) =>
        $.set(value).emit(log(`value: ${value} (${reason})`)),
    }),
  view: (h, value) =>
    h.div.attr("data-slot", "stack").children(
      h.div.attr("data-slot", "controls").children(
        h.button
          .attr("type", "button")
          .on("click", () => {
            stepper.setValue("invite")
            return undefined
          })
          .children("Skip to Invite")
      ),
      Stepper(h, {
        props: {
          orientation: "vertical",
          loop: false,
          value,
          controller: stepper,
        },
        onEmit: {
          ValueChange: ({ args: [next, details] }) =>
            Message.ChangedValue({ value: next, reason: details.reason }),
        },
        view: (setup) =>
          setup
            .root(h.div)
            .attr("aria-label", "Setup")
            .children(
              setup.list(h.ol).children(
                ...steps.map((step, index) => {
                  const part = { value: step.value }
                  return setup
                    .item(h.li.key(step.value), {
                      value: step.value,
                      completed: step.completed,
                      disabled: step.disabled,
                    })
                    .children(
                      setup
                        .trigger(h.button, part)
                        .children(
                          setup
                            .indicator(h.span, part)
                            .children(String(index + 1))
                        ),
                      setup.title(h.div, part).children(step.title),
                      setup.description(h.div, part).children(step.description),
                      index < steps.length - 1
                        ? setup.separator(h.div, part)
                        : null
                    )
                })
              ),
              ...steps
                .filter((step) => setup.present("panel", { value: step.value }))
                .map((step) =>
                  setup
                    .panel(h.div.key(step.value), { value: step.value })
                    .children(`${step.title} settings.`)
                ),
              h.div
                .attr("data-slot", "row")
                .children(
                  setup.previous(h.button).children("Back"),
                  setup
                    .next(h.button)
                    .attr("data-variant", "solid")
                    .children("Next")
                )
            ),
      })
    ),
})

export { Example }
