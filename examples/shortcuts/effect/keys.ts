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
const Hints = Schema.Struct({ undo: Hint, redo: Hint })
const Tasks = Schema.Array(Schema.String)

const Message = UiSchema.TaggedEnum({
  Typed: { text: Schema.String },
  Added: {},
  Undid: {},
  Redid: {},
  ReadHints: { hints: Hints },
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

const hints = (platform?: false) => ({
  undo: {
    text: formatShortcut("mod+z", platform),
    aria: ariaKeyshortcuts("mod+z", platform),
  },
  redo: {
    text: formatShortcut("mod+shift+z mod+y", platform),
    aria: ariaKeyshortcuts("mod+shift+z mod+y", platform),
  },
})

const Example = Html.component({
  name: "Example",
  model: Schema.Struct({
    text: Schema.String,
    past: Schema.Array(Tasks),
    tasks: Tasks,
    future: Schema.Array(Tasks),
    hints: Hints,
  }),
  message: Message,
}).make({
  init: () => ({
    text: "",
    past: [],
    tasks: ["Book the flights"],
    future: [],
    hints: hints(false),
  }),
  update: ($, message) =>
    Message.match(message, {
      Typed: ({ text }) => $.evolve({ text }),
      Added: () => {
        const task = $.model.text.trim()
        return task
          ? $.evolve({
              text: "",
              past: [...$.model.past, $.model.tasks],
              tasks: [...$.model.tasks, task],
              future: [],
            })
          : $.model
      },
      Undid: () => {
        const { past, tasks, future } = $.model
        return past.length
          ? $.evolve({
              past: past.slice(0, -1),
              tasks: past.at(-1)!,
              future: [tasks, ...future],
            })
          : $.model
      },
      Redid: () => {
        const { past, tasks, future } = $.model
        return future.length
          ? $.evolve({
              past: [...past, tasks],
              tasks: future[0],
              future: future.slice(1),
            })
          : $.model
      },
      ReadHints: ({ hints }) => $.evolve({ hints }),
    }),
  subscriptions: () => [
    shortcut("mod+z", Message.Undid(), {
      allowInInput: false,
      description: "Undo",
    }),
    shortcut("mod+shift+z mod+y", Message.Redid(), {
      allowInInput: false,
      description: "Redo",
    }),
    Subscription.make(
      "hints",
      Stream.sync(() => Message.ReadHints({ hints: hints() }))
    ),
  ],
  view: (h, model) =>
    h.div.attr("data-slot", "stack").children(
      h.div.attr("data-slot", "controls").children(
        h.button
          .attrs({ type: "button", "aria-keyshortcuts": model.hints.undo.aria })
          .on("click", () => Message.Undid())
          .children(
            "Undo",
            h.kbd
              .attrs({ "aria-hidden": "true", "data-slot": "kbd" })
              .children(model.hints.undo.text)
          ),
        h.button
          .attrs({ type: "button", "aria-keyshortcuts": model.hints.redo.aria })
          .on("click", () => Message.Redid())
          .children(
            "Redo",
            h.kbd
              .attrs({ "aria-hidden": "true", "data-slot": "kbd" })
              .children(model.hints.redo.text)
          )
      ),
      h.form
        .attr("data-slot", "row")
        .on("submit", () => Message.Added())
        .children(
          h.input
            .attrs({ "aria-label": "New task", placeholder: "Add a task…" })
            .value(model.text)
            .on("input", ({ value }) => Message.Typed({ text: value })),
          h.button.attr("type", "submit").children("Add Task")
        ),
      h.ul
        .attrs({ "data-slot": "list", "aria-label": "Tasks" })
        .children(...model.tasks.map((task) => h.li.children(task)))
    ),
})

export { Example }
