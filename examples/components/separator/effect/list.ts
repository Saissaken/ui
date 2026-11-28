import { Html } from "@effect/ui/html"
import { Separator } from "@ui-sdk/effect/separator"
import { Schema } from "effect"

const details = [
  { term: "Plan", value: "Pro" },
  { term: "Seats", value: "8 of 10" },
  { term: "Renews", value: "December 1, 2026" },
]

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    h.div.attr("data-slot", "stack").children(
      ...details.flatMap((detail, index) => [
        ...(index > 0
          ? [
              Separator(h, {
                key: `separator-${detail.term}`,
                view: (separator) => separator.root(h.div),
              }),
            ]
          : []),
        h.dl.key(detail.term).children(h.dt(detail.term), h.dd(detail.value)),
      ])
    ),
})

export { Example }
