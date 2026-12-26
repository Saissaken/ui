// @vitest-environment jsdom
import { describe, expect, test } from "vitest"
import { dateInput } from "../src/components/date-input/date-input"
import { segmentsFor } from "../src/components/date-input/date-input-api"
import type { EditableType } from "../src/components/date-input/date-input-model"
import { numberInput } from "../src/components/number-input/number-input"
import { select } from "../src/components/select/select"
import { expectNoMissedUpdates, type Part } from "./selects"

// Typing into one field of a control reaches the parts that show it, and the
// parts that show none of it, like a date's separators, stay still.

const key = (name: string) =>
  ({ key: name, preventDefault() {} }) as unknown as KeyboardEvent
const typed = (data: string) =>
  ({
    data,
    inputType: "insertText",
    cancelable: true,
    preventDefault() {},
  }) as unknown as InputEvent

describe("date input segments select on their own field", () => {
  test("no part misses a change", async () => {
    const options = { id: "d", defaultValue: "2026-01-31", locale: "en-US" }
    const instance = dateInput(options)
    const { api } = instance
    const segments = segmentsFor(instance.part("root").store.get())
    const parts: Part[] = [
      { slot: "root", props: {} },
      ...segments.map((segment) => ({ slot: "segment", props: { segment } })),
    ]
    const el = {} as HTMLElement
    const type = (segment: EditableType, data: string) => () =>
      api.internal.beforeinput(typed(data), segment, el)
    const press = (segment: EditableType, name: string) => () =>
      api.internal.keydown(key(name), segment, el)
    const heard = await expectNoMissedUpdates(instance, parts, [
      ["start typing in the month", type("month", "1")],
      ["finish the month", type("month", "2")],
      ["type the year's first digit", type("year", "2")],
      ["type its second", type("year", "0")],
      ["type the month's first digit", type("month", "0")],
      ["finish the month as February", type("month", "2")],
      ["step the day", press("day", "ArrowUp")],
      ["empty the day", press("day", "Backspace")],
      ["set the value", () => api.setValue("2024-02-29")],
      ["clear it", () => api.clear()],
      [
        "change the bound",
        () => instance.setOptions({ ...options, min: "2030-01-01" }),
      ],
      [
        "change the locale",
        () => instance.setOptions({ ...options, locale: "de-DE" }),
      ],
      ["disable it", () => instance.setOptions({ ...options, disabled: true })],
      ["reset", () => api.internal.reset()],
    ])
    // The root, the year and the day, whose last day depends on the year.
    expect(heard["type its second"]).toBe(3)
    // The root, the month, the day it clamps, and the year, whose digits stop
    // showing as typed.
    expect(heard["type the month's first digit"]).toBe(4)
  })
})

describe("number input parts skip what they don't show", () => {
  test("no part misses a change", async () => {
    const options = { id: "n", defaultValue: 5, min: -10, max: 100 }
    const instance = numberInput(options)
    const { api } = instance
    const { store } = instance.part("root")
    const parts: Part[] = [
      { slot: "root", props: {} },
      { slot: "group", props: {} },
      { slot: "control", props: {} },
    ]
    const heard = await expectNoMissedUpdates(instance, parts, [
      ["type a number", () => api.internal.type("12")],
      ["type what isn't one yet", () => api.internal.type("12.")],
      ["commit", () => api.internal.commitText()],
      ["step", () => api.internal.keydown(key("ArrowUp"))],
      ["release the key", () => api.internal.keyup(key("ArrowUp"))],
      ["set the highest value", () => api.setValue(100)],
      ["start a scrub", () => store.set({ scrubbing: true })],
      ["move the cursor", () => store.set({ cursor: { x: 1, y: 2 } })],
      ["end the scrub", () => store.set({ scrubbing: false, cursor: null })],
      ["read the platform", () => store.set({ platform: "ios" })],
      ["read the page's language", () => store.set({ pageLocale: "de-DE" })],
      [
        "change the format",
        () => instance.setOptions({ ...options, format: { style: "percent" } }),
      ],
      ["change the step", () => instance.setOptions({ ...options, step: 0.5 })],
      ["disable it", () => instance.setOptions({ ...options, disabled: true })],
      ["reset", () => api.internal.reset()],
    ])
    // The control alone shows the text and what shapes it.
    expect(heard["type what isn't one yet"]).toBe(1)
    expect(heard["read the page's language"]).toBe(1)
    expect(heard["move the cursor"]).toBe(0)
  })
})

describe("a select's value hears its value and labels", () => {
  test("no part misses a change", async () => {
    const fruits = [
      { value: "apple", label: "Apple" },
      { value: "banana", label: "Banana" },
      { value: "cherry", label: "Cherry" },
    ]
    const options = { id: "s", defaultValue: "banana" }
    const instance = select(options)
    const { api } = instance
    const { listbox } = api.internal
    const highlight = (value: string) => () =>
      listbox.highlight(value, { focus: false })
    const recent = (label: string) => () =>
      instance.setOptions({
        ...options,
        placeholder: "Choose",
        emptyItems: [{ value: "apple", label }],
      })
    const heard = await expectNoMissedUpdates(
      instance,
      [
        { slot: "value", props: {} },
        { slot: "value", props: { maxLabels: 1, placeholder: "Pick" } },
      ],
      [
        ["open", () => api.setOpen(true)],
        [
          "mount the items",
          () =>
            fruits.forEach((item) =>
              listbox.register(
                item.value,
                document.createElement("div"),
                () => item
              )
            ),
        ],
        ["highlight an item", highlight("apple")],
        ["highlight another", highlight("cherry")],
        ["search", () => api.internal.store.set({ searchable: true })],
        ["type", () => api.setQuery("a")],
        ["choose an item", () => api.internal.choose("apple")],
        ["close", () => api.setOpen(false)],
        [
          "change the placeholder",
          () => instance.setOptions({ ...options, placeholder: "Choose" }),
        ],
        ["list the value as recent", recent("Green apple")],
        ["rename it there", recent("Red apple")],
        ["clear", () => api.clear()],
      ]
    )
    expect(heard["highlight another"]).toBe(0)
    expect(heard["type"]).toBe(0)
  })
})
