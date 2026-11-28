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

function upload() {
  return new Promise((resolve) => setTimeout(resolve, 2000))
}

const icon = <M>(h: Html.H<M>, show: string) =>
  h.svg.attrs({
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    "stroke-width": "2",
    "stroke-linecap": "round",
    "stroke-linejoin": "round",
    "data-show": show,
    "aria-hidden": "true",
  })

const SuccessIcon = <M>(h: Html.H<M>) =>
  icon(h, "success").children(
    h.circle.attrs({ cx: "12", cy: "12", r: "10" }),
    h.path.attr("d", "m16 9-5.5 5.5L8 12")
  )

const InfoIcon = <M>(h: Html.H<M>) =>
  icon(h, "info").children(
    h.circle.attrs({ cx: "12", cy: "12", r: "10" }),
    h.path.attr("d", "M12 16v-4"),
    h.path.attr("d", "M12 8h.01")
  )

const WarningIcon = <M>(h: Html.H<M>) =>
  icon(h, "warning").children(
    h.path.attr(
      "d",
      "m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"
    ),
    h.path.attr("d", "M12 9v4"),
    h.path.attr("d", "M12 17h.01")
  )

const ErrorIcon = <M>(h: Html.H<M>) =>
  icon(h, "error").children(
    h.path.attr("d", "m15 9-6 6"),
    h.path.attr(
      "d",
      "M2.586 16.726A2 2 0 0 1 2 15.312V8.688a2 2 0 0 1 .586-1.414l4.688-4.688A2 2 0 0 1 8.688 2h6.624a2 2 0 0 1 1.414.586l4.688 4.688A2 2 0 0 1 22 8.688v6.624a2 2 0 0 1-.586 1.414l-4.688 4.688a2 2 0 0 1-1.414.586H8.688a2 2 0 0 1-1.414-.586z"
    ),
    h.path.attr("d", "m9 9 6 6")
  )

const LoadingIcon = <M>(h: Html.H<M>) =>
  icon(h, "loading").children(h.path.attr("d", "M21 12a9 9 0 1 1-6.219-8.56"))

const buttons = [
  { label: "Default", show: () => toast("Event created") },
  { label: "Success", show: () => toast.success("Changes saved") },
  { label: "Info", show: () => toast.info("A new version is available") },
  { label: "Warning", show: () => toast.warning("Storage is almost full") },
  { label: "Error", show: () => toast.error("Couldn't save changes") },
  {
    label: "Loading",
    show: () =>
      toast.promise(upload, {
        loading: "Uploading photos…",
        success: "Photos uploaded",
        error: "Upload failed",
      }),
  },
]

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
        ...buttons.map((button) =>
          h.button
            .key(button.label)
            .on("click", () => {
              button.show()
              return undefined
            })
            .children(button.label)
        )
      ),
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
                    SuccessIcon(h),
                    InfoIcon(h),
                    WarningIcon(h),
                    ErrorIcon(h),
                    LoadingIcon(h),
                    item.title != null
                      ? region.title(h.div, part).children(String(item.title))
                      : null
                  )
              })
            )
          ),
      })
    ),
})

export { Example }
