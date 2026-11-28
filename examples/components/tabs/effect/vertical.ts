import { Html } from "@effect/ui/html"
import { Tabs } from "@ui-sdk/effect/tabs"
import { Schema } from "effect"

const sections = [
  {
    value: "general",
    label: "General",
    content: "Choose your language, time zone and the page you start on.",
  },
  {
    value: "security",
    label: "Security",
    content: "Manage passkeys, signed-in sessions and recovery codes.",
  },
  {
    value: "integrations",
    label: "Integrations",
    content: "Connect your calendar and chat apps to get reminders.",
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
      props: { defaultValue: "general", orientation: "vertical" },
      view: (tabs) =>
        tabs.root(h.div).children(
          tabs
            .list(h.div)
            .attr("aria-label", "Preferences")
            .children(
              ...sections.map((section) =>
                tabs
                  .tab(h.button.key(section.value), { value: section.value })
                  .children(section.label)
              )
            ),
          ...sections
            .filter((section) =>
              tabs.present("panel", { value: section.value })
            )
            .map((section) =>
              tabs
                .panel(h.div.key(section.value), { value: section.value })
                .children(section.content)
            )
        ),
    }),
})

export { Example }
