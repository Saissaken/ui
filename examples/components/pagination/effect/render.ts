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
    Pagination(h, {
      props: { pageCount: 10 },
      view: (pagination) => {
        const previous = pagination.stateOf("previous")
        const next = pagination.stateOf("next")
        return pagination
          .root(h.nav)
          .attr("aria-label", "Pagination")
          .children(
            pagination.list(h.ul).children(
              pagination.item(h.li.key("previous")).children(
                pagination
                  .previous(h.button)
                  .attr("aria-label", "Previous page")
                  .attr(
                    "title",
                    previous.disabled
                      ? undefined
                      : `Go to page ${previous.page}`
                  )
                  .children(
                    icon(h).children(
                      h.path.attr("d", "m12 19-7-7 7-7"),
                      h.path.attr("d", "M19 12H5")
                    ),
                    previous.disabled
                      ? null
                      : h.span
                          .attr("aria-hidden", "true")
                          .children(String(previous.page))
                  )
              ),
              ...pagination
                .stateOf("list")
                .items.map((item) =>
                  pagination
                    .item(h.li.key(String(item)))
                    .children(
                      typeof item === "number"
                        ? pagination
                            .link(h.button, { page: item })
                            .children(
                              pagination.stateOf("link", { page: item }).current
                                ? `Page ${item}`
                                : String(item)
                            )
                        : pagination.ellipsis(h.span).children("…")
                    )
                ),
              pagination.item(h.li.key("next")).children(
                pagination
                  .next(h.button)
                  .attr("aria-label", "Next page")
                  .attr(
                    "title",
                    next.disabled ? undefined : `Go to page ${next.page}`
                  )
                  .children(
                    next.disabled
                      ? null
                      : h.span
                          .attr("aria-hidden", "true")
                          .children(String(next.page)),
                    icon(h).children(
                      h.path.attr("d", "M5 12h14"),
                      h.path.attr("d", "m12 5 7 7-7 7")
                    )
                  )
              )
            )
          )
      },
    }),
})

export { Example }
