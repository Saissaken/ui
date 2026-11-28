import { Html } from "@effect/ui/html"
import { Listbox } from "@ui-sdk/effect/listbox"
import { Schema } from "effect"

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

const Mail = <M>(h: Html.H<M>) =>
  icon(h).children(
    h.path.attr("d", "m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7"),
    h.rect.attrs({ x: "2", y: "4", width: "20", height: "16", rx: "2" })
  )

const Star = <M>(h: Html.H<M>) =>
  icon(h).children(
    h.path.attr(
      "d",
      "M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z"
    )
  )

const Pencil = <M>(h: Html.H<M>) =>
  icon(h).children(
    h.path.attr(
      "d",
      "M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"
    ),
    h.path.attr("d", "m15 5 4 4")
  )

const Archive = <M>(h: Html.H<M>) =>
  icon(h).children(
    h.rect.attrs({ width: "20", height: "5", x: "2", y: "3", rx: "1" }),
    h.path.attr("d", "M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8"),
    h.path.attr("d", "M10 12h4")
  )

const ArrowRight = <M>(h: Html.H<M>) =>
  icon(h).children(
    h.path.attr("d", "M5 12h14"),
    h.path.attr("d", "m12 5 7 7-7 7")
  )

const views = [
  { value: "inbox", label: "Inbox", icon: Mail },
  { value: "starred", label: "Starred", icon: Star },
  { value: "drafts", label: "Drafts", icon: Pencil },
  { value: "archive", label: "Archive", icon: Archive },
  { value: "next", label: "Next page", icon: ArrowRight },
]

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    Listbox(h, {
      props: { defaultValue: "inbox" },
      view: (listbox) =>
        listbox
          .root(h.div)
          .attr("aria-label", "Mailbox")
          .children(
            ...views.map((view) =>
              listbox
                .item(h.div.key(view.value), { value: view.value })
                .children(
                  listbox
                    .itemIcon(h.span, {
                      item: view.value,
                      mirror: view.icon === ArrowRight,
                    })
                    .children(view.icon(h)),
                  view.label
                )
            )
          ),
    }),
})

export { Example }
