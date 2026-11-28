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

let attempts = 0

function save() {
  const succeeds = ++attempts % 2 === 1
  return new Promise<void>((resolve, reject) =>
    setTimeout(
      () => (succeeds ? resolve() : reject(new Error("Network error"))),
      1500
    )
  )
}

function saveChanges() {
  toast.promise(save, {
    loading: "Saving changes…",
    success: "Changes saved",
    error: {
      title: "Couldn't save changes",
      description: "Check your connection and try again.",
      action: { label: "Retry", onAction: saveChanges },
    },
  })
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
        .on("click", () => {
          saveChanges()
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
