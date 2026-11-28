import { Html } from "@effect/ui/html"
import { Separator } from "@ui-sdk/effect/separator"
import { Schema } from "effect"

const links = ["Privacy", "Terms", "Cookies"]

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    h.nav.attrs({ "aria-label": "Legal", "data-slot": "row" }).children(
      ...links.flatMap((link, index) => [
        ...(index > 0
          ? [
              Separator(h, {
                key: `separator-${link}`,
                props: { orientation: "vertical" },
                view: (separator) => separator.root(h.div),
              }),
            ]
          : []),
        h.a.key(link).attr("href", "#").children(link),
      ])
    ),
})

export { Example }
