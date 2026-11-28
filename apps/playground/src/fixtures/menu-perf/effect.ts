import { Html } from "@effect/ui/html"
import { Menu } from "@ui-sdk/effect/menu"
import { contents } from "@ui-sdk/effect/primitive"
import { Schema } from "effect"
import { countRender, perfItems, perfSize } from "tests/fixtures/perf.ts"
import { mountEffect } from "../../effect/mount"

// A long menu for the counts specs. Every other item reads `highlighted` as
// it renders, so specs can tell plain items' renders from watched ones. A
// checkbox item at the end changes state that only it and its indicator show.
// The menu's view builds every item, so each counts every time the menu's
// view runs, whatever changed.
function fixture() {
  const items = perfItems(perfSize())
  const indicator = {
    id: "wrap",
    item: "checkbox-item" as const,
    itemKey: "wrap",
  }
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
        Menu(h, {
          view: (menu) =>
            contents(h).children(
              menu.trigger(h.button).children("File"),
              menu.present("content")
                ? menu
                    .content(h.div)
                    .class("popup")
                    .style({ maxHeight: "320px", overflow: "auto" })
                    .children(
                      ...items.map((item, index) => {
                        const part = { value: item.value }
                        if (index % 2) {
                          countRender("watched")
                          return menu
                            .item(h.div.key(item.value), part)
                            .class("item")
                            .children(
                              menu.stateOf("item", part).highlighted
                                ? "→ "
                                : "",
                              item.label
                            )
                        }
                        countRender("plain")
                        return menu
                          .item(h.div.key(item.value), part)
                          .class("item")
                          .children(item.label)
                      }),
                      (countRender("checkbox"),
                      menu
                        .checkboxItem(h.div.key("wrap"), { value: "wrap" })
                        .class("item")
                        .children(
                          menu.present("item-indicator", indicator)
                            ? menu
                                .itemIndicator(h.span, indicator)
                                .children("✓")
                            : null,
                          "Wrap lines"
                        ))
                    )
                : null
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
