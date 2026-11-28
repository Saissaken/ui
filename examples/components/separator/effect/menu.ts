import { Html } from "@effect/ui/html"
import { Separator } from "@ui-sdk/effect/separator"
import { Schema } from "effect"

const stats = [
  { value: "24", label: "Projects" },
  { value: "1,280", label: "Followers" },
  { value: "312", label: "Following" },
]

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    h.div.attr("data-slot", "row").children(
      ...stats.flatMap((stat, index) => [
        ...(index > 0
          ? [
              Separator(h, {
                key: `separator-${stat.label}`,
                props: { orientation: "vertical" },
                view: (separator) => separator.root(h.div),
              }),
            ]
          : []),
        h.div
          .key(stat.label)
          .attr("data-slot", "stack")
          .children(
            h.span(stat.value),
            h.span.attr("data-slot", "hint").children(stat.label)
          ),
      ])
    ),
})

export { Example }
