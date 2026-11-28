import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import {
  createScrollAreaController,
  ScrollArea,
} from "@ui-sdk/effect/scroll-area"
import { Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

const tags = Array.from(
  { length: 50 },
  (_, index) => `v1.2.0-beta.${50 - index}`
)

const controller = createScrollAreaController()

const Edge = Schema.NullOr(Schema.Literals(["start", "end"]))

const Message = UiSchema.TaggedEnum({
  Scrolled: { edge: Edge },
})

const Example = Html.component({
  name: "Example",
  model: Edge,
  message: Message,
  events: Log,
}).make({
  init: () => "start" as const,
  update: ($, message) =>
    Message.match(message, {
      Scrolled: ({ edge }) =>
        edge && edge !== $.model
          ? $.set(edge).emit(log(`At the ${edge}`))
          : $.set(edge),
    }),
  view: (h) =>
    h.div.attr("data-slot", "stack").children(
      h.div.attr("data-slot", "controls").children(
        h.button
          .attr("type", "button")
          .on("click", () => {
            controller.scrollToStart({ behavior: "smooth" })
            return undefined
          })
          .children("Back to Top"),
        h.button
          .attr("type", "button")
          .on("click", () => {
            controller.scrollToEnd({ behavior: "instant" })
            return undefined
          })
          .children("Jump to the End")
      ),
      ScrollArea(h, {
        props: { controller },
        view: (area) =>
          area.root(h.div).children(
            area
              .viewport(h.div)
              .attrs({ role: "region", "aria-label": "Tags" })
              .on("scroll", () =>
                Message.Scrolled({
                  edge: controller.isAtEnd()
                    ? "end"
                    : controller.isAtStart()
                      ? "start"
                      : null,
                })
              )
              .children(
                area
                  .content(h.div)
                  .children(
                    h.h3("Tags"),
                    h.ul.children(
                      ...tags.map((tag) => h.li.key(tag).children(tag))
                    )
                  )
              ),
            area.scrollbar(h.div).children(area.thumb(h.div))
          ),
      })
    ),
})

export { Example }
