import { Html } from "effect/ui/html"
import { Schema } from "effect"
import { Combobox } from "@ui-sdk/effect/combobox"
import { Field } from "@ui-sdk/effect/field"
import { contents } from "@ui-sdk/effect/primitive"
import { fieldPopupFixture as f } from "tests/fixtures/field.ts"
import { presentationOption } from "tests/fixtures/presentation.ts"
import { mountEffect } from "../../effect/mount"

// The input takes the field's control part, or with ?in-popup, where the
// input is in the popup, the trigger does. While the popup presents as a
// sheet, the view renders the input in its header, and it stays the control.
function fixture() {
  const inPopup = new URLSearchParams(location.search).has("in-popup")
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
        Field(h, {
          view: (field) =>
            field.root(h.div).children(
              field.label(h.label).children(f.project.label),
              Combobox(h, {
                props: presentationOption(),
                view: (combobox) => {
                  const sheet = combobox.present("header")
                  const input = inPopup
                    ? combobox
                        .input(h.input.key("input"))
                        .attr("aria-label", f.project.search)
                    : combobox
                        .input(field.control(h.input.key("input")))
                        .class("input")
                  const content = combobox.present("content")
                    ? combobox
                        .content(h.div.key("content"))
                        .class("popup list-popup")
                        .children(
                          sheet
                            ? combobox
                                .header(h.div.key("header"))
                                .children(input)
                            : inPopup
                              ? input
                              : null,
                          combobox.list(h.div).children(
                            ...f.project.items.map((item) =>
                              combobox
                                .item(h.div.key(item.value), {
                                  value: item.value,
                                  label: item.label,
                                })
                                .class("item")
                                .children(item.label)
                            )
                          )
                        )
                    : null
                  return contents(h).children(
                    inPopup || sheet ? null : input,
                    inPopup
                      ? combobox
                          .trigger(field.control(h.button.key("trigger")))
                          .children(f.project.items[0].label)
                      : combobox
                          .trigger(h.button.key("trigger"))
                          .attr("aria-label", f.project.trigger)
                          .children("▾"),
                    content && combobox.present("viewport")
                      ? combobox
                          .viewport(h.div.key("viewport"))
                          .children(content)
                      : content
                  )
                },
              }),
              field.description(h.p).children(f.project.description)
            ),
        })
      ),
  })
}

function mount(root: HTMLElement) {
  return mountEffect(fixture(), root)
}

export { fixture, mount }
