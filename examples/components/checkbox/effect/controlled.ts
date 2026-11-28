import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Checkbox, createCheckboxController } from "@ui-sdk/effect/checkbox"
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

const Checked = Schema.Union([Schema.Boolean, Schema.Literal("indeterminate")])

const updates = createCheckboxController()

const Message = UiSchema.TaggedEnum({
  ChangedChecked: { checked: Checked, reason: Schema.String },
})

const Example = Html.component({
  name: "Example",
  model: Checked,
  message: Message,
  events: Log,
}).make({
  init: () => false,
  update: ($, message) =>
    Message.match(message, {
      ChangedChecked: ({ checked, reason }) =>
        $.set(checked).emit(
          log(
            `${checked === "indeterminate" ? "Mixed" : checked ? "Checked" : "Unchecked"} (${reason})`
          )
        ),
    }),
  view: (h, checked) =>
    h.div.attr("data-slot", "stack").children(
      h.div.attr("data-slot", "controls").children(
        h.button
          .attr("type", "button")
          .on("click", () => {
            updates.toggle()
            return undefined
          })
          .children("Toggle")
      ),
      Checkbox(h, {
        props: { checked, controller: updates },
        onEmit: {
          CheckedChange: ({ args: [next, details] }) =>
            Message.ChangedChecked({ checked: next, reason: details.reason }),
        },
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
              "Email me about product updates"
            ),
      })
    ),
})

export { Example }
