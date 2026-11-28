import { Subscription, UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { registerShortcut } from "@ui-sdk/effect/shortcuts"
import { contents } from "@ui-sdk/effect/primitive"
import { Tooltip } from "@ui-sdk/effect/tooltip"
import { Effect, Queue, Schema, Stream } from "effect"
import { Log, log } from "../../../shared/effect/log"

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

const Message = UiSchema.TaggedEnum({ Logged: { text: Schema.String } })

const shortcuts = Subscription.make(
  "shortcuts",
  Stream.callback<typeof Message.Type>((queue) =>
    Effect.acquireRelease(
      Effect.sync(() => {
        const offSave = registerShortcut("mod+s", () =>
          Queue.offerUnsafe(queue, Message.Logged({ text: "Saved" }))
        )
        const offShare = registerShortcut("mod+shift+e", () =>
          Queue.offerUnsafe(queue, Message.Logged({ text: "Shared" }))
        )
        return () => {
          offSave()
          offShare()
        }
      }),
      (off) => Effect.sync(off)
    )
  )
)

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Message,
  events: Log,
}).make({
  init: () => null,
  update: ($, message) =>
    Message.match(message, { Logged: ({ text }) => $.emit(log(text)) }),
  subscriptions: () => [shortcuts],
  view: (h) =>
    h.div.attr("data-slot", "row").children(
      Tooltip(h, {
        key: "save",
        props: { shortcut: "mod+s" },
        view: (tooltip) =>
          contents(h).children(
            tooltip
              .trigger(h.button)
              .attr("aria-label", "Save")
              .on("click", () => Message.Logged({ text: "Saved" }))
              .children(
                icon(h).children(
                  h.path.attr(
                    "d",
                    "M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"
                  ),
                  h.path.attr("d", "M17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7"),
                  h.path.attr("d", "M7 3v4a1 1 0 0 0 1 1h7")
                )
              ),
            tooltip.present("content")
              ? tooltip
                  .content(h.div)
                  .children(
                    "Save",
                    tooltip
                      .shortcut(h.kbd)
                      .children(tooltip.stateOf("shortcut").text)
                  )
              : null
          ),
      }),
      Tooltip(h, {
        key: "share",
        props: { shortcut: "mod+shift+e" },
        view: (tooltip) =>
          contents(h).children(
            tooltip
              .trigger(h.button)
              .on("click", () => Message.Logged({ text: "Shared" }))
              .children("Share"),
            tooltip.present("content")
              ? tooltip
                  .content(h.div)
                  .children(
                    "Share with your team",
                    tooltip
                      .shortcut(h.kbd)
                      .children(tooltip.stateOf("shortcut").text)
                  )
              : null
          ),
      })
    ),
})

export { Example }
