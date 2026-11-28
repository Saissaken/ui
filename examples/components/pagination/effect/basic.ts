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

const Message = UiSchema.TaggedEnum({
  Paged: { page: Schema.Number, reason: Schema.String },
})

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Message,
  events: Log,
}).make({
  init: () => null,
  update: ($, message) =>
    Message.match(message, {
      Paged: ({ page, reason }) => $.emit(log(`Page ${page} (${reason})`)),
    }),
  view: (h) =>
    Pagination(h, {
      props: { pageCount: 10 },
      onEmit: {
        PageChange: ({ args: [page, details] }) =>
          Message.Paged({ page, reason: details.reason }),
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
              ...pagination
                .stateOf("list")
                .items.map((item) =>
                  pagination
                    .item(h.li.key(String(item)))
                    .children(
                      typeof item === "number"
                        ? pagination
                            .link(h.button, { page: item })
                            .attr("data-variant", "ghost")
                            .children(String(item))
                        : pagination
                            .ellipsis(h.span)
                            .children(
                              icon(h).children(
                                h.circle.attrs({ cx: "12", cy: "12", r: "1" }),
                                h.circle.attrs({ cx: "19", cy: "12", r: "1" }),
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
    }),
})

export { Example }
