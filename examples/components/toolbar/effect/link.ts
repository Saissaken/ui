import { Html } from "@effect/ui/html"
import { Toolbar } from "@ui-sdk/effect/toolbar"
import { Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

const icon = <M>(h: Html.H<M>) =>
  h.svg.attrs({
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    "stroke-width": "2",
    "stroke-linecap": "round",
    "stroke-linejoin": "round",
    "aria-hidden": "true",
  })

const links = [
  { href: "#files", label: "Files Changed" },
  { href: "#checks", label: "Checks" },
]

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Log,
  events: Log,
}).make({
  init: () => null,
  update: ($, message) => $.emit(message),
  view: (h) =>
    Toolbar(h, {
      view: (toolbar) =>
        toolbar
          .root(h.div)
          .attr("aria-label", "Pull request")
          .children(
            toolbar
              .button(h.button.key("approve"))
              .attr("aria-label", "Approve")
              .on("click", () => log("Approved"))
              .children(icon(h).children(h.path.attr("d", "M20 6 9 17l-5-5"))),
            toolbar
              .button(h.button.key("comment"))
              .attr("aria-label", "Comment")
              .on("click", () => log("Comment"))
              .children(
                icon(h).children(
                  h.path.attr(
                    "d",
                    "M22 17a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 21.286V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2z"
                  )
                )
              ),
            toolbar.separator(h.div.key("separator")),
            ...links.map((link) =>
              toolbar
                .link(h.a.key(link.href))
                .attr("href", link.href)
                .on(
                  "click",
                  ({ button, meta, ctrl, shift, alt }) =>
                    button !== 0 || meta || ctrl || shift || alt
                      ? undefined
                      : log(`Opened ${link.label}`),
                  { preventDefault: true }
                )
                .children(link.label)
            )
          ),
    }),
})

export { Example }
