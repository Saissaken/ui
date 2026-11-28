import { Html } from "@effect/ui/html"
import { Tabs } from "@ui-sdk/effect/tabs"
import { Schema } from "effect"

const panels = [
  {
    value: "overview",
    text: "The launch is on track for Friday, with 4 of 6 tasks done.",
  },
  {
    value: "activity",
    text: "Inès Moreau deployed to production and Kofi Mensah left a review.",
  },
  {
    value: "settings",
    text: "Rename the project, transfer it to another team or archive it.",
  },
]

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    Tabs(h, {
      props: { defaultValue: "overview" },
      view: (tabs) =>
        tabs.root(h.div).children(
          tabs
            .list(h.div)
            .attr("aria-label", "Project")
            .children(
              tabs.tab(h.button, { value: "overview" }).children("Overview"),
              tabs.tab(h.button, { value: "activity" }).children("Activity"),
              tabs.tab(h.button, { value: "settings" }).children("Settings"),
              tabs.indicator(h.span)
            ),
          h.div
            .attr("data-slot", "stack")
            .children(
              ...panels
                .filter((panel) =>
                  tabs.present("panel", { value: panel.value })
                )
                .map((panel) =>
                  tabs
                    .panel(h.div.key(panel.value), { value: panel.value })
                    .children(panel.text)
                )
            )
        ),
    }),
})

export { Example }
