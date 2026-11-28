import { Command, UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Timeline } from "@ui-sdk/effect/timeline"
import { Effect, Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

const updates = [
  {
    id: 1,
    author: "Ada",
    date: "2026-11-10",
    time: "Nov 10",
    text: "Shipped the new onboarding flow.",
  },
  {
    id: 2,
    author: "Grace",
    date: "2026-11-10",
    time: "Nov 10",
    text: "Fixed the flaky upload test.",
  },
  {
    id: 3,
    author: "Linus",
    date: "2026-11-09",
    time: "Nov 9",
    text: "Moved the docs to the new theme.",
  },
  {
    id: 4,
    author: "Margaret",
    date: "2026-11-09",
    time: "Nov 9",
    text: "Wrote the launch checklist.",
  },
  {
    id: 5,
    author: "Ada",
    date: "2026-11-08",
    time: "Nov 8",
    text: "Cut search latency in half.",
  },
  {
    id: 6,
    author: "Grace",
    date: "2026-11-07",
    time: "Nov 7",
    text: "Added keyboard shortcuts to the editor.",
  },
  {
    id: 7,
    author: "Linus",
    date: "2026-11-06",
    time: "Nov 6",
    text: "Cleaned up the old billing code.",
  },
  {
    id: 8,
    author: "Margaret",
    date: "2026-11-05",
    time: "Nov 5",
    text: "Ran the accessibility review.",
  },
  {
    id: 9,
    author: "Ada",
    date: "2026-11-04",
    time: "Nov 4",
    text: "Started the mobile layout.",
  },
]

const pageSize = 3

const Message = UiSchema.TaggedEnum({
  LoadedMore: {},
  Arrived: {},
})

const Load = Command.make("Load", {}, () =>
  Effect.sleep("600 millis").pipe(Effect.as(Message.Arrived()))
)

const Model = Schema.Struct({ count: Schema.Number, busy: Schema.Boolean })

const Example = Html.component({
  name: "Example",
  model: Model,
  message: Message,
  events: Log,
}).make({
  init: () => ({ count: pageSize, busy: false }),
  update: ($, message) =>
    Message.match(message, {
      LoadedMore: () =>
        $.model.busy || $.model.count >= updates.length
          ? $.model
          : $.evolve({ busy: true }).run(Load.make({})),
      Arrived: () =>
        $.evolve({ count: $.model.count + pageSize, busy: false }).emit(
          log(`Loaded ${pageSize} more updates`)
        ),
    }),
  view: (h, { count, busy }) =>
    h.div.attr("data-slot", "stack").children(
      h.div.attr("data-slot", "controls").children(
        h.button
          .attr("disabled", busy || count >= updates.length ? "" : undefined)
          .on("click", () => Message.LoadedMore())
          .children(busy ? "Loading…" : "Load More")
      ),
      Timeline(h, {
        props: { feed: true, busy },
        view: (timeline) =>
          timeline
            .root(h.div)
            .attr("aria-label", "Team updates")
            .children(
              ...updates.slice(0, count).map((update) => {
                const item = { value: String(update.id) }
                return timeline
                  .item(h.div.key(String(update.id)), item)
                  .children(
                    timeline.marker(h.div, item),
                    timeline.connector(h.div, item),
                    timeline.title(h.div, item).children(update.author),
                    timeline
                      .time(h.time, item)
                      .attr("datetime", update.date)
                      .children(update.time),
                    timeline.description(h.div, item).children(update.text)
                  )
              })
            ),
      })
    ),
})

export { Example }
