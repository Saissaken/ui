import { Subscription } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { registerShortcut } from "@ui-sdk/effect/shortcuts"
import { createToolbarController, Toolbar } from "@ui-sdk/effect/toolbar"
import { Effect, Schema, Stream } from "effect"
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

const Bold = <M>(h: Html.H<M>) =>
  icon(h).children(
    h.path.attr(
      "d",
      "M6 12h9a4 4 0 0 1 0 8H7a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h7a4 4 0 0 1 0 8"
    )
  )

const Italic = <M>(h: Html.H<M>) =>
  icon(h).children(
    h.line.attrs({ x1: "19", x2: "10", y1: "4", y2: "4" }),
    h.line.attrs({ x1: "14", x2: "5", y1: "20", y2: "20" }),
    h.line.attrs({ x1: "15", x2: "9", y1: "4", y2: "20" })
  )

const Link = <M>(h: Html.H<M>) =>
  icon(h).children(
    h.path.attr(
      "d",
      "M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"
    ),
    h.path.attr(
      "d",
      "M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"
    )
  )

const actions = [
  { label: "Bold", icon: Bold },
  { label: "Italic", icon: Italic },
  { label: "Insert link", icon: Link },
]

const toolbar = createToolbarController()

const focusShortcut = Subscription.make(
  "focus-toolbar",
  Stream.callback<typeof Log.Type>(() =>
    Effect.acquireRelease(
      Effect.sync(() =>
        registerShortcut("alt+f10", () => toolbar.focus(), {
          allowInInput: true,
        })
      ),
      (unregister) => Effect.sync(unregister)
    )
  )
)

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Log,
  events: Log,
}).make({
  init: () => null,
  update: ($, message) => $.emit(message),
  subscriptions: () => [focusShortcut],
  view: (h) =>
    h.div.attr("data-slot", "stack").children(
      h.div.attr("data-slot", "controls").children(
        h.button
          .attr("type", "button")
          .on("click", () => {
            toolbar.focus()
            return undefined
          })
          .children("Focus Toolbar")
      ),
      Toolbar(h, {
        props: { controller: toolbar },
        view: (formatting) =>
          formatting
            .root(h.div)
            .attr("aria-label", "Notes formatting")
            .children(
              ...actions.map((action) =>
                formatting
                  .button(h.button.key(action.label))
                  .attr("aria-label", action.label)
                  .on("click", () => log(action.label))
                  .children(action.icon(h))
              )
            ),
      }),
      h.textarea.attrs({
        "aria-label": "Notes",
        placeholder: "Type, then press Alt+F10",
      })
    ),
})

export { Example }
