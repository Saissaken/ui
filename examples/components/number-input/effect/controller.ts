import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Field } from "@ui-sdk/effect/field"
import {
  createNumberInputController,
  NumberInput,
} from "@ui-sdk/effect/number-input"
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

const zoom = createNumberInputController()

const Message = UiSchema.TaggedEnum({
  Logged: { message: Schema.String },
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
      Logged: ({ message }) => $.emit(log(message)),
    }),
  view: (h) =>
    h.div.attr("data-slot", "stack").children(
      h.div.attr("data-slot", "controls").children(
        h.button
          .attr("type", "button")
          .on("click", () => {
            zoom.decrement({ large: true })
            return undefined
          })
          .children("Zoom Out"),
        h.button
          .attr("type", "button")
          .on("click", () => {
            zoom.increment({ large: true })
            return undefined
          })
          .children("Zoom In"),
        h.button
          .attr("type", "button")
          .on("click", () => {
            zoom.setValue(100)
            return undefined
          })
          .children("Actual Size"),
        h.button
          .attr("type", "button")
          .on("click", () =>
            Message.Logged({ message: `Zoom is ${zoom.getValue()}%` })
          )
          .children("Read"),
        h.button
          .attr("type", "button")
          .on("click", () => {
            zoom.focus()
            return undefined
          })
          .children("Focus")
      ),
      Field(h, {
        view: (field) =>
          field.root(h.div).children(
            field.label(h.label).children("Zoom"),
            NumberInput(h, {
              props: {
                defaultValue: 100,
                min: 10,
                max: 400,
                step: 10,
                format: { style: "unit", unit: "percent" },
                controller: zoom,
              },
              onEmit: (event) =>
                event._tag === "ValueChange"
                  ? Message.Logged({
                      message: `Zoom ${event.args[0] ?? "empty"}% (${event.args[1].reason})`,
                    })
                  : undefined,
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
