import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Popover } from "@ui-sdk/effect/popover"
import { contents } from "@ui-sdk/effect/primitive"
import { Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

const Message = UiSchema.TaggedEnum({ Followed: {} })

const placement = { sideOffset: 8 }

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Message,
  events: Log,
}).make({
  init: () => null,
  update: ($, message) =>
    Message.match(message, { Followed: () => $.emit(log("Followed @kofi")) }),
  view: (h) =>
    Popover(h, {
      props: { openOnHover: true, delay: 200, closeDelay: 150 },
      view: (popover) =>
        contents(h).children(
          popover.trigger(h.button).children("@kofi"),
          popover.present("content", placement)
            ? popover.content(h.div, placement).children(
                popover.present("arrow") ? popover.arrow(h.div) : null,
                popover.title(h.h2).children("Kofi Mensah"),
                popover
                  .description(h.p)
                  .children("Engineering manager, platform team."),
                h.div.attr("data-slot", "row").children(
                  h.button
                    .attrs({
                      type: "button",
                      "data-size": "sm",
                      "data-variant": "solid",
                    })
                    .on("click", () => Message.Followed())
                    .children("Follow")
                )
              )
            : null
        ),
    }),
})

export { Example }
