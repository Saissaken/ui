import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Resizable } from "@ui-sdk/effect/resizable"
import { Schema } from "effect"
import { mountEffect } from "../../effect/mount"

const FixtureMessage = UiSchema.TaggedEnum({
  Committed: { layout: Schema.Array(Schema.Number) },
})

// Parts rendered as other elements, and from their state. The group's view
// counts how often it builds the first panel's children, for specs that check
// a drag renders nothing that doesn't read the size. It builds every part
// together, so the count follows every run of that view.
function fixture() {
  const counts = { renders: 0 }
  Object.assign(window, { panelRenders: counts })
  return Html.component({
    name: "Fixture",
    model: Schema.String,
    message: FixtureMessage,
  }).make({
    init: () => "",
    update: (_$, message) =>
      FixtureMessage.match(message, {
        Committed: ({ layout }) => `layout:${layout.map(Math.round)}`,
      }),
    view: (h, action) =>
      h.div.class("fixture").children(
        h.button("Before"),
        Resizable(h, {
          onEmit: (event) =>
            event._tag === "LayoutCommit"
              ? FixtureMessage.Committed({ layout: event.args[0] })
              : undefined,
          view: (group) => {
            // Panels and the handle take ids of their own, as the other
            // adapters make one for each part, since parts without one would
            // share it.
            const files = {
              id: h.id("panel", "files"),
              defaultSize: 30,
              collapsible: true,
              minSize: 10,
            }
            const editor = { id: h.id("panel", "editor") }
            const handle = { id: h.id("handle", "files") }
            counts.renders++
            return group
              .root(h.div)
              .class("resizable")
              .children(
                group
                  .panel(h.div.key("files"), files)
                  .class("resizable-panel")
                  .attrs({ role: "group", "aria-label": "Files" })
                  .children(
                    h.span
                      .class("panel-state")
                      .children(
                        group.stateOf("panel", files).collapsed
                          ? "Collapsed"
                          : "Open"
                      )
                  ),
                group
                  .handle(h.span.key("handle"), handle)
                  .attr("aria-label", "Resize files")
                  .class(
                    `resizable-handle ${group.stateOf("handle", handle).dragging ? "is-dragging" : "is-idle"}`
                  ),
                group
                  .panel(h.div.key("editor"), editor)
                  .class("resizable-panel")
                  .attrs({ role: "group", "aria-label": "Editor" })
                  .children(
                    h.span
                      .class("panel-size")
                      .children(
                        String(Math.round(group.stateOf("panel", editor).size))
                      )
                  )
              )
          },
        }),
        h.button("After"),
        h.output
          .attrs({ role: "status", "aria-label": "Last action" })
          .children(action)
      ),
  })
}

function mount(root: HTMLElement) {
  return mountEffect(fixture(), root)
}

export { fixture, mount }
