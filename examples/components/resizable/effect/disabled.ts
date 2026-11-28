import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Checkbox } from "@ui-sdk/effect/checkbox"
import { contents } from "@ui-sdk/effect/primitive"
import { Resizable } from "@ui-sdk/effect/resizable"
import { Schema } from "effect"

const check = <M>(h: Html.H<M>) =>
  h.svg
    .attrs({
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      "stroke-width": "2",
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
      "aria-hidden": "true",
    })
    .children(h.path.attr("d", "M20 6 9 17l-5-5"))

const Message = UiSchema.TaggedEnum({
  ChangedLocked: { locked: Schema.Boolean },
})

const Example = Html.component({
  name: "Example",
  model: Schema.Boolean,
  message: Message,
}).make({
  init: () => false,
  update: ($, message) =>
    Message.match(message, {
      ChangedLocked: ({ locked }) => $.set(locked),
    }),
  view: (h, locked) =>
    h.div.attr("data-slot", "stack").children(
      h.div.attr("data-slot", "controls").children(
        h.label.attr("data-slot", "label").children(
          Checkbox(h, {
            props: { checked: locked },
            onEmit: {
              CheckedChange: ({ args: [next] }) =>
                Message.ChangedLocked({ locked: next === true }),
            },
            view: (checkbox) =>
              contents(h).children(
                checkbox
                  .root(h.button)
                  .children(
                    checkbox.present("indicator")
                      ? checkbox.indicator(h.span).children(check(h))
                      : null
                  ),
                checkbox.input(h.input)
              ),
          }),
          "Lock layout"
        )
      ),
      Resizable(h, {
        props: { disabled: locked },
        view: (resizable) =>
          resizable
            .root(h.div)
            .children(
              resizable
                .panel(h.div, { minSize: 15 })
                .children(
                  h.h3("Pinned"),
                  h.span.attr("data-slot", "hint").children("2 notes")
                ),
              resizable
                .handle(h.div, { disabled: true })
                .attr("aria-label", "Resize pinned"),
              resizable
                .panel(h.div, { minSize: 15 })
                .children(
                  h.h3("Inbox"),
                  h.span.attr("data-slot", "hint").children("3 unread")
                ),
              resizable.handle(h.div).attr("aria-label", "Resize inbox"),
              resizable
                .panel(h.div, { minSize: 15 })
                .children(
                  h.h3("Message"),
                  h.span.attr("data-slot", "hint").children("From Kofi Mensah")
                )
            ),
      })
    ),
})

export { Example }
