import { Subscription, UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import {
  registerShortcut,
  type ShortcutOptions,
  shortcuts,
} from "@ui-sdk/effect/shortcuts"
import { Effect, Queue, Schema, Stream } from "effect"

const mail = [
  { id: "ada", from: "Ada Okafor", subject: "Design review moved to Thursday" },
  { id: "billing", from: "Billing", subject: "Your March invoice is ready" },
  { id: "noor", from: "Noor Haddad", subject: "Photos from the offsite" },
  { id: "build", from: "Build bot", subject: "Deploy finished in 2m 14s" },
]

const Mail = Schema.Struct({
  id: Schema.String,
  from: Schema.String,
  subject: Schema.String,
})

const Help = Schema.Struct({ hint: Schema.String, description: Schema.String })

const Message = UiSchema.TaggedEnum({
  Focused: { focused: Schema.Boolean },
  Picked: { index: Schema.Number },
  Stepped: { by: Schema.Number },
  Starred: {},
  Archived: {},
  ToggledHelp: { help: Schema.Array(Help) },
})
type Message = typeof Message.Type

function shortcut(
  keys: string,
  message: () => Message,
  options: ShortcutOptions
) {
  return Subscription.make(
    keys,
    Stream.callback<Message>((queue) =>
      Effect.acquireRelease(
        Effect.sync(() =>
          registerShortcut(
            keys,
            () => {
              Queue.offerUnsafe(queue, message())
            },
            options
          )
        ),
        (unregister) => Effect.sync(unregister)
      )
    )
  )
}

const inboxScope = Subscription.make(
  "inbox-scope",
  Stream.callback<Message>(() =>
    Effect.acquireRelease(
      Effect.sync(() => shortcuts.setScope("inbox", true)),
      () => Effect.sync(() => shortcuts.setScope("inbox", false))
    )
  )
)

const readHelp = () =>
  Message.ToggledHelp({
    help: shortcuts
      .list()
      .filter((entry) => entry.scope === "inbox")
      .map((entry) => ({
        hint: entry.hint,
        description: entry.description ?? "",
      })),
  })

const starIcon = <M>(h: Html.H<M>) =>
  h.svg
    .attrs({
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      "stroke-width": "2",
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
      role: "img",
      "aria-label": "Starred",
    })
    .children(
      h.path.attr(
        "d",
        "M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z"
      )
    )

const Example = Html.component({
  name: "Example",
  model: Schema.Struct({
    messages: Schema.Array(Mail),
    active: Schema.Number,
    starred: Schema.Array(Schema.String),
    help: Schema.NullOr(Schema.Array(Help)),
    focused: Schema.Boolean,
  }),
  message: Message,
}).make({
  init: () => ({
    messages: mail,
    active: 0,
    starred: [],
    help: null,
    focused: false,
  }),
  update: ($, message) =>
    Message.match(message, {
      Focused: ({ focused }) => $.evolve({ focused }),
      Picked: ({ index }) => $.evolve({ active: index }),
      Stepped: ({ by }) =>
        $.evolve({
          active: Math.min(
            Math.max($.model.active + by, 0),
            Math.max($.model.messages.length - 1, 0)
          ),
        }),
      Starred: () => {
        const current = $.model.messages[$.model.active]
        if (!current) {
          return $.model
        }
        const { starred } = $.model
        return $.evolve({
          starred: starred.includes(current.id)
            ? starred.filter((id) => id !== current.id)
            : [...starred, current.id],
        })
      },
      Archived: () => {
        const current = $.model.messages[$.model.active]
        if (!current) {
          return $.model
        }
        const messages = $.model.messages.filter(
          (entry) => entry.id !== current.id
        )
        return $.evolve({
          messages,
          active: Math.max(Math.min($.model.active, messages.length - 1), 0),
        })
      },
      ToggledHelp: ({ help }) => $.evolve({ help: $.model.help ? null : help }),
    }),
  subscriptions: ({ model }) => {
    const hasCurrent = model.messages.length > 0
    return [
      model.focused && inboxScope,
      shortcut("j", () => Message.Stepped({ by: 1 }), {
        scope: "inbox",
        repeat: true,
        description: "Next message",
      }),
      shortcut("k", () => Message.Stepped({ by: -1 }), {
        scope: "inbox",
        repeat: true,
        description: "Previous message",
      }),
      hasCurrent &&
        shortcut("s", () => Message.Starred(), {
          scope: "inbox",
          description: "Star",
        }),
      hasCurrent &&
        shortcut("e", () => Message.Archived(), {
          scope: "inbox",
          description: "Archive",
        }),
      shortcut("?", readHelp, {
        scope: "inbox",
        description: "Show shortcuts",
      }),
    ]
  },
  view: (h, model) => {
    const current = model.messages[model.active]
    return h.div.attr("data-slot", "keymail").children(
      h.div
        .attrs({
          role: "listbox",
          "aria-label": "Inbox",
          "aria-activedescendant": current
            ? h.id("mail", current.id)
            : undefined,
          tabindex: "0",
          "data-slot": "keymail-list",
        })
        .on("focus", () => Message.Focused({ focused: true }))
        .on("blur", () => Message.Focused({ focused: false }))
        .children(
          ...model.messages.map((entry, index) =>
            h.div
              .key(entry.id)
              .attrs({
                id: h.id("mail", entry.id),
                role: "option",
                "aria-selected": index === model.active ? "true" : "false",
                "data-slot": "keymail-message",
              })
              .on("click", () => Message.Picked({ index }))
              .children(
                h.strong.children(entry.from),
                h.span.children(entry.subject),
                model.starred.includes(entry.id) ? starIcon(h) : null
              )
          ),
          model.messages.length === 0
            ? h.p.attr("data-slot", "hint").children("You're all caught up.")
            : null
        ),
      model.help
        ? h.dl
            .attr("data-slot", "keymail-help")
            .children(
              ...model.help.map((entry) =>
                h.div
                  .key(entry.hint)
                  .children(
                    h.dt.children(
                      h.kbd.attr("data-slot", "kbd").children(entry.hint)
                    ),
                    h.dd.children(entry.description)
                  )
              )
            )
        : h.p
            .attr("data-slot", "hint")
            .children("Click the inbox, then press ? for shortcuts.")
    )
  },
})

export { Example }
