import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import {
  ColorPicker,
  createColorPickerController,
} from "@ui-sdk/effect/color-picker"
import { Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

const hue = { channel: "hue", id: "hue" } as const

const picker = createColorPickerController()

const Message = UiSchema.TaggedEnum({
  ChangedValue: { value: Schema.String },
  Committed: { value: Schema.String, reason: Schema.String },
})

const Example = Html.component({
  name: "Example",
  model: Schema.String,
  message: Message,
  events: Log,
}).make({
  init: () => "#0ea5e9",
  update: ($, message) =>
    Message.match(message, {
      ChangedValue: ({ value }) => $.set(value),
      Committed: ({ value, reason }) =>
        $.emit(log(`committed: ${value} (${reason})`)),
    }),
  view: (h, value) =>
    h.div.children(
      h.div.attr("data-slot", "controls").children(
        h.button
          .attr("type", "button")
          .on("click", () => {
            picker.setValue("#663399")
            return undefined
          })
          .children("Use Purple")
      ),
      ColorPicker(h, {
        props: { value, controller: picker },
        onEmit: (event) => {
          if (event._tag === "ValueChange") {
            return Message.ChangedValue({ value: event.args[0] })
          }
          if (event._tag === "ValueCommit") {
            const [next, details] = event.args
            return Message.Committed({ value: next, reason: details.reason })
          }
          return undefined
        },
        view: (theme) =>
          theme
            .root(h.div)
            .attr("aria-label", "Theme color")
            .children(
              theme.area(h.div).children(theme.areaThumb(h.div)),
              theme.slider(h.div, hue).children(theme.sliderThumb(h.div, hue)),
              theme.input(h.input).attr("aria-label", "Hex"),
              theme.hiddenInput(h.input)
            ),
      })
    ),
})

export { Example }
