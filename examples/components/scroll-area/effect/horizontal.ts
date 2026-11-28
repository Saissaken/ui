import { Html } from "@effect/ui/html"
import { ScrollArea } from "@ui-sdk/effect/scroll-area"
import { Schema } from "effect"

const swatches = [
  { name: "Sand", color: "#e6d8bf" },
  { name: "Clay", color: "#c98b6b" },
  { name: "Rust", color: "#a4502f" },
  { name: "Moss", color: "#7d8b5a" },
  { name: "Sage", color: "#b5c2a3" },
  { name: "Fog", color: "#c9d1d6" },
  { name: "Slate", color: "#5b6b78" },
  { name: "Ink", color: "#2b2f36" },
]

const horizontal = { orientation: "horizontal" } as const

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    ScrollArea(h, {
      props: { type: "auto" },
      view: (area) =>
        area.root(h.div).children(
          area
            .viewport(h.div)
            .attrs({ role: "region", "aria-label": "Palette" })
            .children(
              area
                .content(h.div)
                .children(
                  h.ul.children(
                    ...swatches.map((swatch) =>
                      h.li
                        .key(swatch.name)
                        .children(
                          h.div
                            .attr("data-slot", "swatch")
                            .style({ background: swatch.color }),
                          swatch.name
                        )
                    )
                  )
                )
            ),
          area
            .scrollbar(h.div, horizontal)
            .children(area.thumb(h.div, horizontal))
        ),
    }),
})

export { Example }
