import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import {
  Checkbox,
  CheckboxGroup,
  createCheckboxGroupController,
} from "@ui-sdk/effect/checkbox"
import { contents } from "@ui-sdk/effect/primitive"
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

const check = <M>(h: Html.H<M>) =>
  icon(h).children(h.path.attr("d", "M20 6 9 17l-5-5"))

const days = [
  { value: "mon", label: "Monday" },
  { value: "tue", label: "Tuesday" },
  { value: "wed", label: "Wednesday" },
  { value: "thu", label: "Thursday" },
  { value: "fri", label: "Friday" },
  { value: "sat", label: "Saturday" },
  { value: "sun", label: "Sunday" },
]

const weekdays = ["mon", "tue", "wed", "thu", "fri"]

const schedule = createCheckboxGroupController()

const Message = UiSchema.TaggedEnum({
  ChangedValue: { value: Schema.Array(Schema.String), reason: Schema.String },
})

const Example = Html.component({
  name: "Example",
  model: Schema.Array(Schema.String),
  message: Message,
  events: Log,
}).make({
  init: () => ["mon", "tue"],
  update: ($, message) =>
    Message.match(message, {
      ChangedValue: ({ value, reason }) => {
        const names = days
          .filter((day) => value.includes(day.value))
          .map((day) => day.label)
        return $.set(value).emit(
          log(`${names.join(", ") || "No days"} (${reason})`)
        )
      },
    }),
  view: (h, value) =>
    h.div.attr("data-slot", "stack").children(
      h.div.attr("data-slot", "controls").children(
        h.button
          .attr("type", "button")
          .on("click", () => {
            schedule.setValue(weekdays)
            return undefined
          })
          .children("Select Weekdays"),
        h.button
          .attr("type", "button")
          .on("click", () => {
            schedule.setValue([])
            return undefined
          })
          .children("Clear")
      ),
      h.h3.attr("id", "controlled-days").children("Working days"),
      CheckboxGroup(h, {
        props: { value: [...value], controller: schedule },
        onEmit: {
          ValueChange: ({ args: [next, details] }) =>
            Message.ChangedValue({
              value: next,
              reason: details.reason,
            }),
        },
        view: (group) =>
          contents(h).children(
            group
              .group(h.div)
              .attr("aria-labelledby", "controlled-days")
              .children(
                ...days.map((day) =>
                  Checkbox(h, {
                    key: day.value,
                    props: { value: day.value, group: () => group.api },
                    view: (checkbox) =>
                      h.label
                        .attr("data-slot", "label")
                        .children(
                          checkbox
                            .root(h.button)
                            .children(
                              checkbox.present("indicator")
                                ? checkbox.indicator(h.span).children(check(h))
                                : null
                            ),
                          checkbox.input(h.input),
                          day.label
                        ),
                  })
                )
              ),
            group.groupInput(h.input)
          ),
      })
    ),
})

export { Example }
