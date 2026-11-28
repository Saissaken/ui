import { Html } from "@effect/ui/html"
import { Tabs } from "@ui-sdk/effect/tabs"
import { Schema } from "effect"

const sections = [
  {
    value: "overview",
    label: "Overview",
    disabled: false,
    content: "Revenue, visitors and sign-ups for the last 30 days.",
  },
  {
    value: "analytics",
    label: "Analytics",
    disabled: false,
    content: "Where your visitors come from and the pages they read most.",
  },
  {
    value: "reports",
    label: "Reports",
    disabled: true,
    content: "Monthly reports are available on the Pro plan.",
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
            .attr("aria-label", "Dashboard")
            .children(
              ...sections.map((section) =>
                tabs
                  .tab(h.button.key(section.value), {
                    value: section.value,
                    disabled: section.disabled,
                  })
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
