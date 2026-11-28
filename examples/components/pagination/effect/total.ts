import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Pagination } from "@ui-sdk/effect/pagination"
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

const total = 95

const Message = UiSchema.TaggedEnum({
  Paged: { page: Schema.Number },
  Resized: { pageSize: Schema.Number },
})

const Example = Html.component({
  name: "Example",
  model: Schema.Struct({ page: Schema.Number, pageSize: Schema.Number }),
  message: Message,
  events: Log,
}).make({
  init: () => ({ page: 2, pageSize: 20 }),
  update: ($, message) =>
    Message.match(message, {
      Paged: ({ page }) => $.evolve({ page }).emit(log(`Page ${page}`)),
      Resized: ({ pageSize }) =>
        $.set({ page: 1, pageSize }).emit(log(`${pageSize} rows per page`)),
    }),
  view: (h, model) =>
    h.div.attr("data-slot", "stack").children(
      h.div.attr("data-slot", "row").children(
        h.p.children(
          `Showing ${(model.page - 1) * model.pageSize + 1}–${Math.min(model.page * model.pageSize, total)} of ${total}`
        ),
        h.label.attr("data-slot", "label").children(
          "Rows per page",
          h.select
            .value(String(model.pageSize))
            .on("change", ({ value }) =>
              Message.Resized({ pageSize: Number(value) })
            )
            .children(
              h.option.attr("value", "10").children("10"),
              h.option.attr("value", "20").children("20"),
              h.option.attr("value", "50").children("50")
            )
        )
      ),
      Pagination(h, {
        props: { total, pageSize: model.pageSize, page: model.page },
        onEmit: {
          PageChange: ({ args: [page] }) => Message.Paged({ page }),
        },
        view: (pagination) =>
          pagination
            .root(h.nav)
            .attr("aria-label", "Pagination")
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
                        .children("Previous")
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
                        .children("Next"),
                      icon(h).children(h.path.attr("d", "m9 18 6-6-6-6"))
                    )
                )
              )
            ),
      })
    ),
})

export { Example }
