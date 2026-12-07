import { Html } from "effect/ui/html"
import { Menu, menuArrow } from "@ui-sdk/effect/menu"
import { contents } from "@ui-sdk/effect/primitive"
import { Schema } from "effect"
import {
  menuArrowContentOptions,
  menuArrowFixture,
  menuArrowOptions,
} from "tests/fixtures/menu-arrow.ts"
import { mountEffect } from "../../effect/mount"

const MenuWithArrow = Menu.with(menuArrow)

// What's read from the URL belongs to one render.
function fixture() {
  const options = menuArrowOptions()
  const placement = menuArrowContentOptions()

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
        MenuWithArrow(h, {
          props: options,
          view: (menu) => {
            const content = menu
              .content(h.div, placement)
              .class("popup")
              .children(
                menu.present("arrow") ? menu.arrow(h.div).class("arrow") : null,
                ...menuArrowFixture.items.map((item) =>
                  menu
                    .item(h.div.key(item), { value: item })
                    .class("item")
                    .children(item)
                )
              )
            return contents(h).children(
              menu.trigger(h.button).children(menuArrowFixture.trigger),
              menu.present("content", placement)
                ? menu.present("viewport")
                  ? menu.viewport(h.div).children(content)
                  : content
                : null
            )
          },
        }),
        h.button("After")
      ),
  })
}

function mount(root: HTMLElement) {
  return mountEffect(fixture(), root)
}

export { fixture, mount }
