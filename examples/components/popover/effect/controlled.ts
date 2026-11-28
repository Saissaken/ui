import { Component, Mount, UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Checkbox } from "@ui-sdk/effect/checkbox"
import { Field } from "@ui-sdk/effect/field"
import { Input } from "@ui-sdk/effect/input"
import { Popover, type PopoverOptions } from "@ui-sdk/effect/popover"
import { contents } from "@ui-sdk/effect/primitive"
import { Effect, Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

let controls: Element | undefined

const KeepControls = Mount.make("KeepControls", {}, (node: Element) =>
  Effect.sync(() => {
    controls = node
    return Component.noop
  })
)

const keepOpenFromControls: PopoverOptions["onOpenChange"] = (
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
      Popover(h, {
        props: { open, onOpenChange: keepOpenFromControls },
        onEmit: (event) =>
          event._tag === "OpenChange"
            ? Message.ChangedOpen({
                open: event.args[0],
                reason: event.args[1].reason,
              })
            : undefined,
        view: (popover) =>
          contents(h).children(
            popover.trigger(h.button).children("Set Status"),
            popover.present("content")
              ? popover.content(h.div).children(
                  popover.title(h.h2).children("Set a status"),
                  popover
                    .description(h.p)
                    .children("Your team sees it next to your name."),
                  Field(h, {
                    view: (field) =>
                      field.root(h.div).children(
                        field.label(h.label).children("Status"),
                        Input(h, {
                          props: { defaultValue: "In a meeting" },
                          view: (input) => input.root(field.control(h.input)),
                        })
                      ),
                  }),
                  h.div
                    .attr("data-slot", "row")
                    .children(
                      popover.close(h.button).children("Cancel"),
                      popover
                        .close(h.button)
                        .attr("data-variant", "solid")
                        .children("Save")
                    )
                )
              : null
          ),
      })
    ),
})

export { Example }
