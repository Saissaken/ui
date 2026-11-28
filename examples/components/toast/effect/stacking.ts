import { Subscription, UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Checkbox } from "@ui-sdk/effect/checkbox"
import { createToaster, ToastRegion } from "@ui-sdk/effect/toast"
import { Effect, Schema, Stream } from "effect"

const notifications = [
  { title: "Event created", description: "Friday, June 12 at 10:00 AM" },
  { title: "Message sent" },
  {
    title: "Hollis Grant joined",
    description: "They can now edit the Launch plan and see its comments.",
  },
  { title: "Changes saved" },
  { title: "Invoice sent", description: "Inès Moreau · $240.00" },
  { title: "Photos uploaded", description: "12 photos added to Summer trip" },
]

const toast = createToaster()

let count = 0

const DismissOnLeave = Subscription.make(
  "dismiss-on-leave",
  Stream.callback<never>(() =>
    Effect.acquireRelease(Effect.void, () => Effect.sync(() => toast.dismiss()))
  )
)

const Message = UiSchema.TaggedEnum({ Expanded: { expanded: Schema.Boolean } })

const Example = Html.component({
  name: "Example",
  model: Schema.Boolean,
  message: Message,
}).make({
  init: () => false,
  update: ($, message) =>
    Message.match(message, { Expanded: ({ expanded }) => $.set(expanded) }),
  subscriptions: () => [DismissOnLeave],
  view: (h, expanded) =>
    h.div.attr("data-slot", "stack").children(
      h.div.attr("data-slot", "controls").children(
        h.label.attr("data-slot", "label").children(
          Checkbox(h, {
            props: { checked: expanded },
            onEmit: (event) =>
              event._tag === "CheckedChange"
                ? Message.Expanded({ expanded: event.args[0] === true })
                : undefined,
            view: (checkbox) =>
              checkbox.root(h.button).children(
                checkbox.present("indicator")
                  ? checkbox.indicator(h.span).children(
                      h.svg
                        .attrs({
                          viewBox: "0 0 24 24",
                          fill: "none",
                          stroke: "currentColor",
                          "stroke-width": "2",
                          "stroke-linecap": "round",
                          "stroke-linejoin": "round",
                          "aria-hidden": "true",
                        })
                        .children(h.path.attr("d", "M20 6 9 17l-5-5"))
                    )
                  : null,
                checkbox.input(h.input)
              ),
          }),
          "Always expanded"
        )
      ),
      h.button
        .on("click", () => {
          toast(notifications[count++ % notifications.length]!)
          return undefined
        })
        .children("Add Toast"),
      ToastRegion(h, {
        props: { toaster: toast, maxVisible: 4, expanded },
        view: (region) =>
          region.region(h.section).children(
            region.list(h.ol).children(
              ...region.stateOf("region").toasts.map(({ toast: item }) => {
                const part = { id: item.id }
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
                      )
                  )
              })
            )
          ),
      })
    ),
})

export { Example }
