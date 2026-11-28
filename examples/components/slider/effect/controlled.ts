import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Field } from "@ui-sdk/effect/field"
import { Slider } from "@ui-sdk/effect/slider"
import { Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

const labels = ["Minimum temperature", "Maximum temperature"]

const Value = Schema.Array(Schema.Number)

const Message = UiSchema.TaggedEnum({
  ClickedReset: {},
  ChangedValue: { value: Value, reason: Schema.String },
})

const Example = Html.component({
  name: "Example",
  model: Value,
  message: Message,
  events: Log,
}).make({
  init: () => [0.3, 0.7],
  update: ($, message) =>
    Message.match(message, {
      ClickedReset: () => $.set([0.3, 0.7]),
      ChangedValue: ({ value, reason }) =>
        $.set(value).emit(log(`${value.join(" – ")} (${reason})`)),
    }),
  view: (h, value) =>
    h.div.attr("data-slot", "stack").children(
      h.div.attr("data-slot", "controls").children(
        h.button
          .attr("type", "button")
          .on("click", () => Message.ClickedReset())
          .children("Reset")
      ),
      Field(h, {
        view: (field) =>
          field.root(h.div).children(
            Slider(h, {
              props: { value: [...value], min: 0, max: 1, step: 0.1 },
              onEmit: (event) =>
                event._tag === "ValueChange"
                  ? Message.ChangedValue({
                      value: [event.args[0]].flat(),
                      reason: event.args[1].reason,
                    })
                  : undefined,
              view: (slider) =>
                slider.root(h.div).children(
                  h.div
                    .attr("data-slot", "row")
                    .children(
                      field.label(h.label).children("Temperature"),
                      slider
                        .value(h.output)
                        .children(slider.stateOf("value").text)
                    ),
                  slider.control(h.div).children(
                    slider.track(h.div).children(
                      slider.indicator(h.div),
                      ...labels.map((label, index) => {
                        const thumb = { index, id: String(index) }
                        return slider
                          .thumb(h.div.key(String(index)), thumb)
                          .children(
                            slider
                              .thumbInput(h.input, thumb)
                              .attr("aria-label", label)
                          )
                      })
                    )
                  ),
                  slider.input(h.input)
                ),
            })
          ),
      })
    ),
})

export { Example }
