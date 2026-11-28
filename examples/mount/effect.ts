import type { Component } from "@effect/ui"
import { BrowserHost } from "@effect/ui/html"
import { Effect, Exit, Schema, Scope } from "effect"
import { Log } from "../shared/effect/log"

let mounts = 0

// The docs preview shows logged messages in its console pane. An example
// sits in the docs' page, so it leaves the head alone, and its key keeps its
// ids apart from the other examples'.
export function mount(module: { Example: Component.Any }, host: HTMLElement) {
  const scope = Effect.runSync(Scope.make())
  Effect.runSync(
    (
      BrowserHost.mountEffect(module.Example as never, {}, host, {
        head: false,
        key: `example-${++mounts}`,
        onEmit: (event) => {
          if (Schema.is(Log)(event)) {
            host.dispatchEvent(
              new CustomEvent("example-log", {
                bubbles: true,
                detail: event.message,
              })
            )
          }
        },
      }) as Effect.Effect<unknown, never, Scope.Scope>
    ).pipe(Scope.provide(scope))
  )
  return () => Effect.runSync(Scope.close(scope, Exit.void))
}
