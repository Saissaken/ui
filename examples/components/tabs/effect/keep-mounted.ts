import { Html } from "@effect/ui/html"
import { Field } from "@ui-sdk/effect/field"
import { Tabs } from "@ui-sdk/effect/tabs"
import { Textarea } from "@ui-sdk/effect/textarea"
import { Schema } from "effect"

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    Tabs(h, {
      props: { defaultValue: "reply" },
      view: (tabs) =>
        tabs.root(h.div).children(
          tabs
            .list(h.div)
            .attr("aria-label", "Comment")
            .children(
              tabs.tab(h.button, { value: "reply" }).children("Reply"),
              tabs
                .tab(h.button, { value: "formatting" })
                .children("Formatting"),
              tabs.indicator(h.span)
            ),
          tabs.panel(h.div, { value: "reply", keepMounted: true }).children(
            Field(h, {
              view: (field) =>
                field.root(h.div).children(
                  field.label(h.label).children("Message"),
                  Textarea(h, {
                    view: (textarea) =>
                      textarea
                        .root(field.control(h.textarea))
                        .attrs({ rows: "3", placeholder: "Write a reply…" }),
                  })
                ),
            })
          ),
          tabs.present("panel", { value: "formatting" })
            ? tabs
                .panel(h.div, { value: "formatting" })
                .children(
                  h.p(
                    "Use **bold**, _italics_ and `code` to format your reply."
                  ),
                  h.p("Paste a link on its own line to show a preview.")
                )
            : null
        ),
    }),
})

export { Example }
