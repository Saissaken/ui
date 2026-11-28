import { Html } from "@effect/ui/html"
import { Tabs } from "@ui-sdk/effect/tabs"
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

const InboxIcon = <M>(h: Html.H<M>) =>
  icon(h).children(
    h.path.attr("d", "m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7"),
    h.rect.attrs({ x: "2", y: "4", width: "20", height: "16", rx: "2" })
  )

const ReplyIcon = <M>(h: Html.H<M>) =>
  icon(h).children(
    h.path.attr("d", "M20 18v-2a4 4 0 0 0-4-4H4"),
    h.path.attr("d", "m9 17-5-5 5-5")
  )

const ArchiveIcon = <M>(h: Html.H<M>) =>
  icon(h).children(
    h.rect.attrs({ width: "20", height: "5", x: "2", y: "3", rx: "1" }),
    h.path.attr("d", "M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8"),
    h.path.attr("d", "M10 12h4")
  )

const folders = [
  {
    value: "inbox",
    label: "Inbox",
    icon: InboxIcon,
    mirror: false,
    content: "3 new messages from Inès Moreau and Kofi Mensah.",
  },
  {
    value: "replies",
    label: "Replies",
    icon: ReplyIcon,
    mirror: true,
    content: "Wren Takahashi replied to your message about the launch.",
  },
  {
    value: "archive",
    label: "Archive",
    icon: ArchiveIcon,
    mirror: false,
    content: "Messages you archived stay here and in search.",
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
      props: { defaultValue: "inbox" },
      view: (tabs) =>
        tabs.root(h.div).children(
          tabs
            .list(h.div)
            .attr("aria-label", "Mail")
            .children(
              ...folders.map((folder) =>
                tabs
                  .tab(h.button.key(folder.value), { value: folder.value })
                  .children(
                    tabs
                      .tabIcon(h.span, { mirror: folder.mirror })
                      .children(folder.icon(h)),
                    folder.label
                  )
              )
            ),
          ...folders
            .filter((folder) => tabs.present("panel", { value: folder.value }))
            .map((folder) =>
              tabs
                .panel(h.div.key(folder.value), { value: folder.value })
                .children(folder.content)
            )
        ),
    }),
})

export { Example }
