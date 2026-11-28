import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Resizable } from "@ui-sdk/effect/resizable"
import { Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

const format = (layout: readonly number[]) => layout.map(Math.round).join(" / ")

const Layout = Schema.Array(Schema.Number)

const Message = UiSchema.TaggedEnum({
  ChangedLayout: { layout: Layout, reason: Schema.String },
  ChoseLayout: { layout: Layout },
})

const Example = Html.component({
  name: "Example",
  model: Layout,
  message: Message,
  events: Log,
}).make({
  init: () => [30, 70],
  update: ($, message) =>
    Message.match(message, {
      ChangedLayout: ({ layout, reason }) =>
        format(layout) !== format($.model)
          ? $.set(layout).emit(log(`${format(layout)} (${reason})`))
          : $.set(layout),
      ChoseLayout: ({ layout }) => $.set(layout),
    }),
  view: (h, layout) =>
    h.div.attr("data-slot", "stack").children(
      h.div.attr("data-slot", "controls").children(
        h.button
          .attr("type", "button")
          .on("click", () => Message.ChoseLayout({ layout: [50, 50] }))
          .children("Split Evenly"),
        h.button
          .attr("type", "button")
          .on("click", () => Message.ChoseLayout({ layout: [30, 70] }))
          .children("Reset")
      ),
      Resizable(h, {
        props: { layout: [...layout] },
        onEmit: (event) =>
          event._tag === "LayoutChange"
            ? Message.ChangedLayout({
                layout: event.args[0],
                reason: event.args[1].reason,
              })
            : undefined,
        view: (resizable) =>
          resizable
            .root(h.div)
            .children(
              resizable
                .panel(h.div, { minSize: 20 })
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
                .panel(h.div, { minSize: 20 })
                .children(
                  h.h3("page.tsx"),
                  h.span.attr("data-slot", "hint").children("Saved just now")
                )
            ),
      })
    ),
})

export { Example }
