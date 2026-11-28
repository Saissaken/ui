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
      h.div.attr("data-slot", "row").children(
        h.button
          .on(
            "click",
            show(() => toast("Link copied", { duration: 1000 }))
          )
          .children("1 Second"),
        h.button
          .on(
            "click",
            show(() => toast("Changes saved"))
          )
          .children("5 Seconds"),
        h.button
          .on(
            "click",
            show(() =>
              toast("Your session expires in 5 minutes", {
                duration: Infinity,
                dismissible: false,
                cancel: { label: "Got It" },
              })
            )
          )
          .children("Until Dismissed")
      ),
      ToastRegion(h, {
        props: { toaster: toast },
        view: (region) =>
          region.region(h.section).children(
            region.list(h.ol).children(
              ...region.stateOf("region").toasts.map(({ toast: item }) => {
                const part = { id: item.id }
                return region.root(h.li.key(item.id), part).children(
                  item.title != null
                    ? region.title(h.div, part).children(String(item.title))
                    : null,
                  item.cancel
                    ? region
                        .close(h.button, {
                          id: `${item.id}-close`,
                          toast: item.id,
                          action: item.cancel.onCancel,
                        })
                        .attrs({ type: "button", "data-variant": "solid" })
                        .children(String(item.cancel.label))
                    : null
                )
              })
            )
          ),
      })
    ),
})

export { Example }
