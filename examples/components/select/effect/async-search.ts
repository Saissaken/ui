import { Subscription, UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { createAsyncOptions } from "@ui-sdk/effect/async-options"
import { Field } from "@ui-sdk/effect/field"
import { contents } from "@ui-sdk/effect/primitive"
import { Select } from "@ui-sdk/effect/select"
import { Effect, Queue, Schema, Stream } from "effect"

const countryList = [
  { value: "ar", label: "Argentina" },
  { value: "au", label: "Australia" },
  { value: "at", label: "Austria" },
  { value: "be", label: "Belgium" },
  { value: "br", label: "Brazil" },
  { value: "ca", label: "Canada" },
  { value: "cl", label: "Chile" },
  { value: "cn", label: "China" },
  { value: "dk", label: "Denmark" },
  { value: "fi", label: "Finland" },
  { value: "fr", label: "France" },
  { value: "de", label: "Germany" },
  { value: "gr", label: "Greece" },
  { value: "in", label: "India" },
  { value: "ie", label: "Ireland" },
  { value: "it", label: "Italy" },
  { value: "jp", label: "Japan" },
  { value: "mx", label: "Mexico" },
  { value: "nl", label: "Netherlands" },
  { value: "no", label: "Norway" },
  { value: "pt", label: "Portugal" },
  { value: "es", label: "Spain" },
  { value: "se", label: "Sweden" },
  { value: "ch", label: "Switzerland" },
]

function searchCountries(
  query: string,
  { signal, page }: { signal: AbortSignal; page: number }
) {
  return new Promise<{ items: typeof countryList; hasMore: boolean }>(
    (resolve, reject) => {
      const timer = setTimeout(() => {
        const needle = query.trim().toLowerCase()
        const found = countryList.filter((country) =>
          country.label.toLowerCase().includes(needle)
        )
        resolve({
          items: found.slice(page * 6, page * 6 + 6),
          hasMore: found.length > page * 6 + 6,
        })
      }, 400)
      signal.addEventListener("abort", () => {
        clearTimeout(timer)
        reject(signal.reason)
      })
    }
  )
}

const results = createAsyncOptions(searchCountries)

const Country = Schema.Struct({ value: Schema.String, label: Schema.String })
const Status = Schema.Literals(["idle", "loading", "error"])

const Message = UiSchema.TaggedEnum({
  Loaded: { items: Schema.Array(Country), status: Status },
  Queried: { query: Schema.String },
})

const loads = Subscription.make(
  "countries",
  Stream.callback<typeof Message.Type>((queue) =>
    Effect.acquireRelease(
      Effect.sync(() => {
        const unsubscribe = results.subscribe(() => {
          const { items, status } = results.getState()
          Queue.offerUnsafe(queue, Message.Loaded({ items, status }))
        })
        results.reload()
        return unsubscribe
      }),
      (unsubscribe) =>
        Effect.sync(() => {
          unsubscribe()
          results.cancel()
        })
    )
  )
)

const svg = <M>(h: Html.H<M>) =>
  h.svg.attrs({
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    "stroke-width": "2",
    "stroke-linecap": "round",
    "stroke-linejoin": "round",
    "aria-hidden": "true",
  })

const chevron = <M>(h: Html.H<M>) =>
  svg(h).children(h.path.attr("d", "m6 9 6 6 6-6"))

const check = <M>(h: Html.H<M>) =>
  svg(h).children(h.path.attr("d", "M20 6 9 17l-5-5"))

const Example = Html.component({
  name: "Example",
  model: Schema.Struct({
    query: Schema.String,
    items: Schema.Array(Country),
    status: Status,
  }),
  message: Message,
}).make({
  init: () => ({ query: "", items: [], status: "loading" as const }),
  update: ($, message) =>
    Message.match(message, {
      Loaded: ({ items, status }) =>
        $.evolve({ items: () => items, status: () => status }),
      Queried: ({ query }) => $.evolve({ query: () => query }),
    }),
  subscriptions: () => [loads],
  view: (h, model) =>
    Field(h, {
      view: (field) =>
        field.root(h.div).children(
          field.label(h.label).children("Country"),
          Select(h, {
            props: {
              items: [...model.items],
              filter: false,
              status: model.status,
              query: model.query,
              onQueryChange: (next) => results.setQuery(next),
              onLoadMore: () => results.loadMore(),
              placeholder: "Select a country",
            },
            onEmit: (event) =>
              event._tag === "QueryChange"
                ? Message.Queried({ query: event.args[0] })
                : undefined,
            view: (select) => {
              const value = select.stateOf("value")
              const empty = select.stateOf("empty")
              const status = select.stateOf("status")
              return contents(h).children(
                select
                  .trigger(field.control(h.button), { named: true })
                  .children(
                    select
                      .value(h.span)
                      .children(
                        value.placeholder ? "Select a country" : value.label
                      ),
                    chevron(h)
                  ),
                select.present("content")
                  ? select.content(h.div).children(
                      select.input(h.input).attrs({
                        "aria-label": "Search countries",
                        placeholder: "Search countries…",
                      }),
                      select.present("empty")
                        ? select
                            .empty(h.div)
                            .children(
                              empty.empty && !empty.loading
                                ? `No countries match “${empty.query}”.`
                                : null
                            )
                        : null,
                      select.list(h.div).children(
                        ...model.items.map((item) => {
                          const indicator = { item: item.value }
                          return select
                            .item(h.div.key(item.value), {
                              value: item.value,
                              label: item.label,
                            })
                            .children(
                              item.label,
                              select.present("item-indicator", indicator)
                                ? select
                                    .itemIndicator(h.span, indicator)
                                    .children(check(h))
                                : null
                            )
                        })
                      ),
                      select.present("status")
                        ? select
                            .status(h.div)
                            .children(
                              status.loading
                                ? "Loading…"
                                : status.status === "error"
                                  ? "Couldn't load countries."
                                  : `${status.count} shown`
                            )
                        : null
                    )
                  : null
              )
            },
          })
        ),
    }),
})

export { Example }
