import { Subscription, UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Command } from "@ui-sdk/effect/command"
import { Effect, Queue, Schema, Stream } from "effect"
import { Log, log } from "../../../shared/effect/log"

const wait = (ms: number) =>
  new Promise<void>((resolve) => setTimeout(resolve, ms))

const spinner = <M>(h: Html.H<M>) =>
  h.svg
    .attrs({
      "data-slot": "spinner",
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      "stroke-width": "2",
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
      "aria-hidden": "true",
    })
    .children(h.path.attr("d", "M21 12a9 9 0 1 1-6.219-8.56"))

const Message = UiSchema.TaggedEnum({ Logged: { message: Schema.String } })

const listeners = new Set<(message: string) => void>()

function report(message: string) {
  for (const listener of listeners) {
    listener(message)
  }
}

const reports = Subscription.make(
  "reports",
  Stream.callback<typeof Message.Type>((queue) =>
    Effect.acquireRelease(
      Effect.sync(() => {
        const listener = (message: string) =>
          Queue.offerUnsafe(queue, Message.Logged({ message }))
        listeners.add(listener)
        return listener
      }),
      (listener) => Effect.sync(() => listeners.delete(listener))
    )
  )
)

const deploy = {
  value: "deploy",
  onSelect: async () => {
    await wait(1200)
    report("Deployed to production")
  },
}

const sync = {
  value: "sync",
  onSelect: async () => {
    await wait(600)
    report("Couldn't sync: offline")
    throw new Error("Offline")
  },
}

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Message,
  events: Log,
}).make({
  init: () => null,
  update: ($, message) =>
    Message.match(message, { Logged: ({ message }) => $.emit(log(message)) }),
  subscriptions: () => [reports],
  view: (h) =>
    h.div.attr("data-slot", "stack").children(
      Command(h, {
        view: (command) => {
          const syncState = command.stateOf("item", sync)
          return command.root(h.div).children(
            command.input(h.input).attrs({
              "aria-label": "Search actions",
              placeholder: "Search actions…",
            }),
            command
              .list(h.div)
              .children(
                command
                  .item(h.div.key("deploy"), deploy)
                  .children(
                    "Deploy to production",
                    command.stateOf("item", deploy).pending ? spinner(h) : null
                  ),
                command
                  .item(h.div.key("sync"), sync)
                  .children(
                    "Sync with server",
                    syncState.pending
                      ? spinner(h)
                      : syncState.error !== undefined
                        ? h.span
                            .attr("data-slot", "hint")
                            .children("Failed, try again")
                        : null
                  )
              )
          )
        },
      })
    ),
})

export { Example }
