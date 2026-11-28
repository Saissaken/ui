import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import {
  createSegmentedControlController,
  SegmentedControl,
} from "@ui-sdk/effect/segmented-control"
import { Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

const ranges = [
  { value: "day", label: "Day" },
  { value: "week", label: "Week" },
  { value: "month", label: "Month" },
]

const range = createSegmentedControlController()

const Value = Schema.NullOr(Schema.String)

const Message = UiSchema.TaggedEnum({
  ChangedValue: { value: Value, reason: Schema.String },
})

const Example = Html.component({
  name: "Example",
  model: Value,
  message: Message,
  events: Log,
}).make({
  init: () => "week",
  update: ($, message) =>
    Message.match(message, {
      ChangedValue: ({ value, reason }) =>
        $.set(value).emit(log(`value: ${value} (${reason})`)),
    }),
  view: (h, value) =>
    h.div.children(
      h.div.attr("data-slot", "controls").children(
        h.button
          .attr("type", "button")
          .on("click", () => {
            range.setValue("month")
            return undefined
          })
          .children("Show Month")
      ),
      SegmentedControl(h, {
        props: { value, controller: range },
        onEmit: {
          ValueChange: ({ args: [next, details] }) =>
            Message.ChangedValue({ value: next, reason: details.reason }),
        },
        view: (control) =>
          control
            .root(h.div)
            .attr("aria-label", "Range")
            .children(
              control.present("indicator") ? control.indicator(h.span) : null,
              ...ranges.flatMap((option) => {
                const item = { value: option.value }
                return [
                  control
                    .item(h.button.key(option.value), item)
                    .children(option.label),
                  control.input(h.input.key(`${option.value}-input`), item),
                ]
              })
            ),
      })
    ),
})

export { Example }
