import { Component, Mount, UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Checkbox } from "@ui-sdk/effect/checkbox"
import { contents } from "@ui-sdk/effect/primitive"
import { Tooltip, type TooltipOptions } from "@ui-sdk/effect/tooltip"
import { Effect, Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

let controls: Element | undefined

const KeepControls = Mount.make("KeepControls", {}, (node: Element) =>
  Effect.sync(() => {
    controls = node
    return Component.noop
  })
)

const keepOpenFromControls: TooltipOptions["onOpenChange"] = (
  _open,
  details
) => {
  const target = details.event?.target
  const inControls = target instanceof Node && controls?.contains(target)
  if (inControls && details.reason !== "escape-key") {
    details.cancel()
  }
}

const Message = UiSchema.TaggedEnum({
  Checked: { open: Schema.Boolean },
  ChangedOpen: { open: Schema.Boolean, reason: Schema.String },
})

const Example = Html.component({
  name: "Example",
  model: Schema.Boolean,
  message: Message,
  events: Log,
}).make({
  init: () => false,
  update: ($, message) =>
    Message.match(message, {
      Checked: ({ open }) => $.set(open),
      ChangedOpen: ({ open, reason }) =>
        $.set(open).emit(log(`${open ? "Opened" : "Closed"} (${reason})`)),
    }),
  view: (h, open) =>
    h.div.attr("data-slot", "stack").children(
      h.div
        .attr("data-slot", "controls")
        .onMount(KeepControls())
        .children(
          h.label.attr("data-slot", "label").children(
            Checkbox(h, {
              props: { checked: open },
              onEmit: (event) =>
                event._tag === "CheckedChange"
                  ? Message.Checked({ open: event.args[0] === true })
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
            "Open"
          )
        ),
      Tooltip(h, {
        props: { open, onOpenChange: keepOpenFromControls },
        onEmit: (event) =>
          event._tag === "OpenChange"
            ? Message.ChangedOpen({
                open: event.args[0],
                reason: event.args[1].reason,
              })
            : undefined,
        view: (tooltip) =>
          contents(h).children(
            tooltip.trigger(h.button).children("Export"),
            tooltip.present("content")
              ? tooltip.content(h.div).children("Download as CSV")
              : null
          ),
      })
    ),
})

export { Example }
