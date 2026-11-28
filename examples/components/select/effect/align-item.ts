import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Checkbox } from "@ui-sdk/effect/checkbox"
import { Field } from "@ui-sdk/effect/field"
import { contents } from "@ui-sdk/effect/primitive"
import { Select } from "@ui-sdk/effect/select"
import { Schema } from "effect"

const priorities = [
  { value: "urgent", label: "Urgent" },
  { value: "high", label: "High" },
  { value: "medium", label: "Medium" },
  { value: "low", label: "Low" },
  { value: "none", label: "No priority" },
]

const svg = <M>(h: Html.H<M>) =>
  h.svg.attrs({
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    "stroke-width": "2",
    "stroke-linecap": "round",
    "stroke-linejoin": "round",
    "aria-hidden": "true",
  })

const chevron = <M>(h: Html.H<M>) =>
  svg(h).children(h.path.attr("d", "m6 9 6 6 6-6"))

const check = <M>(h: Html.H<M>) =>
  svg(h).children(h.path.attr("d", "M20 6 9 17l-5-5"))

const Message = UiSchema.TaggedEnum({
  ChangedAligned: { aligned: Schema.Boolean },
})

const Example = Html.component({
  name: "Example",
  model: Schema.Boolean,
  message: Message,
}).make({
  init: () => true,
  update: ($, message) =>
    Message.match(message, { ChangedAligned: ({ aligned }) => $.set(aligned) }),
  view: (h, aligned) =>
    h.div.attr("data-slot", "stack").children(
      h.div.attr("data-slot", "controls").children(
        h.label.attr("data-slot", "label").children(
          Checkbox(h, {
            props: { checked: aligned },
            onEmit: (event) =>
              event._tag === "CheckedChange"
                ? Message.ChangedAligned({ aligned: event.args[0] === true })
                : undefined,
            view: (checkbox) =>
              checkbox
                .root(h.button)
                .children(checkbox.indicator(h.span).children(check(h))),
          }),
          "Align item with trigger"
        )
      ),
      Field(h, {
        view: (field) =>
          field.root(h.div).children(
            field.label(h.label).children("Priority"),
            Select(h, {
              props: { items: priorities, defaultValue: "medium" },
              view: (select) => {
                const alignment = { alignItemWithTrigger: aligned }
                const value = select.stateOf("value")
                const option = (entry: {
                  value: string
                  label: string
                  disabled?: boolean
                }) => {
                  const indicator = { item: entry.value }
                  return select
                    .item(h.div.key(entry.value), { value: entry.value })
                    .children(
                      entry.label,
                      select.present("item-indicator", indicator)
                        ? select
                            .itemIndicator(h.span, indicator)
                            .children(check(h))
                        : null
                    )
                }

                return contents(h).children(
                  select
                    .trigger(field.control(h.button), { named: true })
                    .children(
                      select
                        .value(h.span)
                        .children(value.placeholder ? null : value.label),
                      chevron(h)
                    ),
                  select.present("content", alignment)
                    ? select
                        .content(h.div, alignment)
                        .children(...priorities.map(option))
                    : null
                )
              },
            })
          ),
      })
    ),
})

export { Example }
