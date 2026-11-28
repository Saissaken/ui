import { Subscription } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { contents } from "@ui-sdk/effect/primitive"
import { createToaster, ToastRegion } from "@ui-sdk/effect/toast"
import { Effect, Queue, Schema, Stream } from "effect"
import { Log, log } from "../../../shared/effect/log"

const toast = createToaster()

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
            toast("Event created", {
              description: "Friday, June 12 at 10:00 AM",
              action: { label: "Undo", onAction: () => say("Event removed") },
            })
          )
        )
        .children("Create Event"),
      ToastRegion(h, {
        props: { toaster: toast },
        view: (region) =>
          region.region(h.section).children(
            region.list(h.ol).children(
              ...region.stateOf("region").toasts.map(({ toast: item }) => {
                const part = { id: item.id }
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
