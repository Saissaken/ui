import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Checkbox } from "@ui-sdk/effect/checkbox"
import { Dialog } from "@ui-sdk/effect/dialog"
import { contents } from "@ui-sdk/effect/primitive"
import { Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

const topics = [
  { label: "Product updates", checked: true },
  { label: "Security alerts", checked: true },
  { label: "Weekly digest", checked: false },
]

const Message = UiSchema.TaggedEnum({
  Checked: { open: Schema.Boolean },
  ChangedOpen: { open: Schema.Boolean, reason: Schema.String },
  Finished: { open: Schema.Boolean },
})

const CheckIcon = <M>(h: Html.H<M>) =>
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
      Finished: ({ open }) =>
        $.emit(log(open ? "Finished opening" : "Finished closing")),
    }),
  view: (h, open) =>
    h.div.attr("data-slot", "stack").children(
      h.div.attr("data-slot", "controls").children(
        h.label.attr("data-slot", "label").children(
          Checkbox(h, {
            props: { checked: open },
            onEmit: (event) =>
              event._tag === "CheckedChange"
                ? Message.Checked({ open: event.args[0] === true })
                : undefined,
            view: (checkbox) =>
              checkbox
                .root(h.button)
                .children(
                  checkbox.present("indicator")
                    ? checkbox.indicator(h.span).children(CheckIcon(h))
                    : null,
                  checkbox.input(h.input)
                ),
          }),
          "Open"
        )
      ),
      Dialog(h, {
        props: { open },
        onEmit: (event) =>
          event._tag === "OpenChange"
            ? Message.ChangedOpen({
                open: event.args[0],
                reason: event.args[1].reason,
              })
            : event._tag === "OpenChangeComplete"
              ? Message.Finished({ open: event.args[0] })
              : undefined,
        view: (dialog) =>
          contents(h).children(
            dialog.trigger(h.button).children("Notification Settings"),
            dialog.present("backdrop") ? dialog.backdrop(h.div) : null,
            dialog.present("content")
              ? dialog.content(h.div).children(
                  h.div
                    .attr("data-slot", "stack")
                    .children(
                      dialog.title(h.h2).children("Notification settings"),
                      dialog
                        .description(h.p)
                        .children("Choose what we email you about.")
                    ),
                  h.div.attr("data-slot", "stack").children(
                    ...topics.map((topic) =>
                      h.label
                        .key(topic.label)
                        .attr("data-slot", "label")
                        .children(
                          Checkbox(h, {
                            props: { defaultChecked: topic.checked },
                            view: (checkbox) =>
                              checkbox
                                .root(h.button)
                                .children(
                                  checkbox.present("indicator")
                                    ? checkbox
                                        .indicator(h.span)
                                        .children(CheckIcon(h))
                                    : null,
                                  checkbox.input(h.input)
                                ),
                          }),
                          topic.label
                        )
                    )
                  ),
                  h.div
                    .attr("data-slot", "row")
                    .children(
                      dialog
                        .close(h.button)
                        .attr("data-variant", "solid")
                        .children("Done")
                    )
                )
              : null
          ),
      })
    ),
})

export { Example }
