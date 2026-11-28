import { Html } from "@effect/ui/html"
import { Autocomplete } from "@ui-sdk/effect/autocomplete"
import { contents } from "@ui-sdk/effect/primitive"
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

const Reply = <M>(h: Html.H<M>) =>
  icon(h).children(
    h.path.attr("d", "M20 18v-2a4 4 0 0 0-4-4H4"),
    h.path.attr("d", "m9 17-5-5 5-5")
  )

const File = <M>(h: Html.H<M>) =>
  icon(h).children(
    h.path.attr(
      "d",
      "M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z"
    ),
    h.path.attr("d", "M14 2v5a1 1 0 0 0 1 1h5")
  )

const Archive = <M>(h: Html.H<M>) =>
  icon(h).children(
    h.rect.attrs({ width: "20", height: "5", x: "2", y: "3", rx: "1" }),
    h.path.attr("d", "M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8"),
    h.path.attr("d", "M10 12h4")
  )

const Clock = <M>(h: Html.H<M>) =>
  icon(h).children(
    h.circle.attrs({ cx: "12", cy: "12", r: "10" }),
    h.path.attr("d", "M12 6v6l4 2")
  )

const mailSearches = [
  { value: "Starred", icon: Star },
  { value: "Drafts", icon: Pencil },
  { value: "Replies", icon: Reply, mirror: true },
  { value: "Attachments", icon: File },
  { value: "Archived", icon: Archive },
  { value: "Scheduled", icon: Clock },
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
          autocomplete.input(h.input).attrs({
            type: "search",
            "aria-label": "Search mail",
            placeholder: "Search mail…",
          }),
          autocomplete.present("content")
            ? autocomplete.content(h.div).children(
                autocomplete
                  .empty(h.div)
                  .children(
                    autocomplete.stateOf("empty").empty
                      ? "No searches found."
                      : null
                  ),
                autocomplete.list(h.div).children(
                  ...mailSearches.map((search) =>
                    autocomplete
                      .item(h.div.key(search.value), {
                        value: search.value,
                      })
                      .children(
                        autocomplete
                          .itemIcon(h.span, { mirror: search.mirror })
                          .children(search.icon(h)),
                        search.value
                      )
                  )
                )
              )
            : null
        ),
    }),
})

export { Example }
