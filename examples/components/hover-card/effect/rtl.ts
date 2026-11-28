import { Html } from "@effect/ui/html"
import { HoverCard } from "@ui-sdk/effect/hover-card"
import { contents } from "@ui-sdk/effect/primitive"
import { Schema } from "effect"

const placement = { align: "start", sideOffset: 10 } as const

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    h.div.attr("dir", "rtl").children(
      HoverCard(h, {
        view: (card) =>
          contents(h).children(
            card
              .trigger(h.a)
              .attr("href", "https://example.com/people/hollis")
              .children("هوليس غرانت"),
            card.present("content", placement)
              ? card
                  .content(h.div, placement)
                  .children(
                    card.arrow(h.div),
                    h.p.children("هوليس غرانت"),
                    h.p.children("مهندس تصميم في فريق المدفوعات.")
                  )
              : null
          ),
      })
    ),
})

export { Example }
