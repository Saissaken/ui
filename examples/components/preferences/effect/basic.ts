import { Command, UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { createLocalStorage, createPreference } from "@ui-sdk/core"
import { Button } from "@ui-sdk/effect/button"
import { preferenceSubscription, Preferences } from "@ui-sdk/effect/preferences"
import { Effect, Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

const view = createPreference({
  values: ["list", "grid"],
  defaultValue: "list",
  attribute: "data-view",
  storage: createLocalStorage("ui-sdk-preferences-view"),
})

const files = [
  { name: "Q3 roadmap.pdf", detail: "2.4 MB" },
  { name: "Launch checklist.md", detail: "12 KB" },
  { name: "Offsite photos", detail: "24 items" },
  { name: "Brand assets.zip", detail: "18 MB" },
]

const View = Schema.Literals(["list", "grid"])

const Message = UiSchema.TaggedEnum({
  Chose: { value: View },
  ChangedView: { value: View },
  Saved: { value: View },
})

const Save = Command.make("Save", { args: { value: View } }, ({ value }) =>
  Effect.sync(() => {
    view.set(value, { reason: "press" })
    return Message.Saved({ value })
  })
)

const Example = Html.component({
  name: "Example",
  model: View,
  message: Message,
  events: Log,
}).make({
  init: () => view.initialState.value,
  update: ($, message) =>
    Message.match(message, {
      Chose: ({ value }) => $.run(Save.make({ value })),
      ChangedView: ({ value }) => $.set(value),
      Saved: ({ value }) => $.emit(log(`Saved the ${value} view`)),
    }),
  subscriptions: () => [
    preferenceSubscription(view, ({ value }) => Message.ChangedView({ value })),
  ],
  view: (h, model) =>
    Preferences(h, { preferences: [view] }).children(
      h.div.attr("data-slot", "stack").children(
        h.div
          .attrs({
            "data-slot": "controls",
            role: "group",
            "aria-label": "View",
          })
          .children(
            Button(h, {
              key: "list",
              onEmit: () => Message.Chose({ value: "list" }),
              view: (button) =>
                button
                  .root(h.button)
                  .attr("aria-pressed", model === "list" ? "true" : "false")
                  .children("List"),
            }),
            Button(h, {
              key: "grid",
              onEmit: () => Message.Chose({ value: "grid" }),
              view: (button) =>
                button
                  .root(h.button)
                  .attr("aria-pressed", model === "grid" ? "true" : "false")
                  .children("Grid"),
            })
          ),
        h.ul
          .attrs({ "data-slot": "files", "aria-label": "Files" })
          .children(
            ...files.map((file) =>
              h.li
                .key(file.name)
                .children(
                  h.span.children(file.name),
                  h.span.attr("data-slot", "hint").children(file.detail)
                )
            )
          )
      )
    ),
})

export { Example }
