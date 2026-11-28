import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Field } from "@ui-sdk/effect/field"
import { Input } from "@ui-sdk/effect/input"
import { contents } from "@ui-sdk/effect/primitive"
import { Tooltip } from "@ui-sdk/effect/tooltip"
import { Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

const Message = UiSchema.TaggedEnum({
  Typed: { title: Schema.String },
  Published: {},
})

const content = { side: "right" } as const

const Example = Html.component({
  name: "Example",
  model: Schema.String,
  message: Message,
  events: Log,
}).make({
  init: () => "",
  update: ($, message) =>
    Message.match(message, {
      Typed: ({ title }) => $.set(title),
      Published: () =>
        $.model.trim() ? $.emit(log(`Published “${$.model.trim()}”`)) : $,
    }),
  view: (h, title) => {
    const blocked = !title.trim()
    return h.div.attr("data-slot", "stack").children(
      Field(h, {
        key: "field",
        view: (field) =>
          field.root(h.div).children(
            field.label(h.label).children("Post title"),
            Input(h, {
              props: { value: title },
              onEmit: (event) =>
                event._tag === "ValueChange"
                  ? Message.Typed({ title: event.args[0] })
                  : undefined,
              view: (input) => input.root(field.control(h.input)),
            })
          ),
      }),
      Tooltip(h, {
        key: "tooltip",
        props: { disabled: !blocked },
        view: (tooltip) =>
          contents(h).children(
            tooltip
              .trigger(h.button)
              .attrs({
                "data-variant": "solid",
                "aria-disabled": blocked ? "true" : undefined,
              })
              .on("click", () => Message.Published())
              .children("Publish"),
            tooltip.present("content", content)
              ? tooltip
                  .content(h.div, content)
                  .children("Add a title to publish")
              : null
          ),
      })
    )
  },
})

export { Example }
