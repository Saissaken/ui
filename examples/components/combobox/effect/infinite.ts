import { Subscription, UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { createAsyncOptions } from "@ui-sdk/effect/async-options"
import { Combobox } from "@ui-sdk/effect/combobox"
import { contents } from "@ui-sdk/effect/primitive"
import { Effect, Queue, Schema, Stream } from "effect"

const movieTitles = [
  "The Shawshank Redemption",
  "The Godfather",
  "The Dark Knight",
  "Pulp Fiction",
  "Schindler's List",
  "The Lord of the Rings",
  "Fight Club",
  "Forrest Gump",
  "Inception",
  "The Matrix",
  "Goodfellas",
  "Interstellar",
  "Parasite",
  "Spirited Away",
  "Whiplash",
  "The Prestige",
  "The Departed",
  "Gladiator",
  "Alien",
  "Casablanca",
  "Amélie",
  "Arrival",
]

function searchMoviePages(
  query: string,
  { signal, page }: { signal: AbortSignal; page: number }
) {
  return new Promise<{
    items: { value: string; label: string }[]
    hasMore: boolean
  }>((resolve, reject) => {
    const timer = setTimeout(() => {
      const needle = query.trim().toLowerCase()
      const found = movieTitles
        .filter((title) => title.toLowerCase().includes(needle))
        .map((title) => ({
          value: title.toLowerCase().replace(/\W+/g, "-"),
          label: title,
        }))
      resolve({
        items: found.slice(page * 5, page * 5 + 5),
        hasMore: found.length > page * 5 + 5,
      })
    }, 500)
    signal.addEventListener("abort", () => {
      clearTimeout(timer)
      reject(signal.reason)
    })
  })
}

const movies = createAsyncOptions(searchMoviePages)

const Movie = Schema.Struct({ value: Schema.String, label: Schema.String })
const Status = Schema.Literals(["idle", "loading", "error"])

const Message = UiSchema.TaggedEnum({
  Loaded: {
    items: Schema.Array(Movie),
    status: Status,
    hasMore: Schema.Boolean,
  },
})

const loads = Subscription.make(
  "movies",
  Stream.callback<typeof Message.Type>((queue) =>
    Effect.acquireRelease(
      Effect.sync(() => {
        const unsubscribe = movies.subscribe(() => {
          const { items, status, hasMore } = movies.getState()
          Queue.offerUnsafe(queue, Message.Loaded({ items, status, hasMore }))
        })
        movies.reload()
        return unsubscribe
      }),
      (unsubscribe) =>
        Effect.sync(() => {
          unsubscribe()
          movies.cancel()
        })
    )
  )
)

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
    .children(h.path.attr("d", "m6 9 6 6 6-6"))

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

const Example = Html.component({
  name: "Example",
  model: Schema.Struct({
    items: Schema.Array(Movie),
    status: Status,
    hasMore: Schema.Boolean,
  }),
  message: Message,
}).make({
  init: () => ({ items: [], status: "loading" as const, hasMore: false }),
  update: ($, message) =>
    Message.match(message, {
      Loaded: ({ items, status, hasMore }) => $.set({ items, status, hasMore }),
    }),
  subscriptions: () => [loads],
  view: (h, model) =>
    Combobox(h, {
      props: {
        items: [...model.items],
        filter: false,
        status: model.status,
        onQueryChange: (query, details) => movies.setQuery(query, details),
        onLoadMore: () => movies.loadMore(),
      },
      view: (combobox) => {
        const status = combobox.stateOf("status")
        const empty = combobox.stateOf("empty")
        return contents(h).children(
          h.div
            .attr("data-slot", "stack")
            .children(
              combobox.label(h.label).children("Movie"),
              h.div
                .attr("data-slot", "row")
                .children(
                  combobox.input(h.input).attr("placeholder", "Search movies…"),
                  combobox
                    .trigger(h.button)
                    .attr("aria-label", "Show movies")
                    .children(chevron(h))
                )
            ),
          combobox.present("content")
            ? combobox.content(h.div).children(
                combobox.present("empty")
                  ? combobox
                      .empty(h.div)
                      .children(
                        empty.empty && !empty.loading
                          ? "No movies found."
                          : null
                      )
                  : null,
                combobox.list(h.div).children(
                  ...model.items.map((movie) => {
                    const key = combobox.api.internal.keyOf(movie.value)
                    const indicator = { item: key }
                    return combobox
                      .item(h.div.key(key), {
                        value: movie.value,
                        label: movie.label,
                      })
                      .children(
                        movie.label,
                        combobox.present("item-indicator", indicator)
                          ? combobox
                              .itemIndicator(h.span, indicator)
                              .children(check(h))
                          : null
                      )
                  })
                ),
                combobox.present("status")
                  ? combobox
                      .status(h.div)
                      .children(
                        status.loading
                          ? "Loading more…"
                          : model.hasMore
                            ? `${status.count} loaded`
                            : `All ${status.count}`
                      )
                  : null
              )
            : null
        )
      },
    }),
})

export { Example }
