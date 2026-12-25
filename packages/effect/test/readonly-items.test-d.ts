// Compiled by `pnpm typecheck`, never run. List items in `props` can be
// readonly arrays, like a list declared `as const`.
import type { Html } from "effect/ui/html"
import { Autocomplete } from "../src/autocomplete"
import { Combobox } from "../src/combobox"
import { Command } from "../src/command"
import { Listbox } from "../src/listbox"
import { Select } from "../src/select"

declare const h: Html.H<never>
declare const fruits: readonly { value: string; label: string }[]
declare const groups: readonly {
  type: "group"
  label: string
  items: readonly string[]
}[]

const combobox = Combobox(h, {
  props: { items: fruits, emptyItems: groups },
  view: (combobox) => combobox.root(h.div),
})
const select = Select(h, {
  props: { items: fruits, emptyItems: groups },
  view: (select) => select.root(h.div),
})
const autocomplete = Autocomplete(h, {
  props: { items: fruits, emptyItems: groups },
  view: (autocomplete) => autocomplete.input(h.input),
})
const command = Command(h, {
  props: { items: fruits, emptyItems: groups },
  view: (command) => command.root(h.div),
})
const listbox = Listbox(h, {
  props: { items: groups },
  view: (listbox) => listbox.root(h.div),
})

export { autocomplete, combobox, command, listbox, select }
