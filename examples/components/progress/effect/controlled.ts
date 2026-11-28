import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Progress } from "@ui-sdk/effect/progress"
import { Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

const total = 5

const Message = UiSchema.TaggedEnum({
  UploadedNext: {},
  Reset: {},
})

const Example = Html.component({
  name: "Example",
  model: Schema.Number,
  message: Message,
  events: Log,
}).make({
  init: () => 1,
  update: ($, message) =>
    Message.match(message, {
      UploadedNext: () => {
        if ($.model >= total) {
          return $.model
        }
        const next = $.model + 1
        return $.set(next).emit(log(`Uploaded ${next} of ${total} photos`))
      },
      Reset: () => $.set(0).emit(log("Reset to 0 photos")),
    }),
  view: (h, uploaded) =>
    h.div.attr("data-slot", "stack").children(
      h.div.attr("data-slot", "controls").children(
        h.button
          .attrs({
            type: "button",
            "aria-disabled": uploaded >= total ? "true" : "false",
          })
          .on("click", () => Message.UploadedNext())
          .children("Upload Next"),
        h.button
          .attr("type", "button")
          .on("click", () => Message.Reset())
          .children("Reset")
      ),
      Progress(h, {
        props: { value: (uploaded / total) * 100 },
        view: (progress) =>
          progress
            .root(h.div)
            .children(
              progress.label(h.span).children("Uploading photos"),
              progress.value(h.span).children(progress.stateOf("value").text),
              progress.track(h.div).children(progress.indicator(h.div))
            ),
      })
    ),
})

export { Example }
