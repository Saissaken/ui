import { Subscription, UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { createAsyncOptions } from "@ui-sdk/effect/async-options"
import { Autocomplete } from "@ui-sdk/effect/autocomplete"
import { contents } from "@ui-sdk/effect/primitive"
import { Effect, Queue, Schema, Stream } from "effect"

function searchCities(query: string, { signal }: { signal: AbortSignal }) {
  const cities = [
    "Amsterdam",
    "Athens",
    "Barcelona",
    "Berlin",
    "Boston",
    "Brussels",
    "Buenos Aires",
    "Cairo",
    "Chicago",
    "Copenhagen",
    "Dublin",
    "Lisbon",
    "London",
    "Los Angeles",
    "Madrid",
    "Paris",
    "Prague",
    "Rome",
    "Seoul",
    "Tokyo",
  ]
  return new Promise<string[]>((resolve, reject) => {
    const timer = setTimeout(() => {
      const needle = query.trim().toLowerCase()
      resolve(cities.filter((city) => city.toLowerCase().startsWith(needle)))
    }, 300)
    signal.addEventListener("abort", () => {
      clearTimeout(timer)
      reject(new DOMException("Aborted", "AbortError"))
    })
  })
}

const results = createAsyncOptions(searchCities, { debounce: 200 })

const Status = Schema.Literals(["idle", "loading", "error"])

const Message = UiSchema.TaggedEnum({
  Loaded: { items: Schema.Array(Schema.String), status: Status },
})

const loads = Subscription.make(
  "results",
  Stream.callback<typeof Message.Type>((queue) =>
    Effect.acquireRelease(
      Effect.sync(() =>
        results.subscribe(() => {
          const { items, status } = results.getState()
          Queue.offerUnsafe(queue, Message.Loaded({ items, status }))
        })
      ),
      (unsubscribe) =>
        Effect.sync(() => {
          unsubscribe()
          results.cancel()
        })
    )
  )
)

const Example = Html.component({
  name: "Example",
  model: Schema.Struct({ items: Schema.Array(Schema.String), status: Status }),
  message: Message,
}).make({
  init: () => ({ items: [], status: "idle" as const }),
  update: ($, message) =>
    Message.match(message, {
      Loaded: ({ items, status }) => $.set({ items, status }),
    }),
  subscriptions: () => [loads],
  view: (h, model) =>
    Autocomplete(h, {
      props: {
        items: [...model.items],
        filter: false,
        status: model.status,
        onValueChange: (value) => results.setQuery(value),
        onLoadMore: () => results.loadMore(),
      },
      view: (autocomplete) => {
        const status = autocomplete.stateOf("status")
        const empty = autocomplete.stateOf("empty")
        return contents(h).children(
          h.div
            .attr("data-slot", "stack")
            .children(
              autocomplete.label(h.label).children("City"),
              autocomplete.input(h.input).attr("placeholder", "e.g. Paris")
            ),
          autocomplete.present("content")
            ? autocomplete
                .content(h.div)
                .children(
                  autocomplete
                    .status(h.div)
                    .children(
                      status.loading
                        ? "Searching…"
                        : status.count
                          ? `${status.count} ${status.count === 1 ? "city" : "cities"}`
                          : ""
                    ),
                  autocomplete
                    .empty(h.div)
                    .children(
                      empty.empty && !empty.loading
                        ? `No cities start with “${empty.query}”.`
                        : null
                    ),
                  autocomplete
                    .list(h.div)
                    .children(
                      ...(autocomplete.stateOf("list").items as string[]).map(
                        (city) =>
                          autocomplete
                            .item(h.div.key(city), { value: city })
                            .children(city)
                      )
                    )
                )
            : null
        )
      },
    }),
})

export { Example }
