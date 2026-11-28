import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { createResizableController, Resizable } from "@ui-sdk/effect/resizable"
import { Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

const editor = createResizableController()

const Message = UiSchema.TaggedEnum({
  Read: { text: Schema.String },
})

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Message,
  events: Log,
}).make({
  init: () => null,
  update: ($, message) =>
    Message.match(message, {
      Read: ({ text }) => $.emit(log(text)),
    }),
  view: (h) =>
    h.div.attr("data-slot", "stack").children(
      h.div.attr("data-slot", "controls").children(
        h.button
          .attr("type", "button")
          .on("click", () => {
            editor.collapse("controller-sidebar")
            return undefined
          })
          .children("Collapse"),
        h.button
          .attr("type", "button")
          .on("click", () => {
            editor.expand("controller-sidebar")
            return undefined
          })
          .children("Expand"),
        h.button
          .attr("type", "button")
          .on("click", () => {
            editor.resize("controller-sidebar", "240px")
            return undefined
          })
          .children("240px"),
        h.button
          .attr("type", "button")
          .on("click", () =>
            Message.Read({
              text: `Layout ${editor.getLayout().map(Math.round).join(" / ")}${editor.isCollapsed("controller-sidebar") ? ", collapsed" : ""}`,
            })
          )
          .children("Read")
      ),
      Resizable(h, {
        props: { controller: editor },
        view: (resizable) =>
          resizable.root(h.div).children(
            resizable
              .panel(h.div, {
                id: "controller-sidebar",
                defaultSize: 30,
                minSize: 20,
                collapsible: true,
              })
              .children(
                h.h3("Files"),
                h.ul.children(
                  h.li("page.tsx"),
                  h.li("layout.tsx"),
                  h.li("globals.css")
                )
              ),
            resizable.handle(h.div).attr("aria-label", "Resize files"),
            resizable
              .panel(h.div, { minSize: 30 })
              .children(
                h.h3("page.tsx"),
                h.span.attr("data-slot", "hint").children("Saved just now")
              )
          ),
      })
    ),
})

export { Example }
