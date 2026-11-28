import { Subscription } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { contents } from "@ui-sdk/effect/primitive"
import { createToaster, ToastRegion } from "@ui-sdk/effect/toast"
import { Effect, Schema, Stream } from "effect"

const toast = createToaster()

const DismissOnLeave = Subscription.make(
  "dismiss-on-leave",
  Stream.callback<never>(() =>
    Effect.acquireRelease(Effect.void, () => Effect.sync(() => toast.dismiss()))
  )
)

const show = (open: () => unknown) => () => {
  open()
  return undefined
}

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  subscriptions: () => [DismissOnLeave],
  view: (h) =>
    contents(h).children(
      h.button
        .on(
          "click",
          show(() =>
            toast("Invoice sent", {
              description: "Hollis Grant · $240.00",
              action: { label: "View", href: "#" },
            })
          )
        )
        .children("Send Invoice"),
      ToastRegion(h, {
        props: { toaster: toast },
        view: (region) =>
          region.region(h.section).children(
            region.list(h.ol).children(
              ...region.stateOf("region").toasts.map(({ toast: item }) => {
                const part = { id: item.id }
                const action = { id: `${item.id}-action`, toast: item.id }
                const href = item.action?.href
                return region
                  .root(h.li.key(item.id), part)
                  .children(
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
                      ? (href
                          ? region.action(h.a, action).attr("href", href)
                          : region
                              .action(h.button, action)
                              .attr("type", "button")
                        )
                          .attr("data-variant", "solid")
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
