import { Html } from "@effect/ui/html"
import { Separator } from "@ui-sdk/effect/separator"
import { Schema } from "effect"

const links = ["الملف الشخصي", "الفوترة", "الإعدادات"]

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    h.div.attrs({ "data-slot": "stack", dir: "rtl" }).children(
      h.div
        .attr("data-slot", "stack")
        .children(
          h.h3("الحساب"),
          h.p.attr("data-slot", "hint").children("إدارة ملفك الشخصي وتفضيلاتك.")
        ),
      Separator(h, {
        key: "horizontal",
        view: (separator) => separator.root(h.div),
      }),
      h.div.attr("data-slot", "row").children(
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
          h.span.key(link).children(link),
        ])
      )
    ),
})

export { Example }
