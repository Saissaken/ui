import { Subscription } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { contents } from "@ui-sdk/effect/primitive"
import { createToaster, ToastRegion } from "@ui-sdk/effect/toast"
import { Effect, Queue, Schema, Stream } from "effect"
import { Log, log } from "../../../shared/effect/log"

const toast = createToaster({ duration: 6000 })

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

const show = (open: () => unknown) => () => {
  open()
  return undefined
}

function restore() {
  return new Promise((resolve) => setTimeout(resolve, 1500))
}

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
        .on(
          "click",
          show(() =>
            toast("File deleted", {
              description: "Q3 report.pdf",
              action: {
                label: "Undo",
                onAction: async () => {
                  await restore()
                  say("Q3 report.pdf restored")
                },
              },
            })
          )
        )
        .children("Delete File"),
      ToastRegion(h, {
        props: { toaster: toast },
        view: (region) =>
          region.region(h.section).children(
            region.list(h.ol).children(
              ...region.stateOf("region").toasts.map(({ toast: item }) => {
                const part = { id: item.id }
                const action = { id: `${item.id}-action`, toast: item.id }
                const button = region.stateOf("action", action)
                return region.root(h.li.key(item.id), part).children(
                  h.div
                    .attr("data-slot", "stack")
                    .children(
                      item.title != null
                        ? region.title(h.div, part).children(String(item.title))
                        : null,
                      item.description != null
                        ? region
                            .description(h.div, part)
                            .children(String(item.description))
                        : null
                    ),
                  item.action
                    ? region
                        .action(h.button, action)
                        .attrs({ type: "button", "data-variant": "solid" })
                        .children(
                          button.pending
                            ? "Restoring…"
                            : button.error
                              ? "Retry"
                              : "Undo"
                        )
                    : null
                )
              })
            )
          ),
      })
    ),
})

export { Example }
