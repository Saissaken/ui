import { Subscription, UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { contents } from "@ui-sdk/effect/primitive"
import { Select } from "@ui-sdk/effect/select"
import { createToaster, ToastRegion } from "@ui-sdk/effect/toast"
import { Effect, Schema, Stream } from "effect"

const sides = [
  { value: "top", label: "Top" },
  { value: "bottom", label: "Bottom" },
]
const aligns = [
  { value: "start", label: "Start" },
  { value: "center", label: "Center" },
  { value: "end", label: "End" },
]

const Side = Schema.Literals(["top", "bottom"])
const Align = Schema.Literals(["start", "center", "end"])

const Message = UiSchema.TaggedEnum({
  ChoseSide: { side: Side },
  ChoseAlign: { align: Align },
})

const toast = createToaster()

const DismissOnLeave = Subscription.make(
  "dismiss-on-leave",
  Stream.callback<never>(() =>
    Effect.acquireRelease(Effect.void, () => Effect.sync(() => toast.dismiss()))
  )
)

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

function choice<M>(
  h: Html.H<M>,
  label: string,
  options: ReadonlyArray<{ value: string; label: string }>,
  value: string,
  choose: (value: string) => M
) {
  return Select(h, {
    key: label,
    props: { items: [...options], value },
    onEmit: (event) =>
      event._tag === "ValueChange" && typeof event.args[0] === "string"
        ? choose(event.args[0])
        : undefined,
    view: (select) => {
      const shown = select.stateOf("value")
      return contents(h).children(
        select.label(h.div).children(label),
        select
          .trigger(h.button)
          .children(
            select
              .value(h.span)
              .children(shown.placeholder ? null : shown.label),
            icon(h).children(h.path.attr("d", "m6 9 6 6 6-6"))
          ),
        select.present("content")
          ? select.content(h.div).children(
              ...options.map((option) => {
                const key = select.api.internal.keyOf(option.value)
                const indicator = { item: key }
                return select
                  .item(h.div.key(key), option)
                  .children(
                    option.label,
                    select.present("item-indicator", indicator)
                      ? select
                          .itemIndicator(h.span, indicator)
                          .children(
                            icon(h).children(
                              h.path.attr("d", "M20 6 9 17l-5-5")
                            )
                          )
                      : null
                  )
              })
            )
          : null,
        select.formInput(h.textarea)
      )
    },
  })
}

const Example = Html.component({
  name: "Example",
  model: Schema.Struct({ side: Side, align: Align }),
  message: Message,
}).make({
  init: () => ({ side: "bottom" as const, align: "end" as const }),
  update: ($, message) =>
    Message.match(message, {
      ChoseSide: ({ side }) => $.evolve({ side }),
      ChoseAlign: ({ align }) => $.evolve({ align }),
    }),
  subscriptions: () => [DismissOnLeave],
  view: (h, model) =>
    h.div.attr("data-slot", "stack").children(
      h.div.attr("data-slot", "controls").children(
        choice(h, "Side", sides, model.side, (side) =>
          Message.ChoseSide({ side: side as typeof Side.Type })
        ),
        choice(h, "Align", aligns, model.align, (align) =>
          Message.ChoseAlign({ align: align as typeof Align.Type })
        )
      ),
      h.button
        .on("click", () => {
          toast("Event created", { description: "Friday, June 12 at 10:00 AM" })
          return undefined
        })
        .children("Create Event"),
      ToastRegion(h, {
        key: "region",
        props: { toaster: toast, side: model.side, align: model.align },
        view: (region) =>
          region.region(h.section).children(
            region.list(h.ol).children(
              ...region.stateOf("region").toasts.map(({ toast: item }) => {
                const part = { id: item.id }
                return region
                  .root(h.li.key(item.id), part)
                  .children(
                    h.div
                      .attr("data-slot", "stack")
                      .children(
                        item.title != null
                          ? region
                              .title(h.div, part)
                              .children(String(item.title))
                          : null,
                        item.description != null
                          ? region
                              .description(h.div, part)
                              .children(String(item.description))
                          : null
                      )
                  )
              })
            )
          ),
      })
    ),
})

export { Example }
