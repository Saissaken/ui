import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Menu } from "@ui-sdk/effect/menu"
import { contents } from "@ui-sdk/effect/primitive"
import { formatShortcut } from "@ui-sdk/effect/shortcuts"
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

const FileIcon = <M>(h: Html.H<M>) =>
  icon(h).children(
    h.path.attr(
      "d",
      "M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z"
    ),
    h.path.attr("d", "M14 2v5a1 1 0 0 0 1 1h5")
  )

const FolderIcon = <M>(h: Html.H<M>) =>
  icon(h).children(
    h.path.attr(
      "d",
      "M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"
    )
  )

const ShareIcon = <M>(h: Html.H<M>) =>
  icon(h).children(
    h.path.attr("d", "M12 2v13"),
    h.path.attr("d", "m16 6-4-4-4 4"),
    h.path.attr("d", "M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8")
  )

const ChevronIcon = <M>(h: Html.H<M>) =>
  icon(h).children(h.path.attr("d", "m9 18 6-6-6-6"))

const MailIcon = <M>(h: Html.H<M>) =>
  icon(h).children(
    h.path.attr("d", "m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7"),
    h.rect.attrs({ x: "2", y: "4", width: "20", height: "16", rx: "2" })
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

const TrashIcon = <M>(h: Html.H<M>) =>
  icon(h).children(
    h.path.attr("d", "M10 11v6"),
    h.path.attr("d", "M14 11v6"),
    h.path.attr("d", "M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"),
    h.path.attr("d", "M3 6h18"),
    h.path.attr("d", "M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2")
  )

const files = [
  { value: "new", label: "جديد", shortcut: "mod+n", icon: FileIcon },
  { value: "open", label: "فتح…", shortcut: "mod+o", icon: FolderIcon },
]

const shares = [
  { value: "email", label: "البريد الإلكتروني", icon: MailIcon },
  { value: "copy-link", label: "نسخ الرابط", icon: LinkIcon },
]

const Message = UiSchema.TaggedEnum({ Acted: { action: Schema.String } })

const Example = Html.component({
  name: "Example",
  model: Schema.String,
  message: Message,
}).make({
  init: () => "",
  update: ($, message) =>
    Message.match(message, { Acted: ({ action }) => $.set(action) }),
  view: (h, action) =>
    h.div.attrs({ dir: "rtl", "data-slot": "stack" }).children(
      Menu(h, {
        onEmit: (event) =>
          event._tag === "Action"
            ? Message.Acted({ action: event.args[0] })
            : undefined,
        view: (menu) =>
          contents(h).children(
            menu.trigger(h.button).children("ملف"),
            menu.present("content")
              ? menu.content(h.div).children(
                  ...files.map((item) =>
                    menu
                      .item(h.div.key(item.value), {
                        value: item.value,
                        shortcut: item.shortcut,
                      })
                      .children(
                        item.icon(h),
                        item.label,
                        menu
                          .shortcut(h.span)
                          .children(
                            formatShortcut(item.shortcut, menu.state.apple)
                          )
                      )
                  ),
                  menu.separator(h.div.key("separator-1")),
                  Menu(h, {
                    key: "share",
                    props: { parent: menu.api },
                    view: (sub) =>
                      contents(h).children(
                        sub
                          .trigger(h.div)
                          .children(ShareIcon(h), "مشاركة", ChevronIcon(h)),
                        sub.present("content")
                          ? sub.content(h.div).children(
                              ...shares.map((item) =>
                                sub
                                  .item(h.div.key(item.value), {
                                    value: item.value,
                                  })
                                  .children(item.icon(h), item.label)
                              )
                            )
                          : null
                      ),
                  }),
                  menu.separator(h.div.key("separator-2")),
                  menu
                    .item(h.div.key("delete"), { value: "delete" })
                    .children(TrashIcon(h), "حذف")
                )
              : null
          ),
      }),
      h.output
        .attr("data-slot", "output")
        .children(action ? `نُفّذ: ${action}` : "اختر عنصرًا")
    ),
})

export { Example }
