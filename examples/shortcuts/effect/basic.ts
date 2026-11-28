import { Subscription, UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import {
  ariaKeyshortcuts,
  formatShortcut,
  registerShortcut,
  type ShortcutOptions,
} from "@ui-sdk/effect/shortcuts"
import { Effect, Queue, Schema, Stream } from "effect"

const Hint = Schema.Struct({ text: Schema.String, aria: Schema.String })

const Message = UiSchema.TaggedEnum({
  CreatedNote: {},
  Saved: {},
  ReadHint: { hint: Hint },
})
type Message = typeof Message.Type

function shortcut(keys: string, message: Message, options: ShortcutOptions) {
  return Subscription.make(
    keys,
    Stream.callback<Message>((queue) =>
      Effect.acquireRelease(
        Effect.sync(() =>
          registerShortcut(
            keys,
            () => {
              Queue.offerUnsafe(queue, message)
            },
            options
          )
        ),
        (unregister) => Effect.sync(unregister)
      )
    )
  )
}

const Example = Html.component({
  name: "Example",
  model: Schema.Struct({ status: Schema.String, hint: Hint }),
  message: Message,
}).make({
  init: () => ({
    status: "Press N or the keys to save.",
    hint: {
      text: formatShortcut("mod+s", false),
      aria: ariaKeyshortcuts("mod+s", false),
    },
  }),
  update: ($, message) =>
    Message.match(message, {
      CreatedNote: () => $.evolve({ status: "Note created" }),
      Saved: () => $.evolve({ status: "Saved" }),
      ReadHint: ({ hint }) => $.evolve({ hint }),
    }),
  subscriptions: () => [
    shortcut("n", Message.CreatedNote(), { description: "New note" }),
    shortcut("mod+s", Message.Saved(), { description: "Save" }),
    Subscription.make(
      "hint",
      Stream.sync(() =>
        Message.ReadHint({
          hint: {
            text: formatShortcut("mod+s"),
            aria: ariaKeyshortcuts("mod+s"),
          },
        })
      )
    ),
  ],
  view: (h, model) =>
    h.div.attr("data-slot", "stack").children(
      h.div.attr("data-slot", "row").children(
        h.button
          .attrs({ type: "button", "aria-keyshortcuts": "N" })
          .on("click", () => Message.CreatedNote())
          .children(
            "New note",
            h.kbd
              .attrs({ "aria-hidden": "true", "data-slot": "kbd" })
              .children("N")
          ),
        h.button
          .attrs({ type: "button", "aria-keyshortcuts": model.hint.aria })
          .on("click", () => Message.Saved())
          .children(
            "Save",
            h.kbd
              .attrs({ "aria-hidden": "true", "data-slot": "kbd" })
              .children(model.hint.text)
          )
      ),
      h.output.attr("data-slot", "output").children(model.status)
    ),
})

export { Example }
