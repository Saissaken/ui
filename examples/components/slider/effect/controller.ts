import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Field } from "@ui-sdk/effect/field"
import { createSliderController, Slider } from "@ui-sdk/effect/slider"
import { Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

const thumb = { index: 0, id: "0" }

const volume = createSliderController<number>()

const Message = UiSchema.TaggedEnum({
  ClickedRead: {},
  ChangedValue: { value: Schema.String, reason: Schema.String },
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
      ClickedRead: () => $.emit(log(`Volume is ${volume.getValue()}`)),
      ChangedValue: ({ value, reason }) =>
        $.emit(log(`Volume ${value} (${reason})`)),
    }),
  view: (h) =>
    h.div.attr("data-slot", "stack").children(
      h.div.attr("data-slot", "controls").children(
        h.button
          .key("mute")
          .attr("type", "button")
          .on("click", () => {
            volume.setValue(0)
            return undefined
          })
          .children("Mute"),
        h.button
          .key("louder")
          .attr("type", "button")
          .on("click", () => {
            volume.setValue(volume.getValue() + 10)
            return undefined
          })
          .children("Louder"),
        h.button
          .key("read")
          .attr("type", "button")
          .on("click", () => Message.ClickedRead())
          .children("Read"),
        h.button
          .key("focus")
          .attr("type", "button")
          .on("click", () => {
            volume.focus()
            return undefined
          })
          .children("Focus")
      ),
      Field(h, {
        view: (field) =>
          field.root(h.div).children(
            Slider(h, {
              props: { defaultValue: 40, controller: volume },
              onEmit: (event) =>
                event._tag === "ValueChange"
                  ? Message.ChangedValue({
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
                        field.label(h.label).children("Volume"),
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
      })
    ),
})

export { Example }
