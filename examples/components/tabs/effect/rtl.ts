import { Html } from "@effect/ui/html"
import { Tabs } from "@ui-sdk/effect/tabs"
import { Schema } from "effect"

const sections = [
  {
    value: "account",
    label: "الحساب",
    content: "عدّل اسمك وبريدك الإلكتروني وصورتك.",
  },
  {
    value: "password",
    label: "كلمة المرور",
    content: "غيّر كلمة المرور وفعّل التحقق بخطوتين.",
  },
  {
    value: "notifications",
    label: "الإشعارات",
    content: "اختر ما نرسله إليك بالبريد.",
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
    h.div.attr("dir", "rtl").children(
      Tabs(h, {
        props: { defaultValue: "account" },
        view: (tabs) =>
          tabs.root(h.div).children(
            tabs
              .list(h.div)
              .attr("aria-label", "الإعدادات")
              .children(
                ...sections.map((section) =>
                  tabs
                    .tab(h.button.key(section.value), { value: section.value })
                    .children(section.label)
                ),
                tabs.indicator(h.span)
              ),
            ...sections
              .filter((section) =>
                tabs.present("panel", { value: section.value })
              )
              .map((section) =>
                tabs
                  .panel(h.div.key(section.value), { value: section.value })
                  .children(section.content)
              )
          ),
      })
    ),
})

export { Example }
