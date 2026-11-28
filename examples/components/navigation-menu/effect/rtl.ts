import { Html } from "@effect/ui/html"
import { NavigationMenu } from "@ui-sdk/effect/navigation-menu"
import { Schema } from "effect"

const sections = [
  {
    value: "guides",
    label: "الأدلة",
    links: [
      {
        title: "مقدمة",
        href: "#",
        description: "مكونات بلا أنماط بنواة واحدة لكل إطار عمل.",
      },
      {
        title: "التثبيت",
        href: "#",
        description: "أضف الحزمة لإطار عملك واعرض أول جزء.",
      },
      {
        title: "التنسيق",
        href: "#",
        description: "نسّق الأجزاء بسمات البيانات ومتغيرات CSS.",
      },
    ],
  },
  {
    value: "components",
    label: "المكونات",
    links: [
      {
        title: "مربع تنبيه",
        href: "#",
        description: "يطلب قرارًا قبل استخدام أي شيء آخر في الصفحة.",
      },
      {
        title: "بطاقة التمرير",
        href: "#",
        description: "معاينة لما يشير إليه الرابط.",
      },
      {
        title: "علامات التبويب",
        href: "#",
        description: "تعرض لوحة واحدة من المحتوى في كل مرة.",
      },
    ],
  },
]

const chevron = <M>(h: Html.H<M>) =>
  h.svg
    .attrs({
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      "stroke-width": "2",
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
      "aria-hidden": "true",
    })
    .children(h.path.attr("d", "m6 9 6 6 6-6"))

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    h.div.attr("dir", "rtl").children(
      NavigationMenu(h, {
        view: (menu) => {
          const inViewport = (value: string) =>
            menu.api.internal.inViewport(value)
          const panel = (section: (typeof sections)[number]) =>
            menu.present("content", { value: section.value })
              ? menu
                  .content(h.div.key(section.value), { value: section.value })
                  .children(
                    h.ul.children(
                      ...section.links.map((link) =>
                        h.li
                          .key(link.title)
                          .children(
                            menu
                              .link(h.a, { id: link.title })
                              .attr("href", link.href)
                              .children(
                                h.span.children(link.title),
                                h.span
                                  .attr("data-slot", "hint")
                                  .children(link.description)
                              )
                          )
                      )
                    )
                  )
              : null
          return menu
            .root(h.nav)
            .attr("aria-label", "الرئيسية")
            .children(
              menu
                .list(h.ul)
                .children(
                  ...sections.map((section) =>
                    menu
                      .item(h.li.key(section.value), { value: section.value })
                      .children(
                        menu
                          .trigger(h.button, { value: section.value })
                          .children(section.label, chevron(h)),
                        inViewport(section.value) ? null : panel(section)
                      )
                  ),
                  menu
                    .item(h.li.key("docs"))
                    .children(
                      menu
                        .link(h.a, { id: "docs" })
                        .attr("href", "#")
                        .children("المستندات")
                    )
                ),
              menu
                .viewport(h.div, { sideOffset: 8 })
                .children(
                  ...sections.map((section) =>
                    inViewport(section.value) ? panel(section) : null
                  )
                )
            )
        },
      })
    ),
})

export { Example }
