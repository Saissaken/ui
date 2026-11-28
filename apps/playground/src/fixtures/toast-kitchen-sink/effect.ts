import { Subscription, UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { ToastRegion } from "@ui-sdk/effect/toast"
import { Schema } from "effect"
import { mountEffect } from "../../effect/mount"
import { classes, createShell } from "./shell"

const RegionOptions = Schema.Struct({
  side: Schema.Literals(["top", "bottom"]),
  align: Schema.Literals(["start", "center", "end"]),
  maxVisible: Schema.Number,
  expanded: Schema.Boolean,
  shortcut: Schema.NullOr(Schema.String),
})

const RegionMessage = UiSchema.TaggedEnum({
  Changed: { options: RegionOptions },
})
type RegionMessage = typeof RegionMessage.Type

function mount(root: HTMLElement) {
  const shell = createShell(root)
  // The controls' options, as messages, while the region is in the page.
  let changed: (() => void) | undefined
  shell.onChange(() => changed?.())

  const Region = Html.component({
    name: "Region",
    model: RegionOptions,
    message: RegionMessage,
  }).make({
    init: () => shell.options(),
    update: (_$, message) =>
      RegionMessage.match(message, { Changed: ({ options }) => options }),
    subscriptions: () => [
      Subscription.direct<null, RegionMessage>(
        "options",
        undefined,
        null,
        (_context, { emit }) => {
          changed = () =>
            emit(RegionMessage.Changed({ options: shell.options() }))
          return () => {
            changed = undefined
          }
        }
      ),
    ],
    view: (h, options) =>
      ToastRegion(h, {
        props: { ...options, toaster: shell.toast },
        view: (region) =>
          region
            .region(h.section)
            .class(classes.region)
            .children(
              region.list(h.ol).children(
                ...region.stateOf("region").toasts.map(({ toast }) => {
                  const part = { id: toast.id }
                  const action = { id: `${toast.id}-action`, toast: toast.id }
                  const state = region.stateOf("action", action)
                  return region
                    .root(h.li.key(toast.id), part)
                    .class(classes.toast)
                    .children(
                      h.div
                        .class(classes.content)
                        .children(
                          toast.title != null
                            ? region
                                .title(h.div, part)
                                .class(classes.title)
                                .children(String(toast.title))
                            : null,
                          toast.description != null
                            ? region
                                .description(h.div, part)
                                .class(classes.description)
                                .children(String(toast.description))
                            : null
                        ),
                      toast.action
                        ? region
                            .action(h.button, action)
                            .attr("type", "button")
                            .class(classes.action)
                            .children(
                              state.pending
                                ? "…"
                                : state.error
                                  ? "Retry"
                                  : String(toast.action.label)
                            )
                        : null,
                      toast.cancel
                        ? region
                            .close(h.button, {
                              id: `${toast.id}-cancel`,
                              toast: toast.id,
                              action: toast.cancel.onCancel,
                            })
                            .attr("type", "button")
                            .class(classes.close)
                            .children(String(toast.cancel.label))
                        : null,
                      region
                        .close(h.button, {
                          id: `${toast.id}-close`,
                          toast: toast.id,
                        })
                        .attrs({ type: "button", "aria-label": "Close" })
                        .class(classes.close)
                        .children("×")
                    )
                })
              )
            ),
      }),
  })
  void mountEffect(Region, shell.slot)
}

export { mount }
