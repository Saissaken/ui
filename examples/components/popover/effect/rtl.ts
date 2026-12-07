import { Html } from "effect/ui/html"
import { Popover } from "@ui-sdk/effect/popover"
import { contents } from "@ui-sdk/effect/primitive"
import { Schema } from "effect"

const placement = { align: "start", sideOffset: 8 } as const

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    h.div.attr("dir", "rtl").children(
      Popover(h, {
        view: (popover) =>
          contents(h).children(
            popover.trigger(h.button).children("الأبعاد"),
            popover.present("content", placement)
              ? popover
                  .content(h.div, placement)
                  .children(
                    popover.present("arrow") ? popover.arrow(h.div) : null,
                    popover.title(h.h2).children("الأبعاد"),
                    popover.description(h.p).children("اضبط أبعاد الطبقة.")
                  )
              : null
          ),
      })
    ),
})

export { Example }
