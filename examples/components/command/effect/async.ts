import { Subscription, UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { createAsyncOptions } from "@ui-sdk/effect/async-options"
import { Command } from "@ui-sdk/effect/command"
import { Effect, Queue, Schema, Stream } from "effect"

function searchIssues(query: string, { signal }: { signal: AbortSignal }) {
  const issues = [
    "Fix login redirect",
    "Dark mode flicker",
    "Add billing page",
    "Search is slow",
    "Update dependencies",
    "Crash on upload",
    "Export to CSV",
    "Keyboard shortcuts help",
  ]
  return new Promise<{ value: string; label: string }[]>((resolve, reject) => {
    const timer = setTimeout(() => {
      const needle = query.trim().toLowerCase()
      resolve(
        issues
          .filter((issue) => issue.toLowerCase().includes(needle))
          .map((issue) => ({
            value: issue.toLowerCase().replaceAll(" ", "-"),
            label: issue,
          }))
      )
    }, 400)
    signal.addEventListener("abort", () => {
      clearTimeout(timer)
      reject(new DOMException("Aborted", "AbortError"))
    })
  })
}

const issues = createAsyncOptions(searchIssues, { debounce: 250 })

const Issue = Schema.Struct({ value: Schema.String, label: Schema.String })
const Status = Schema.Literals(["idle", "loading", "error"])

const Message = UiSchema.TaggedEnum({
  Loaded: { items: Schema.Array(Issue), status: Status },
})

const loads = Subscription.make(
  "issues",
  Stream.callback<typeof Message.Type>((queue) =>
    Effect.acquireRelease(
      Effect.sync(() => {
        const unsubscribe = issues.subscribe(() => {
          const { items, status } = issues.getState()
          Queue.offerUnsafe(queue, Message.Loaded({ items, status }))
        })
        issues.reload()
        return unsubscribe
      }),
      (unsubscribe) =>
        Effect.sync(() => {
          unsubscribe()
          issues.cancel()
        })
    )
  )
)

const Example = Html.component({
  name: "Example",
  model: Schema.Struct({ items: Schema.Array(Issue), status: Status }),
  message: Message,
}).make({
  init: () => ({ items: [], status: "loading" as const }),
  update: ($, message) =>
    Message.match(message, {
      Loaded: ({ items, status }) => $.set({ items, status }),
    }),
  subscriptions: () => [loads],
  view: (h, model) =>
    Command(h, {
      props: {
        filter: false,
        status: model.status,
        onQueryChange: (query, details) => issues.setQuery(query, details),
        onLoadMore: () => issues.loadMore(),
      },
      view: (command) => {
        const status = command.stateOf("status")
        const empty = command.stateOf("empty")
        return command.root(h.div).children(
          command.input(h.input).attrs({
            "aria-label": "Search issues",
            placeholder: "Search issues…",
          }),
          command
            .status(h.div)
            .children(
              status.loading
                ? "Searching…"
                : `${status.count} ${status.count === 1 ? "issue" : "issues"}`
            ),
          command
            .empty(h.div)
            .children(
              empty.empty && !empty.loading
                ? `No issues match “${empty.query}”.`
                : null
            ),
          command.list(h.div).children(
            ...model.items.map((issue) =>
              command
                .item(h.div.key(issue.value), {
                  value: issue.value,
                  label: issue.label,
                })
                .children(issue.label)
            )
          )
        )
      },
    }),
})

export { Example }
