import { Html } from "@effect/ui/html"
import { Autocomplete } from "@ui-sdk/effect/autocomplete"
import { contents } from "@ui-sdk/effect/primitive"
import { Schema } from "effect"

const pages = [
  { title: "Installation", section: "Get Started", href: "#installation" },
  { title: "Composition", section: "Concepts", href: "#composition" },
  { title: "Build Your Own", section: "Concepts", href: "#build-your-own" },
  { title: "Styling", section: "Guides", href: "#styling" },
  { title: "API Reference", section: "Reference", href: "#api-reference" },
  { title: "Accessibility", section: "Reference", href: "#accessibility" },
]

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    Autocomplete(h, {
      view: (autocomplete) =>
        contents(h).children(
          h.div
            .attr("data-slot", "stack")
            .children(
              autocomplete.label(h.label).children("Jump to"),
              autocomplete.input(h.input).attr("placeholder", "e.g. Styling")
            ),
          autocomplete.present("content")
            ? autocomplete.content(h.div).children(
                autocomplete
                  .empty(h.div)
                  .children(
                    autocomplete.stateOf("empty").empty
                      ? "No sections found."
                      : null
                  ),
                autocomplete.list(h.div).children(
                  ...pages.map((page) =>
                    autocomplete
                      .item(h.a.key(page.title), {
                        value: page.title,
                        label: page.title,
                      })
                      .attr("href", page.href)
                      .children(
                        page.title,
                        h.span.attr("data-slot", "hint").children(page.section)
                      )
                  )
                )
              )
            : null
        ),
    }),
})

export { Example }
