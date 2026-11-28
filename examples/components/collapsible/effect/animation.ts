import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Collapsible } from "@ui-sdk/effect/collapsible"
import { Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

const notes = [
  "Search now matches file contents, not only names.",
  "Shared links remember the folder they were opened from.",
  "Uploads resume after the connection drops.",
]

const chevron = <M>(h: Html.H<M>) =>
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
    .children(h.path.attr("d", "m6 9 6 6 6-6"))

const Message = UiSchema.TaggedEnum({
  FinishedChange: { open: Schema.Boolean },
})

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Message,
  events: Log,
}).make({
  init: () => null,
  update: ($, message) =>
    Message.match(message, {
      FinishedChange: ({ open }) =>
        $.emit(log(open ? "Finished opening" : "Finished closing")),
    }),
  view: (h) =>
    Collapsible(h, {
      onEmit: (event) =>
        event._tag === "OpenChangeComplete"
          ? Message.FinishedChange({ open: event.args[0] })
          : undefined,
      view: (collapsible) =>
        collapsible
          .root(h.div)
          .attr("data-variant", "card")
          .children(
            collapsible
              .trigger(h.button)
              .children(
                h.span
                  .attr("data-slot", "stack")
                  .children(
                    h.span("Release notes"),
                    h.span
                      .attr("data-slot", "hint")
                      .children("Version 2.4, released October 28")
                  ),
                chevron(h)
              ),
            collapsible.present("panel")
              ? collapsible
                  .panel(h.div)
                  .children(
                    h.ul.children(
                      ...notes.map((note) => h.li.key(note).children(note))
                    )
                  )
              : null
          ),
    }),
})

export { Example }
