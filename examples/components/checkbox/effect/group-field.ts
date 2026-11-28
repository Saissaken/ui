import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Checkbox, CheckboxGroup } from "@ui-sdk/effect/checkbox"
import { Field } from "@ui-sdk/effect/field"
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

const channels = [
  { value: "email", label: "Email" },
  { value: "sms", label: "SMS" },
  { value: "push", label: "Push notifications" },
]

const Entries = Schema.Array(Schema.Tuple([Schema.String, Schema.String]))

const Message = UiSchema.TaggedEnum({ Submitted: { entries: Entries } })

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Message,
  events: Log,
}).make({
  init: () => null,
  update: ($, message) =>
    Message.match(message, {
      Submitted: ({ entries }) =>
        $.emit(
          log(
            `Saved ${entries.map(([name, value]) => `${name}=${value}`).join("&")}`
          )
        ),
    }),
  view: (h) =>
    h.form
      .attr("data-slot", "stack")
      .on("submit", ({ entries }) => Message.Submitted({ entries }))
      .children(
        Field(h, {
          view: (field) =>
            field.root(h.div).children(
              field.label(h.label).children("Notifications"),
              field
                .description(h.p)
                .children("Choose how we tell you about your orders."),
              CheckboxGroup(h, {
                props: { name: "notifications", required: true },
                view: (group) =>
                  contents(h).children(
                    group.group(h.div).children(
                      ...channels.map((channel) =>
                        Checkbox(h, {
                          key: channel.value,
                          props: {
                            value: channel.value,
                            group: () => group.api,
                          },
                          view: (checkbox) =>
                            h.label
                              .attr("data-slot", "label")
                              .children(
                                checkbox
                                  .root(h.button)
                                  .children(
                                    checkbox.present("indicator")
                                      ? checkbox
                                          .indicator(h.span)
                                          .children(check(h))
                                      : null
                                  ),
                                checkbox.input(h.input),
                                channel.label
                              ),
                        })
                      )
                    ),
                    group.groupInput(h.input)
                  ),
              }),
              h.div.children(
                field.present("error")
                  ? field
                      .error(h.div)
                      .children("Choose at least one way to be notified.")
                  : null
              )
            ),
        }),
        h.button.attr("type", "submit").children("Save")
      ),
})

export { Example }
