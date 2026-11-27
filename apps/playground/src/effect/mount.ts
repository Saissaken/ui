import type { Component } from "@effect/ui"
import { BrowserHost } from "@effect/ui/html"
import { Effect, Scope } from "effect"

// Effect UI renders, then starts each element's mount in a fiber of its own,
// which is where a part binds its element. A frame and a task later, every
// part on the page is bound, so a spec can press keys at once.
const settled = () =>
  new Promise<void>((resolve) =>
    requestAnimationFrame(() => setTimeout(resolve))
  )

/** Mounts a fixture's root component for the life of the page. */
async function mountEffect(component: Component.Any, root: HTMLElement) {
  const scope = Effect.runSync(Scope.make())
  await Effect.runPromise(
    // A fixture's root needs no services but the browser host's.
    (
      BrowserHost.mountEffect(component as never, {}, root) as Effect.Effect<
        unknown,
        never,
        Scope.Scope
      >
    ).pipe(Scope.provide(scope))
  )
  await settled()
}

export { mountEffect }
