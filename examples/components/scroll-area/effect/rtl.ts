import { Html } from "@effect/ui/html"
import { ScrollArea } from "@ui-sdk/effect/scroll-area"
import { Schema } from "effect"

const tags = Array.from({ length: 40 }, (_, index) => `وسم ${index + 1}`)

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    h.div.attr("dir", "rtl").children(
      ScrollArea(h, {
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
                      h.h4("الوسوم"),
                      ...tags.map((tag) => h.div.key(tag).children(tag))
                    )
                ),
              area.scrollbar(h.div).children(area.thumb(h.div))
            ),
      })
    ),
})

export { Example }
