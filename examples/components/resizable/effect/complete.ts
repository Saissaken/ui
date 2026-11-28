import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Resizable } from "@ui-sdk/effect/resizable"
import { Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

const Message = UiSchema.TaggedEnum({
  Saved: { layout: Schema.Array(Schema.Number), reason: Schema.String },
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
      Saved: ({ layout, reason }) =>
        $.emit(log(`Saved ${layout.map(Math.round).join(" / ")} (${reason})`)),
    }),
  view: (h) =>
    Resizable(h, {
      onEmit: (event) =>
        event._tag === "LayoutCommit"
          ? Message.Saved({
              layout: event.args[0],
              reason: event.args[1].reason,
            })
          : undefined,
      view: (resizable) =>
        resizable
          .root(h.div)
          .children(
            resizable
              .panel(h.div, { defaultSize: 40, minSize: 20 })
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
    }),
})

export { Example }
