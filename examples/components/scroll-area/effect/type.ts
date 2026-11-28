import { Html } from "@effect/ui/html"
import { ScrollArea, type ScrollAreaType } from "@ui-sdk/effect/scroll-area"
import { Schema } from "effect"

const types: ScrollAreaType[] = ["hover", "scroll", "auto", "always"]

const tags = Array.from(
  { length: 20 },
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
    h.div.attr("data-slot", "grid").children(
      ...types.map((type) =>
        h.div
          .key(type)
          .attr("data-slot", "stack")
          .children(
            h.code(`type="${type}"`),
            ScrollArea(h, {
              key: type,
              props: { type },
              view: (area) =>
                area
                  .root(h.div)
                  .children(
                    area
                      .viewport(h.div)
                      .children(
                        area
                          .content(h.div)
                          .children(
                            h.ul.children(
                              ...tags.map((tag) => h.li.key(tag).children(tag))
                            )
                          )
                      ),
                    area.scrollbar(h.div).children(area.thumb(h.div))
                  ),
            })
          )
      )
    ),
})

export { Example }
