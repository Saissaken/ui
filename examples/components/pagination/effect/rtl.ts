import { Html } from "@effect/ui/html"
import { Pagination } from "@ui-sdk/effect/pagination"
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

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    h.div.attr("dir", "rtl").children(
      Pagination(h, {
        props: { pageCount: 10 },
        view: (pagination) =>
          pagination
            .root(h.nav)
            .attr("aria-label", "ترقيم الصفحات")
            .children(
              pagination.list(h.ul).children(
                pagination.item(h.li.key("previous")).children(
                  pagination
                    .previous(h.button)
                    .attr("data-variant", "ghost")
                    .children(
                      icon(h).children(h.path.attr("d", "m15 18-6-6 6-6")),
                      h.span
                        .attr("data-slot", "visually-hidden")
                        .children("السابق")
                    )
                ),
                ...pagination.stateOf("list").items.map((item) =>
                  pagination.item(h.li.key(String(item))).children(
                    typeof item === "number"
                      ? pagination
                          .link(h.button, { page: item })
                          .attr("data-variant", "ghost")
                          .children(String(item))
                      : pagination.ellipsis(h.span).children(
                          icon(h).children(
                            h.circle.attrs({
                              cx: "12",
                              cy: "12",
                              r: "1",
                            }),
                            h.circle.attrs({
                              cx: "19",
                              cy: "12",
                              r: "1",
                            }),
                            h.circle.attrs({ cx: "5", cy: "12", r: "1" })
                          )
                        )
                  )
                ),
                pagination.item(h.li.key("next")).children(
                  pagination
                    .next(h.button)
                    .attr("data-variant", "ghost")
                    .children(
                      h.span
                        .attr("data-slot", "visually-hidden")
                        .children("التالي"),
                      icon(h).children(h.path.attr("d", "m9 18 6-6-6-6"))
                    )
                )
              )
            ),
      })
    ),
})

export { Example }
