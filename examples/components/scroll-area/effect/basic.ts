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
        area.root(h.div).children(
          area
            .viewport(h.div)
            .attrs({ role: "region", "aria-label": "Tags" })
            .children(
              area
                .content(h.div)
                .children(
                  h.h3("Tags"),
                  h.ul.children(
                    ...tags.map((tag) => h.li.key(tag).children(tag))
                  )
                )
            ),
          area.scrollbar(h.div).children(area.thumb(h.div))
        ),
    }),
})

export { Example }
