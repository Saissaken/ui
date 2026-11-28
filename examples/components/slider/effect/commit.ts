import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Field } from "@ui-sdk/effect/field"
import { Slider } from "@ui-sdk/effect/slider"
import { Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

const thumb = { index: 0, id: "0" }

const Message = UiSchema.TaggedEnum({
  Committed: { value: Schema.String, reason: Schema.String },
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
      Committed: ({ value, reason }) =>
        $.emit(log(`Saved ${value} (${reason})`)),
    }),
  view: (h) =>
    Field(h, {
      view: (field) =>
        field.root(h.div).children(
          Slider(h, {
            props: { defaultValue: 50 },
            onEmit: (event) =>
              event._tag === "ValueCommit"
                ? Message.Committed({
                    value: String(event.args[0]),
                    reason: event.args[1].reason,
                  })
                : undefined,
            view: (slider) =>
              slider
                .root(h.div)
                .children(
                  h.div
                    .attr("data-slot", "row")
                    .children(
                      field.label(h.label).children("Brightness"),
                      slider
                        .value(h.output)
                        .children(slider.stateOf("value").text)
                    ),
                  slider
                    .control(h.div)
                    .children(
                      slider
                        .track(h.div)
                        .children(
                          slider.indicator(h.div),
                          slider
                            .thumb(h.div, thumb)
                            .children(slider.thumbInput(h.input, thumb))
                        )
                    ),
                  slider.input(h.input)
                ),
          })
        ),
    }),
})

export { Example }
