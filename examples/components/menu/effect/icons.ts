import { Html } from "@effect/ui/html"
import { Menu, menuItemIcons } from "@ui-sdk/effect/menu"
import { contents } from "@ui-sdk/effect/primitive"
import { Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

const MenuWithIcons = Menu.with(menuItemIcons)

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

const ShareIcon = <M>(h: Html.H<M>) =>
  icon(h).children(
    h.path.attr("d", "M12 2v13"),
    h.path.attr("d", "m16 6-4-4-4 4"),
    h.path.attr("d", "M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8")
  )

const LinkIcon = <M>(h: Html.H<M>) =>
  icon(h).children(
    h.path.attr(
      "d",
      "M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"
    ),
    h.path.attr(
      "d",
      "M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"
    )
  )

const MailIcon = <M>(h: Html.H<M>) =>
  icon(h).children(
    h.path.attr("d", "m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7"),
    h.rect.attrs({ x: "2", y: "4", width: "20", height: "16", rx: "2" })
  )

const ReplyIcon = <M>(h: Html.H<M>) =>
  icon(h).children(
    h.path.attr("d", "M20 18v-2a4 4 0 0 0-4-4H4"),
    h.path.attr("d", "m9 17-5-5 5-5")
  )

const DownloadIcon = <M>(h: Html.H<M>) =>
  icon(h).children(
    h.path.attr("d", "M12 15V3"),
    h.path.attr("d", "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"),
    h.path.attr("d", "m7 10 5 5 5-5")
  )

const CodeIcon = <M>(h: Html.H<M>) =>
  icon(h).children(
    h.path.attr("d", "m16 18 6-6-6-6"),
    h.path.attr("d", "m8 6-6 6 6 6")
  )

const sections = [
  [
    { value: "copy-link", label: "Copy link", icon: LinkIcon, mirror: false },
    { value: "email", label: "Email", icon: MailIcon, mirror: false },
    { value: "reply", label: "Reply", icon: ReplyIcon, mirror: true },
  ],
  [
    { value: "download", label: "Download", icon: DownloadIcon, mirror: false },
    { value: "embed", label: "Embed", icon: CodeIcon, mirror: false },
  ],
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
    MenuWithIcons(h, {
      onEmit: (event) =>
        event._tag === "Action" ? log(`Chose ${event.args[0]}`) : undefined,
      view: (menu) =>
        contents(h).children(
          menu.trigger(h.button).children(ShareIcon(h), "Share"),
          menu.present("content")
            ? menu.content(h.div).children(
                ...sections.flatMap((items, index) => [
                  index > 0
                    ? menu.separator(h.div.key(`separator-${index}`))
                    : null,
                  ...items.map((item) =>
                    menu
                      .item(h.div.key(item.value), { value: item.value })
                      .children(
                        menu
                          .itemIcon(h.span, {
                            id: `${item.value}-icon`,
                            item: item.value,
                            mirror: item.mirror,
                          })
                          .children(item.icon(h)),
                        item.label
                      )
                  ),
                ])
              )
            : null
        ),
    }),
})

export { Example }
