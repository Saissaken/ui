import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import {
  Collapsible,
  createCollapsibleController,
} from "@ui-sdk/effect/collapsible"
import { Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

const recoveryCodes = ["7KQ2-M9XD", "P4TR-8HZC", "W3NB-6JUE", "C5YF-2LSA"]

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

const collapsible = createCollapsibleController()

const Message = UiSchema.TaggedEnum({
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
      ChangedOpen: ({ open, reason }) =>
        $.set(open).emit(log(`${open ? "Opened" : "Closed"} (${reason})`)),
    }),
  view: (h, open) =>
    h.div.attr("data-slot", "stack").children(
      h.div.attr("data-slot", "controls").children(
        h.button
          .attr("type", "button")
          .on("click", () => {
            collapsible.toggle()
            return undefined
          })
          .children("Toggle")
      ),
      Collapsible(h, {
        props: { open, controller: collapsible },
        onEmit: (event) =>
          event._tag === "OpenChange"
            ? Message.ChangedOpen({
                open: event.args[0],
                reason: event.args[1].reason,
              })
            : undefined,
        view: (codes) =>
          codes
            .root(h.div)
            .attr("data-variant", "card")
            .children(
              codes
                .trigger(h.button)
                .children(
                  h.span
                    .attr("data-slot", "stack")
                    .children(
                      h.span("Recovery codes"),
                      h.span
                        .attr("data-slot", "hint")
                        .children("Each code signs you in once")
                    ),
                  chevron(h)
                ),
              codes.present("panel")
                ? codes.panel(h.div).children(
                    h.div.attr("data-slot", "stack").children(
                      h.ul.children(
                        ...recoveryCodes.map((code) =>
                          h.li.key(code).children(code)
                        )
                      ),
                      h.button
                        .attr("type", "button")
                        .on("click", () => {
                          collapsible.close()
                          return undefined
                        })
                        .children("Done")
                    )
                  )
                : null
            ),
      })
    ),
})

export { Example }
