import { Subscription, UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import {
  registerShortcut,
  type ShortcutOptions,
  shortcuts,
} from "@ui-sdk/effect/shortcuts"
import { Effect, Queue, Schema, Stream } from "effect"

const Message = UiSchema.TaggedEnum({
  Typed: { text: Schema.String },
  Focused: { focused: Schema.Boolean },
  Saved: {},
  Cleared: {},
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

const noteScope = Subscription.make(
  "note-scope",
  Stream.callback<Message>(() =>
    Effect.acquireRelease(
      Effect.sync(() => shortcuts.setScope("note", true)),
      () => Effect.sync(() => shortcuts.setScope("note", false))
    )
  )
)

const Example = Html.component({
  name: "Example",
  model: Schema.Struct({
    text: Schema.String,
    focused: Schema.Boolean,
    status: Schema.String,
  }),
  message: Message,
}).make({
  init: () => ({
    text: "",
    focused: false,
    status: "Focus the note to turn on its shortcuts.",
  }),
  update: ($, message) =>
    Message.match(message, {
      Typed: ({ text }) => $.evolve({ text }),
      Focused: ({ focused }) => $.evolve({ focused }),
      Saved: () =>
        $.evolve({
          status: `Characters saved: ${$.model.text.trim().length}`,
        }),
      Cleared: () => $.evolve({ text: "", status: "Cleared" }),
    }),
  subscriptions: ({ model }) => [
    model.focused && noteScope,
    model.text.trim() !== "" &&
      shortcut("mod+enter", Message.Saved(), {
        scope: "note",
        description: "Save the note",
      }),
    shortcut("escape", Message.Cleared(), {
      scope: "note",
      allowInInput: true,
      description: "Clear the note",
    }),
  ],
  view: (h, model) =>
    h.div.attr("data-slot", "stack").children(
      h.textarea
        .attrs({ "aria-label": "Note", placeholder: "Write a note…" })
        .value(model.text)
        .on("input", ({ value }) => Message.Typed({ text: value }))
        .on("focus", () => Message.Focused({ focused: true }))
        .on("blur", () => Message.Focused({ focused: false })),
      h.output.attr("data-slot", "output").children(model.status)
    ),
})

export { Example }
