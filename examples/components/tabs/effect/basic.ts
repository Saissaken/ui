import { Html } from "@effect/ui/html"
import { Tabs } from "@ui-sdk/effect/tabs"
import { Schema } from "effect"

const Example = Html.component({
  name: "TabsBasic",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    Tabs(h, {
      props: { defaultValue: "account" },
      view: (tabs) =>
        tabs.root(h.div).children(
          tabs
            .list(h.div)
            .attr("aria-label", "Settings")
            .children(
              tabs.tab(h.button, { value: "account" }).children("Account"),
              tabs.tab(h.button, { value: "password" }).children("Password")
            ),
          tabs.present("panel", { value: "account" })
            ? tabs
                .panel(h.div, { value: "account" })
                .children(
                  "Update your name, email address and profile photo. Your team sees changes right away."
                )
            : null,
          tabs.present("panel", { value: "password" })
            ? tabs
                .panel(h.div, { value: "password" })
                .children(
                  "Choose a new password for hollis@example.com. You stay signed in on this device."
                )
            : null
        ),
    }),
})

export { Example }
