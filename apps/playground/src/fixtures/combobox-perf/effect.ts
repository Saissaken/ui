import { Html } from "@effect/ui/html"
import { Combobox } from "@ui-sdk/effect/combobox"
import { contents } from "@ui-sdk/effect/primitive"
import { Schema } from "effect"
import { countRender, perfItems, perfSize } from "tests/fixtures/perf.ts"
import { mountEffect } from "../../effect/mount"

// A long combobox for the counts specs. Every other option reads
// `highlighted` as it renders, so specs can tell plain options' renders from
// watched ones. Each counts a render every time the combobox's view builds it.
function fixture() {
  const items = perfItems(perfSize())
  return Html.component({
    name: "Fixture",
    model: Schema.Null,
    message: Schema.Never,
  }).make({
    init: () => null,
    update: ($) => $.model,
    view: (h) =>
      h.div.class("fixture").children(
        h.button("Before"),
        Combobox(h, {
          view: (combobox) =>
            contents(h).children(
              combobox
                .input(h.input)
                .attr("aria-label", "Search")
                .class("input"),
              combobox.present("content")
                ? combobox
                    .content(h.div)
                    .class("popup list-popup")
                    .children(
                      combobox.list(h.div).children(
                        ...items.map((item, index) => {
                          const props = { value: item.value, label: item.label }
                          const option = combobox
                            .item(h.div.key(item.value), props)
                            .class("item")
                          if (index % 2) {
                            countRender("watched")
                            return option.children(
                              combobox.stateOf("item", props).highlighted
                                ? "→ "
                                : "",
                              item.label
                            )
                          }
                          countRender("plain")
                          return option.children(item.label)
                        })
                      )
                    )
                : null,
              combobox.formInput(h.textarea)
            ),
        }),
        h.button("After")
      ),
  })
}

function mount(root: HTMLElement) {
  return mountEffect(fixture(), root)
}

export { fixture, mount }
