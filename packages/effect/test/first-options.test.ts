import { definePrimitive } from "@ui-sdk/core"
import { Html } from "effect/ui/html"
import { Effect, Schema } from "effect"
import { setFlagsFromString } from "node:v8"
import { runInNewContext } from "node:vm"
import { expect, it } from "vitest"
import { createParts } from "../src/create-parts"
import { mounted, tick } from "./helpers"

setFlagsFromString("--expose-gc")
const gc = runInNewContext("gc") as () => void

const waveform = definePrimitive({
  name: "waveform",
  state: (_options: { samples?: object }) => ({}),
  api: () => ({}),
  slots: (slot) => ({ root: slot<{}, {}>({}) }),
})

const Waveform = createParts(waveform, { root: "div" })

let first: object | undefined = { channels: [new Float32Array(16)] }
const firstRef = new WeakRef(first)

const Page = Html.component({
  name: "Page",
  model: Schema.Number,
  message: Schema.TaggedUnion({ Next: {} }),
}).make({
  init: () => 0,
  update: ($) => $.model + 1,
  view: (h, renders) =>
    h.div(
      h.button
        .class("next")
        .on("click", () => ({ _tag: "Next" as const }))
        .children("Next"),
      Waveform(h, {
        props: {
          samples:
            renders === 0 && first
              ? first
              : { channels: [new Float32Array(16).fill(renders)] },
        },
        view: (parts) => parts.root(h.div),
      })
    ),
})

// Like React's (#2422): a component lets go of the options it first rendered
// with once it renders with others. Each render's samples differ, since Effect
// UI keeps props that are equal by value.
it("a component lets go of its first options once it renders with others", () =>
  mounted(Page, (app) =>
    Effect.gen(function* () {
      first = undefined
      for (let index = 0; index < 3; index++) {
        app.querySelector<HTMLButtonElement>(".next")!.click()
        yield* tick
      }
      yield* tick
      gc()
      yield* tick
      gc()
      expect(firstRef.deref()).toBeUndefined()
    })
  ))
