import { Command, Component, Mount, Subscription, UiSchema } from "@effect/ui"
import { Html, HtmlCommand } from "@effect/ui/html"
import { Dialog } from "@ui-sdk/effect/dialog"
import { Field } from "@ui-sdk/effect/field"
import { Input } from "@ui-sdk/effect/input"
import { contents } from "@ui-sdk/effect/primitive"
import {
  ariaKeyshortcuts,
  formatShortcut,
  registerShortcut,
  type ShortcutOptions,
  shortcuts,
} from "@ui-sdk/effect/shortcuts"
import { Effect, Queue, Schema, Stream } from "effect"

const TaskForm = Html.ref("TaskForm", "form")

let form: HTMLElement | null = null

const Capture = Mount.make("Capture", {}, (node: HTMLElement) =>
  Effect.sync(() => {
    form = node
    return Component.noop
  })
)

const Hint = Schema.Struct({ text: Schema.String, aria: Schema.String })

const Message = UiSchema.TaggedEnum({
  Focused: { focused: Schema.Boolean },
  Opened: {},
  Closed: {},
  SubmitRequested: {},
  Added: { title: Schema.String },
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

const tasksScope = Subscription.make(
  "tasks-scope",
  Stream.callback<Message>(() =>
    Effect.acquireRelease(
      Effect.sync(() => shortcuts.setScope("tasks", true)),
      () => Effect.sync(() => shortcuts.setScope("tasks", false))
    )
  )
)

const submitTask = shortcut("mod+enter", Message.SubmitRequested(), {
  layer: () => form ?? undefined,
  description: "Add the task",
})

const Example = Html.component({
  name: "Example",
  model: Schema.Struct({
    tasks: Schema.Array(Schema.String),
    open: Schema.Boolean,
    focused: Schema.Boolean,
    hint: Hint,
  }),
  message: Message,
}).make({
  init: () => ({
    tasks: ["Renew the domain", "Reply to Ada"],
    open: false,
    focused: false,
    hint: {
      text: formatShortcut("mod+enter", false),
      aria: ariaKeyshortcuts("mod+enter", false),
    },
  }),
  update: ($, message) =>
    Message.match(message, {
      Focused: ({ focused }) => $.evolve({ focused }),
      Opened: () => $.evolve({ open: true }),
      Closed: () => $.evolve({ open: false }),
      SubmitRequested: () =>
        $.run(
          Command.asNoop(HtmlCommand.RequestSubmit.make({ ref: TaskForm }))
        ),
      Added: ({ title }) =>
        $.evolve({ tasks: [...$.model.tasks, title], open: false }),
      ReadHint: ({ hint }) => $.evolve({ hint }),
    }),
  subscriptions: ({ model }) => [
    model.focused && tasksScope,
    shortcut("c", Message.Opened(), {
      scope: "tasks",
      description: "New task",
    }),
    model.open && submitTask,
    Subscription.make(
      "hint",
      Stream.sync(() =>
        Message.ReadHint({
          hint: {
            text: formatShortcut("mod+enter"),
            aria: ariaKeyshortcuts("mod+enter"),
          },
        })
      )
    ),
  ],
  view: (h, model) =>
    h.div
      .attr("data-slot", "todo")
      .on("focusin", () => Message.Focused({ focused: true }))
      .on("focusout", ({ within }) =>
        within ? undefined : Message.Focused({ focused: false })
      )
      .children(
        h.ul
          .attrs({ "aria-label": "Tasks", tabindex: "0", "data-slot": "list" })
          .children(
            ...model.tasks.map((task) => h.li.key(task).children(task))
          ),
        h.button
          .attrs({ type: "button", "aria-keyshortcuts": "C" })
          .on("click", () => Message.Opened())
          .children(
            "New Task",
            h.kbd
              .attrs({ "aria-hidden": "true", "data-slot": "kbd" })
              .children("C")
          ),
        Dialog(h, {
          props: { open: model.open },
          onEmit: (event) =>
            event._tag === "OpenChange"
              ? event.args[0]
                ? Message.Opened()
                : Message.Closed()
              : undefined,
          view: (dialog) =>
            contents(h).children(
              dialog.present("backdrop") ? dialog.backdrop(h.div) : null,
              dialog.present("content")
                ? dialog.content(h.div).children(
                    dialog.title(h.h2).children("New task"),
                    h.form
                      .ref(TaskForm)
                      .onMount(Capture())
                      .attr("data-slot", "stack")
                      .on("submit", ({ entries }) =>
                        Message.Added({
                          title:
                            entries.find(([name]) => name === "title")?.[1] ??
                            "",
                        })
                      )
                      .children(
                        Field(h, {
                          key: "title",
                          view: (field) =>
                            field.root(h.div).children(
                              field.label(h.label).children("Title"),
                              Input(h, {
                                view: (input) =>
                                  input
                                    .root(field.control(h.input), {
                                      required: true,
                                    })
                                    .attrs({
                                      name: "title",
                                      placeholder: "Book flights",
                                    }),
                              })
                            ),
                        }),
                        Field(h, {
                          key: "notes",
                          view: (field) =>
                            field
                              .root(h.div)
                              .children(
                                field.label(h.label).children("Notes"),
                                field
                                  .control(h.textarea)
                                  .attrs({ name: "notes", rows: "3" })
                              ),
                        }),
                        h.div.attr("data-slot", "row").children(
                          dialog.close(h.button).children("Cancel"),
                          h.button
                            .attrs({
                              "data-variant": "solid",
                              type: "submit",
                              "aria-keyshortcuts": model.hint.aria,
                            })
                            .children(
                              "Add Task",
                              h.kbd
                                .attrs({
                                  "aria-hidden": "true",
                                  "data-slot": "kbd",
                                })
                                .children(model.hint.text)
                            )
                        )
                      )
                  )
                : null
            ),
        })
      ),
})

export { Example }
