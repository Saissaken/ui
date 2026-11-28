import { Html } from "@effect/ui/html"
import { ScrollArea } from "@ui-sdk/effect/scroll-area"
import { Schema } from "effect"

const tags = Array.from(
  { length: 50 },
  (_, index) => `v1.2.0-beta.${50 - index}`
)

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
        area.root(h.section).children(
          area
            .viewport(h.article)
            .attr("aria-label", "Releases")
            .children(
              area
                .content(h.div)
                .children(
                  h.ul.children(
                    ...tags.map((tag) => h.li.key(tag).children(tag))
                  )
                )
            ),
          h.p
            .attrs({ "data-slot": "hint", "aria-hidden": "true" })
            .children(
              area.stateOf("root").atStart
                ? "Scroll for older releases"
                : "More releases below"
            ),
          area.scrollbar(h.div).children(area.thumb(h.div))
        ),
    }),
})

export { Example }
