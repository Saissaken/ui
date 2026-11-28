import { Html } from "@effect/ui/html"
import { ScrollArea } from "@ui-sdk/effect/scroll-area"
import { Schema } from "effect"

const delays = [
  { value: 0, label: "No delay" },
  { value: 2000, label: "2000 ms delay" },
]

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
      ...delays.map((delay) =>
        h.div
          .key(delay.label)
          .attr("data-slot", "stack")
          .children(
            h.span.attr("data-slot", "hint").children(delay.label),
            ScrollArea(h, {
              key: delay.label,
              props: { type: "scroll", scrollHideDelay: delay.value },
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
