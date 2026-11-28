import { Subscription } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { contents } from "@ui-sdk/effect/primitive"
import { createToaster, ToastRegion } from "@ui-sdk/effect/toast"
import { Effect, Queue, Schema, Stream } from "effect"
import { Log, log } from "../../../shared/effect/log"

const toast = createToaster({ duration: 10000 })

const logs = new Set<(text: string) => void>()

const say = (text: string) => logs.forEach((listener) => listener(text))

const Logs = Subscription.make(
  "logs",
  Stream.callback<typeof Log.Type>((queue) =>
    Effect.acquireRelease(
      Effect.sync(() => {
        const listener = (text: string) => Queue.offerUnsafe(queue, log(text))
        logs.add(listener)
        return listener
      }),
      (listener) =>
        Effect.sync(() => {
          logs.delete(listener)
          toast.dismiss()
        })
    )
  )
)

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Log,
  events: Log,
}).make({
  init: () => null,
  update: ($, message) => $.emit(message),
  subscriptions: () => [Logs],
  view: (h) =>
    contents(h).children(
      h.button
        .on("click", () => {
          toast("Message sent", {
            action: { label: "Undo", onAction: () => say("Message unsent") },
          })
          return undefined
        })
        .children("Send Message"),
      ToastRegion(h, {
        props: { toaster: toast, shortcut: "alt+t", label: "Alerts" },
        view: (region) =>
          region.region(h.section).children(
            region.list(h.ol).children(
              ...region.stateOf("region").toasts.map(({ toast: item }) => {
                const part = { id: item.id }
                return region.root(h.li.key(item.id), part).children(
                  item.title != null
                    ? region.title(h.div, part).children(String(item.title))
                    : null,
                  item.action
                    ? region
                        .action(h.button, {
                          id: `${item.id}-action`,
                          toast: item.id,
                        })
                        .attrs({ type: "button", "data-variant": "solid" })
                        .children(String(item.action.label))
                    : null
                )
              })
            )
          ),
      })
    ),
})

export { Example }
