import type { Component } from "@effect/ui"
import { BrowserHost } from "@effect/ui/html"
import { Effect, Scope } from "effect"

// Effect UI renders, then starts each element's mount in a fiber of its own,
// which is where a part binds its element. Those fibers run on Effect UI's
// scheduler, which posts tasks with `scheduler.postTask`, or a message where
// there is none. A background task runs once they have, so a spec can press
// keys at once. Neither waits on a timer or a frame, which a spec that
// pauses the clock before the page mounts would hold back.
const task = () =>
  new Promise<void>((resolve) => {
    const tasks = (
      globalThis as {
        scheduler?: {
          postTask?: (run: () => void, options: object) => unknown
        }
      }
    ).scheduler
    if (typeof tasks?.postTask === "function") {
      tasks.postTask(resolve, { priority: "background" })
    } else {
      const channel = new MessageChannel()
      channel.port1.onmessage = () => {
        channel.port1.close()
        resolve()
      }
      channel.port2.postMessage(undefined)
    }
  })

/** Mounts a fixture's root component for the life of the page. */
async function mountEffect(component: Component.Any, root: HTMLElement) {
  const scope = Effect.runSync(Scope.make())
  // Mounting runs synchronously, as a custom element's does, so it never
  // waits on the default scheduler's timer.
  Effect.runSync(
    // A fixture's root needs no services but the browser host's.
    (
      BrowserHost.mountEffect(component as never, {}, root) as Effect.Effect<
        unknown,
        never,
        Scope.Scope
      >
    ).pipe(Scope.provide(scope))
  )
  // A mount fiber can start others, each a task later.
  for (let i = 0; i < 3; i++) {
    await task()
  }
}

export { mountEffect }
