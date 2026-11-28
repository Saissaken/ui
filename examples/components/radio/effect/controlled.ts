import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Field } from "@ui-sdk/effect/field"
import { createRadioGroupController, RadioGroup } from "@ui-sdk/effect/radio"
import { Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

const plans = [
  { value: "starter", label: "Starter" },
  { value: "pro", label: "Pro" },
  { value: "team", label: "Team" },
]

const planGroup = createRadioGroupController()

const Message = UiSchema.TaggedEnum({
  ChangedValue: { value: Schema.NullOr(Schema.String), reason: Schema.String },
})

const Example = Html.component({
  name: "Example",
  model: Schema.NullOr(Schema.String),
  message: Message,
  events: Log,
}).make({
  init: () => "pro",
  update: ($, message) =>
    Message.match(message, {
      ChangedValue: ({ value, reason }) =>
        $.set(value).emit(
          log(
            `${plans.find((plan) => plan.value === value)?.label ?? "None"} (${reason})`
          )
        ),
    }),
  view: (h, value) =>
    h.div.attr("data-slot", "stack").children(
      h.div.attr("data-slot", "controls").children(
        h.button
          .attr("type", "button")
          .on("click", () => {
            planGroup.setValue("team")
            return undefined
          })
          .children("Choose Team")
      ),
      Field(h, {
        view: (field) =>
          field.root(h.div).children(
            field.label(h.label).children("Plan"),
            RadioGroup(h, {
              props: { value, controller: planGroup },
              onEmit: {
                ValueChange: ({ args: [next, details] }) =>
                  Message.ChangedValue({ value: next, reason: details.reason }),
              },
              view: (group) =>
                group.group(h.div).children(
                  ...plans.map((plan) => {
                    const value = plan.value
                    return h.label
                      .key(value)
                      .attr("data-slot", "label")
                      .children(
                        group
                          .root(h.button, { value })
                          .children(
                            group.present("indicator", { value })
                              ? group.indicator(h.span, { value })
                              : null
                          ),
                        group.input(h.input, { value }),
                        plan.label
                      )
                  })
                ),
            })
          ),
      })
    ),
})

export { Example }
