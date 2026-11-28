import { Subscription } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { contents } from "@ui-sdk/effect/primitive"
import { createToaster, ToastRegion } from "@ui-sdk/effect/toast"
import { Effect, Queue, Schema, Stream } from "effect"
import { Log, log } from "../../../shared/effect/log"

const toast = createToaster()

let timer: ReturnType<typeof setInterval> | undefined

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
          clearInterval(timer)
          toast.dismiss()
        })
    )
  )
)

function upload() {
  clearInterval(timer)
  const id = toast.loading("Uploading report.pdf… 0%", { id: "upload" })
  let progress = 0
  timer = setInterval(() => {
    progress += 20
    const done = progress >= 100
    const open = toast.update(
      id,
      done
        ? { title: "Report uploaded", type: "success" }
        : { title: `Uploading report.pdf… ${progress}%` }
    )
    if (!open) {
      say("Upload canceled")
    }
    if (done || !open) {
      clearInterval(timer)
    }
  }, 700)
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

const LoadingIcon = <M>(h: Html.H<M>) =>
  icon(h, "loading").children(h.path.attr("d", "M21 12a9 9 0 1 1-6.219-8.56"))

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
      h.div.attr("data-slot", "row").children(
        h.button
          .on("click", () => {
            upload()
            return undefined
          })
          .children("Upload Report"),
        h.button
          .on("click", () => {
            toast.dismiss("upload")
            return undefined
          })
          .children("Cancel Upload"),
        h.button
          .on("click", () => {
            toast.dismiss()
            return undefined
          })
          .children("Dismiss All")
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
