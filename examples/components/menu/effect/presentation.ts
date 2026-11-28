import { Html } from "@effect/ui/html"
import { Menu } from "@ui-sdk/effect/menu"
import { contents } from "@ui-sdk/effect/primitive"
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

const MoveIcon = <M>(h: Html.H<M>) =>
  icon(h).children(
    h.path.attr("d", "M12 15V3"),
    h.path.attr("d", "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"),
    h.path.attr("d", "m7 10 5 5 5-5")
  )

const ChevronIcon = <M>(h: Html.H<M>) =>
  icon(h).children(h.path.attr("d", "m9 18 6-6-6-6"))

const TrashIcon = <M>(h: Html.H<M>) =>
  icon(h).children(
    h.path.attr("d", "M10 11v6"),
    h.path.attr("d", "M14 11v6"),
    h.path.attr("d", "M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"),
    h.path.attr("d", "M3 6h18"),
    h.path.attr("d", "M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2")
  )

const folders = [
  { value: "inbox", label: "Inbox" },
  { value: "archive", label: "Archive" },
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
    Menu(h, {
      props: { presentation: "sheet" },
      onEmit: (event) =>
        event._tag === "Action" ? log(`Chose ${event.args[0]}`) : undefined,
      view: (menu) => {
        const content = menu.content(h.div).children(
          menu
            .item(h.div.key("share"), { value: "share" })
            .children(ShareIcon(h), "Share"),
          menu
            .item(h.div.key("copy-link"), { value: "copy-link" })
            .children(LinkIcon(h), "Copy link"),
          Menu(h, {
            key: "move",
            props: { parent: menu.api },
            view: (sub) =>
              contents(h).children(
                sub
                  .trigger(h.div)
                  .children(MoveIcon(h), "Move to", ChevronIcon(h)),
                sub.present("content")
                  ? sub.content(h.div).children(
                      ...folders.map((folder) =>
                        sub
                          .item(h.div.key(folder.value), {
                            value: folder.value,
                          })
                          .children(folder.label)
                      )
                    )
                  : null
              ),
          }),
          menu.separator(h.div.key("separator")),
          menu
            .item(h.div.key("delete"), {
              value: "delete",
              destructive: true,
            })
            .children(TrashIcon(h), "Delete")
        )
        return contents(h).children(
          menu.trigger(h.button).children("Options"),
          menu.present("content")
            ? menu.present("viewport")
              ? menu.viewport(h.div).children(content)
              : content
            : null
        )
      },
    }),
})

export { Example }
