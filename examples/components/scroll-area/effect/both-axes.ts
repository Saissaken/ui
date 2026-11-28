import { Html } from "@effect/ui/html"
import { ScrollArea } from "@ui-sdk/effect/scroll-area"
import { Schema } from "effect"

const releases = [
  {
    version: "v1.12.0",
    date: "Oct 28, 2026",
    status: "Latest",
    downloads: "18,204",
    size: "4.3 MB",
    node: "20+",
  },
  {
    version: "v1.11.2",
    date: "Oct 14, 2026",
    status: "Stable",
    downloads: "26,931",
    size: "4.2 MB",
    node: "20+",
  },
  {
    version: "v1.11.1",
    date: "Oct 2, 2026",
    status: "Stable",
    downloads: "9,412",
    size: "4.2 MB",
    node: "20+",
  },
  {
    version: "v1.11.0",
    date: "Sep 23, 2026",
    status: "Stable",
    downloads: "31,077",
    size: "4.2 MB",
    node: "20+",
  },
  {
    version: "v1.10.3",
    date: "Sep 9, 2026",
    status: "Stable",
    downloads: "12,640",
    size: "4.1 MB",
    node: "18+",
  },
  {
    version: "v1.10.2",
    date: "Aug 27, 2026",
    status: "Stable",
    downloads: "8,315",
    size: "4.1 MB",
    node: "18+",
  },
  {
    version: "v1.10.1",
    date: "Aug 18, 2026",
    status: "Stable",
    downloads: "5,902",
    size: "4.1 MB",
    node: "18+",
  },
  {
    version: "v1.10.0",
    date: "Aug 5, 2026",
    status: "Stable",
    downloads: "22,486",
    size: "4.0 MB",
    node: "18+",
  },
  {
    version: "v1.9.4",
    date: "Jul 21, 2026",
    status: "Deprecated",
    downloads: "3,118",
    size: "3.9 MB",
    node: "18+",
  },
  {
    version: "v1.9.3",
    date: "Jul 8, 2026",
    status: "Deprecated",
    downloads: "2,764",
    size: "3.9 MB",
    node: "18+",
  },
  {
    version: "v1.9.2",
    date: "Jun 24, 2026",
    status: "Deprecated",
    downloads: "1,950",
    size: "3.9 MB",
    node: "18+",
  },
  {
    version: "v1.9.1",
    date: "Jun 10, 2026",
    status: "Deprecated",
    downloads: "1,208",
    size: "3.8 MB",
    node: "18+",
  },
]

const vertical = { id: "vertical", orientation: "vertical" } as const
const horizontal = { id: "horizontal", orientation: "horizontal" } as const

const columns = ["Version", "Released", "Status", "Downloads", "Size", "Node"]

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    ScrollArea(h, {
      props: { type: "auto" },
      view: (area) =>
        area.root(h.div).children(
          area
            .viewport(h.div)
            .attrs({ role: "region", "aria-label": "Releases" })
            .children(
              area
                .content(h.div)
                .children(
                  h.table.children(
                    h.thead.children(
                      h.tr.children(
                        ...columns.map((column) =>
                          h.th.key(column).children(column)
                        )
                      )
                    ),
                    h.tbody.children(
                      ...releases.map((release) =>
                        h.tr
                          .key(release.version)
                          .children(
                            h.th.attr("scope", "row").children(release.version),
                            h.td(release.date),
                            h.td(release.status),
                            h.td(release.downloads),
                            h.td(release.size),
                            h.td(release.node)
                          )
                      )
                    )
                  )
                )
            ),
          area
            .scrollbar(h.div.key("vertical"), vertical)
            .children(area.thumb(h.div, vertical)),
          area
            .scrollbar(h.div.key("horizontal"), horizontal)
            .children(area.thumb(h.div, horizontal)),
          area.corner(h.div)
        ),
    }),
})

export { Example }
