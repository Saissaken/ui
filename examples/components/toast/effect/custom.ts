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

const icon = <M>(h: Html.H<M>) =>
  h.svg.attrs({
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    "stroke-width": "2",
    "stroke-linecap": "round",
    "stroke-linejoin": "round",
    "aria-hidden": "true",
  })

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
            toast({
              title: "Hollis Grant",
              description: "Can you review the draft?",
              data: { initials: "HG" },
              action: {
                label: "Reply",
                onAction: () => say("Replying to Hollis Grant"),
              },
            })
          )
        )
        .children("New Message"),
      ToastRegion(h, {
        props: { toaster: toast, label: "Messages" },
        view: (region) =>
          region.region(h.section).children(
            region.list(h.ol).children(
              ...region.stateOf("region").toasts.map(({ toast: item }) => {
                const part = { id: item.id }
                const state = region.stateOf("root", part)
                const hidden =
                  state.leaving || (!state.expanded && state.index > 0)
                return region
                  .root(h.li.key(item.id), part)
                  .attr("inert", hidden ? "" : undefined)
                  .children(
                    h.span
                      .attr("data-slot", "media")
                      .children((item.data as { initials: string }).initials),
                    h.div
                      .attr("data-slot", "stack")
                      .children(
                        item.title != null
                          ? region
                              .title(h.div, part)
                              .children(String(item.title))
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
                      : null,
                    region
                      .close(h.button, {
                        id: `${item.id}-close`,
                        toast: item.id,
                      })
                      .attrs({ type: "button", "aria-label": "Close" })
                      .children(
                        icon(h).children(
                          h.path.attr("d", "M18 6 6 18"),
                          h.path.attr("d", "m6 6 12 12")
                        )
                      )
                  )
              })
            )
          ),
      })
    ),
})

export { Example }
