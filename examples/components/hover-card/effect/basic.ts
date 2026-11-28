import { Html } from "@effect/ui/html"
import { HoverCard } from "@ui-sdk/effect/hover-card"
import { contents } from "@ui-sdk/effect/primitive"
import { Schema } from "effect"

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    HoverCard(h, {
      view: (card) =>
        contents(h).children(
          card
            .trigger(h.a)
            .attr("href", "https://example.com/people/hollis")
            .children("@hollis"),
          card.present("content")
            ? card.content(h.div).children(
                h.div.attr("data-slot", "row").children(
                  h.span
                    .attrs({
                      "data-slot": "initials",
                      "aria-hidden": "true",
                    })
                    .children("HG"),
                  h.div
                    .attr("data-slot", "stack")
                    .children(
                      h.p.children("Hollis Grant"),
                      h.p.children(
                        "Design engineer on the payments team. Writes about forms and motion."
                      ),
                      h.p
                        .attr("data-slot", "hint")
                        .children("Joined March 2021")
                    )
                )
              )
            : null
        ),
    }),
})

export { Example }
