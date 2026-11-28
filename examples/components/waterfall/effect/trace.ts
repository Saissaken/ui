import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import {
  createWaterfallController,
  visibleWaterfallRows,
  Waterfall,
  type WaterfallData,
} from "@ui-sdk/effect/waterfall"
import { Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

const trace: WaterfallData = [
  {
    value: "checkout",
    label: "POST /checkout",
    start: 0,
    duration: 920,
    children: [
      { value: "auth", label: "auth.verify", start: 12, duration: 64 },
      {
        value: "cart",
        label: "cart.load",
        start: 80,
        duration: 310,
        children: [
          {
            value: "cart-db",
            label: "db.query carts",
            start: 96,
            duration: 140,
          },
          {
            value: "prices",
            label: "pricing.quote",
            start: 240,
            duration: 136,
          },
        ],
      },
      {
        value: "payment",
        label: "payments.charge",
        start: 400,
        duration: 470,
        children: [
          { value: "fraud", label: "fraud.score", start: 410, duration: 120 },
          {
            value: "gateway",
            label: "gateway.capture",
            start: 540,
            duration: 310,
          },
        ],
      },
      { value: "email", label: "email.enqueue", start: 880, duration: 30 },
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
    .children(h.path.attr("d", "m9 18 6-6-6-6"))

const spans = createWaterfallController()

const Message = UiSchema.TaggedEnum({
  Expanded: { expanded: Schema.Array(Schema.String) },
  Selected: { value: Schema.NullOr(Schema.String) },
})

const Example = Html.component({
  name: "Example",
  model: Schema.Struct({
    expanded: Schema.Array(Schema.String),
    value: Schema.NullOr(Schema.String),
  }),
  message: Message,
  events: Log,
}).make({
  init: () => ({ expanded: ["checkout"], value: null }),
  update: ($, message) =>
    Message.match(message, {
      Expanded: ({ expanded }) => $.evolve({ expanded }),
      Selected: ({ value }) =>
        $.evolve({ value }).emit(log(`Selected ${value}`)),
    }),
  view: (h, model) =>
    h.div.attr("data-slot", "stack").children(
      h.div.attr("data-slot", "controls").children(
        h.button
          .attr("type", "button")
          .on("click", () => {
            spans.expandAll()
            return undefined
          })
          .children("Expand All"),
        h.button
          .attr("type", "button")
          .on("click", () => {
            spans.collapseAll()
            return undefined
          })
          .children("Collapse All")
      ),
      Waterfall(h, {
        props: {
          items: trace,
          controller: spans,
          expanded: [...model.expanded],
          value: model.value,
          format: {
            style: "unit",
            unit: "millisecond",
            unitDisplay: "narrow",
          },
        },
        onEmit: (event) =>
          event._tag === "ExpandedChange"
            ? Message.Expanded({ expanded: event.args[0] })
            : event._tag === "ValueChange"
              ? Message.Selected({ value: event.args[0] })
              : undefined,
        view: (waterfall) =>
          waterfall
            .root(h.div)
            .attr("aria-label", "Checkout trace")
            .children(
              waterfall.headerRow(h.div).children(
                waterfall.columnHeader(h.div).children("Span"),
                waterfall
                  .columnHeader(h.div)
                  .attr("aria-label", "Timeline")
                  .children(
                    waterfall.axis(h.div).children(
                      ...waterfall.stateOf("axis").ticks.map((tick) =>
                        waterfall
                          .tick(h.span.key(String(tick.time)), {
                            time: tick.time,
                          })
                          .children(tick.label)
                      )
                    )
                  )
              ),
              ...visibleWaterfallRows(trace, model.expanded).map((visible) => {
                const row = { value: visible.item.value }
                return waterfall
                  .row(h.div.key(visible.item.value), row)
                  .children(
                    waterfall
                      .rowHeader(h.div, row)
                      .children(
                        visible.item.children
                          ? waterfall
                              .indicator(h.span, row)
                              .children(chevron(h))
                          : null,
                        visible.item.label
                      ),
                    waterfall.bar(h.div, row)
                  )
              })
            ),
      })
    ),
})

export { Example }
