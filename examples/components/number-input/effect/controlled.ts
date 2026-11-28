import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Field } from "@ui-sdk/effect/field"
import { NumberInput } from "@ui-sdk/effect/number-input"
import { Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

const icon = <M>(h: Html.H<M>) =>
  h.svg.attrs({
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    "stroke-width": "2",
    "stroke-linecap": "round",
    "stroke-linejoin": "round",
    "aria-hidden": "true",
  })

const MinusIcon = <M>(h: Html.H<M>) =>
  icon(h).children(h.path.attr("d", "M5 12h14"))

const PlusIcon = <M>(h: Html.H<M>) =>
  icon(h).children(h.path.attr("d", "M5 12h14"), h.path.attr("d", "M12 5v14"))

const Message = UiSchema.TaggedEnum({
  Set: { value: Schema.NullOr(Schema.Number) },
  Changed: { value: Schema.NullOr(Schema.Number), reason: Schema.String },
  Committed: { value: Schema.NullOr(Schema.Number), reason: Schema.String },
})

const Example = Html.component({
  name: "Example",
  model: Schema.NullOr(Schema.Number),
  message: Message,
  events: Log,
}).make({
  init: () => 4,
  update: ($, message) =>
    Message.match(message, {
      Set: ({ value }) => $.set(value),
      Changed: ({ value, reason }) =>
        $.set(value).emit(log(`Value ${value ?? "empty"} (${reason})`)),
      Committed: ({ value, reason }) =>
        $.emit(log(`Committed ${value ?? "empty"} (${reason})`)),
    }),
  view: (h, value) =>
    h.div.attr("data-slot", "stack").children(
      h.div.attr("data-slot", "controls").children(
        h.button
          .attr("type", "button")
          .on("click", () => Message.Set({ value: 4 }))
          .children("Reset to 4"),
        h.button
          .attr("type", "button")
          .on("click", () => Message.Set({ value: null }))
          .children("Clear")
      ),
      Field(h, {
        view: (field) =>
          field.root(h.div).children(
            field.label(h.label).children("Servings"),
            NumberInput(h, {
              props: { value, min: 1, max: 12 },
              onEmit: (event) => {
                switch (event._tag) {
                  case "ValueChange":
                    return Message.Changed({
                      value: event.args[0],
                      reason: event.args[1].reason,
                    })
                  case "ValueCommit":
                    return Message.Committed({
                      value: event.args[0],
                      reason: event.args[1].reason,
                    })
                  default:
                    return undefined
                }
              },
              view: (input) =>
                input
                  .root(h.div)
                  .children(
                    input
                      .group(h.div)
                      .children(
                        input
                          .decrement(h.button)
                          .attr("aria-label", "Decrease")
                          .children(MinusIcon(h)),
                        input.control(h.input),
                        input
                          .increment(h.button)
                          .attr("aria-label", "Increase")
                          .children(PlusIcon(h))
                      ),
                    input.hiddenInput(h.input)
                  ),
            })
          ),
      })
    ),
})

export { Example }
