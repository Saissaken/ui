import { Html } from "@effect/ui/html"
import { contents } from "@ui-sdk/effect/primitive"
import { Tooltip } from "@ui-sdk/effect/tooltip"
import { Schema } from "effect"

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    Tooltip(h, {
      view: (tooltip) =>
        contents(h).children(
          tooltip
            .trigger(h.a)
            .attrs({
              "data-variant": "link",
              href: "https://example.com/changelog",
            })
            .children("Changelog"),
          tooltip.present("content")
            ? tooltip.content(h.div).children("See what's new in 2.0")
            : null
        ),
    }),
})

export { Example }
