import { Html } from "@effect/ui/html"
import { ScrollArea } from "@ui-sdk/effect/scroll-area"
import { Schema } from "effect"

const messages = [
  { from: "Hollis Grant", subject: "Launch checklist for Thursday" },
  { from: "Inès Moreau", subject: "Updated pricing page copy" },
  { from: "Kofi Mensah", subject: "Design review notes" },
  { from: "Wren Takahashi", subject: "Q4 roadmap draft" },
  { from: "Tomasz Wójcik", subject: "Re: Staging deploy failed" },
  { from: "Hollis Grant", subject: "Invoices for October" },
  { from: "Inès Moreau", subject: "Customer interview recordings" },
  { from: "Kofi Mensah", subject: "New icons for the dashboard" },
  { from: "Wren Takahashi", subject: "Offsite agenda" },
  { from: "Tomasz Wójcik", subject: "Database migration plan" },
]

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    ScrollArea(h, {
      view: (area) =>
        area.root(h.div).children(
          area
            .viewport(h.div)
            .attrs({ role: "region", "aria-label": "Inbox" })
            .children(
              area
                .content(h.div)
                .children(
                  h.ul.children(
                    ...messages.map((message) =>
                      h.li
                        .key(message.subject)
                        .children(
                          message.from,
                          h.span
                            .attr("data-slot", "hint")
                            .children(message.subject)
                        )
                    )
                  )
                )
            )
        ),
    }),
})

export { Example }
