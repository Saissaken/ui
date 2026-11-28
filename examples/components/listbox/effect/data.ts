import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Listbox, type ListData } from "@ui-sdk/effect/listbox"
import { Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

type Plan = { id: string; price: number }

const plans = [
  { value: { id: "hobby", price: 0 }, label: "Hobby" },
  { value: { id: "pro", price: 20 }, label: "Pro" },
  { value: { id: "team", price: 50 }, label: "Team" },
  {
    value: { id: "enterprise", price: 200 },
    label: "Enterprise",
    disabled: true,
  },
] satisfies ListData<Plan>

const check = <M>(h: Html.H<M>) =>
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
    .children(h.path.attr("d", "M20 6 9 17l-5-5"))

const Message = UiSchema.TaggedEnum({
  Changed: {
    plan: Schema.NullOr(
      Schema.Struct({ id: Schema.String, price: Schema.Number })
    ),
  },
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
      Changed: ({ plan }) =>
        $.emit(log(plan ? `${plan.id}, $${plan.price} a month` : "No plan")),
    }),
  view: (h) =>
    Listbox(h, {
      props: {
        items: plans,
        defaultValue: plans[1].value,
        itemToValue: (plan: Plan) => plan.id,
        isItemEqualToValue: (plan: Plan, selected: Plan) =>
          plan.id === selected.id,
      },
      onEmit: (event) =>
        event._tag === "ValueChange"
          ? Message.Changed({ plan: event.args[0] as Plan | null })
          : undefined,
      view: (listbox) =>
        listbox
          .root(h.div)
          .attr("aria-label", "Plan")
          .children(
            ...plans.map((plan) => {
              const key = listbox.api.internal.keyOf(plan.value)
              const indicator = { item: key }
              return listbox
                .item(h.div.key(key), {
                  value: plan.value,
                  disabled: "disabled" in plan ? plan.disabled : undefined,
                })
                .children(
                  plan.label,
                  listbox.present("item-indicator", indicator)
                    ? listbox
                        .itemIndicator(h.span, indicator)
                        .children(check(h))
                    : null
                )
            })
          ),
    }),
})

export { Example }
