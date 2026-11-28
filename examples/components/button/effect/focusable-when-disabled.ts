import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Button } from "@ui-sdk/effect/button"
import { Field } from "@ui-sdk/effect/field"
import { Input } from "@ui-sdk/effect/input"
import { Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

const Message = UiSchema.TaggedEnum({
  ChangedTitle: { title: Schema.String },
  Published: {},
})

const ready = (title: string) => title.trim() !== ""

const Example = Html.component({
  name: "Example",
  model: Schema.String,
  message: Message,
  events: Log,
}).make({
  init: () => "",
  update: ($, message) =>
    Message.match(message, {
      ChangedTitle: ({ title }) => $.set(title),
      Published: () =>
        ready($.model) ? $.emit(log(`Published “${$.model}”`)) : $.model,
    }),
  view: (h, title) => {
    const hint = h.id("hint")
    return h.div.attr("data-slot", "stack").children(
      Field(h, {
        view: (field) =>
          field.root(h.div).children(
            field.label(h.label).children("Title"),
            Input(h, {
              props: { value: title },
              onEmit: {
                ValueChange: ({ args: [value] }) =>
                  Message.ChangedTitle({ title: value }),
              },
              view: (input) => input.root(field.control(h.input)),
            })
          ),
      }),
      h.div.attr("data-slot", "row").children(
        Button(h, {
          props: { disabled: !ready(title), focusableWhenDisabled: true },
          view: (button) =>
            button
              .root(h.button)
              .attr("aria-describedby", hint)
              .on("click", () => Message.Published())
              .children("Publish"),
        }),
        h.p
          .attrs({ id: hint, "data-slot": "hint" })
          .children(
            ready(title) ? "Ready to publish." : "Add a title to publish."
          )
      )
    )
  },
})

export { Example }
