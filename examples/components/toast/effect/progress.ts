import { Subscription } from "effect/ui"
import { Html } from "effect/ui/html"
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
        .on("click", () => {
          toast("Changes saved")
          return undefined
        })
        .children("Save Changes"),
      ToastRegion(h, {
        props: { toaster: toast },
        view: (region) =>
          region.region(h.section).children(
            region.list(h.ol).children(
              ...region.stateOf("region").toasts.map(({ toast: item }) => {
                const part = { id: item.id }
                return region
                  .root(h.li.key(item.id), part)
                  .children(
                    region.title(h.div, part).children(String(item.title)),
                    region.present("progress", part)
                      ? region.progress(h.div, part)
                      : null
                  )
              })
            )
          ),
      })
    ),
})

export { Example }
