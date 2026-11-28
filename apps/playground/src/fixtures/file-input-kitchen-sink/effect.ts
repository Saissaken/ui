import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { fileKey } from "@ui-sdk/core/renderer"
import { Field } from "@ui-sdk/effect/field"
import {
  createFileInputController,
  FileInput,
  type FileInputOptions,
} from "@ui-sdk/effect/file-input"
import { Schema, SchemaTransformation } from "effect"
import { mountEffect } from "../../effect/mount"
import { classes as c, renderShell } from "./shell"
import {
  announcementFor,
  describe,
  sampleFile,
  validateName,
  type Variant,
} from "./variants"

// Files live in the page only.
const Files = Schema.Array(
  Schema.declare(
    (value): value is File =>
      typeof File !== "undefined" && value instanceof File,
    { identifier: "Fixture.File" }
  )
)

// Never on the wire: a page state holds `null`, and a card starts with no files.
const CardFiles = Schema.Null.pipe(
  Schema.decodeTo(
    Files,
    SchemaTransformation.transform({
      decode: (): readonly File[] => [],
      encode: () => null,
    })
  )
)

const FixtureMessage = UiSchema.TaggedEnum({
  Changed: { files: Files },
})

// One variant's card: its file input in a form, logging each change.
function fixture(
  variant: Variant,
  log: (text: string) => void,
  slot: HTMLElement
) {
  const controller = createFileInputController()
  const page = typeof variant.dropzone === "object"
  return Html.component({
    name: "Fixture",
    model: CardFiles,
    message: FixtureMessage,
  }).make({
    init: () => [],
    update: (_$, message) =>
      FixtureMessage.match(message, {
        Changed: ({ files }) => files,
      }),
    view: (h, files) => {
      const input = FileInput(h, {
        props: {
          ...(variant.props as FileInputOptions),
          ...(variant.controlled && { value: files as File[] }),
          validate: variant.validate ? validateName : undefined,
          announcement: announcementFor(variant),
          controller: variant.controller ? controller : undefined,
          onValueChange: (_value, details) => log(describe(details)),
          onReject: (rejected, details) =>
            log(describe({ ...details, rejected })),
        },
        onEmit: (event) =>
          event._tag === "ValueChange"
            ? FixtureMessage.Changed({ files: event.args[0] })
            : undefined,
        view: (fileInput) => {
          const trigger = variant.trigger
            ? fileInput
                .trigger(h.button)
                .class(c.button)
                .children("Choose files")
            : null
          return fileInput
            .root(h.div)
            .class(c.root)
            .children(
              variant.dropzone
                ? fileInput
                    .dropzone(h.div, {
                      target: page ? "document" : undefined,
                      pasteTarget: variant.pasteTarget
                        ? () => slot.querySelector("textarea")
                        : undefined,
                    })
                    .class(page ? c.page : c.zone)
                    .children(
                      h.span.children(
                        page ? "Drop files anywhere" : "Drop files here"
                      ),
                      trigger,
                      variant.nested
                        ? FileInput(h, {
                            props: {
                              onValueChange: (_value, details) =>
                                log(`inner ${describe(details)}`),
                            },
                            view: (inner) =>
                              inner
                                .root(h.div)
                                .children(
                                  inner
                                    .dropzone(h.div)
                                    .class(c.zone)
                                    .children("Inner zone"),
                                  inner.input(h.input)
                                ),
                          })
                        : null
                    )
                : trigger,
              variant.list
                ? fileInput
                    .list(h.div)
                    .class(c.list)
                    .attr("aria-label", "Files")
                    .children(
                      ...fileInput.stateOf("list").value.map((file) => {
                        const item = { file, value: fileKey(file) }
                        return fileInput
                          .item(h.div.key(item.value), item)
                          .class(c.item)
                          .children(
                            file.name,
                            fileInput
                              .itemRemove(h.button, item)
                              .class(c.remove)
                              .children("×")
                          )
                      })
                    )
                : null,
              fileInput.input(h.input)
            )
        },
      })
      const error = { value: "error" }
      return h.form.class(c.form).children(
        page ? h.span.children("Drag files over the window.") : null,
        variant.field
          ? Field(h, {
              view: (field) =>
                field
                  .root(h.div)
                  .children(
                    field.label(h.label).children("Files"),
                    input,
                    field
                      .description(h.p)
                      .class(c.description)
                      .children("Required."),
                    field.present("error", error)
                      ? field
                          .error(h.div, error)
                          .class(c.error)
                          .children(field.stateOf("error", error).message)
                      : null
                  ),
            })
          : input,
        variant.pasteTarget
          ? h.textarea.class(c.note).attr("aria-label", "Paste here")
          : null,
        variant.controller
          ? h.div.class("flex gap-2").children(
              h.button
                .attr("type", "button")
                .class(c.button)
                .on("click", () => {
                  controller.addFiles([sampleFile()])
                  return undefined
                })
                .children("Add a sample file"),
              h.button
                .attr("type", "button")
                .class(c.button)
                .on("click", () => {
                  controller.open()
                  return undefined
                })
                .children("Open the picker"),
              h.button
                .attr("type", "button")
                .class(c.button)
                .on("click", () => {
                  controller.clear()
                  return undefined
                })
                .children("Clear")
            )
          : null,
        h.div
          .class("flex gap-2")
          .children(
            h.button.attr("type", "submit").class(c.button).children("Submit"),
            h.button.attr("type", "reset").class(c.button).children("Reset")
          )
      )
    },
  })
}

function mount(root: HTMLElement) {
  renderShell(root, (slot, variant, log) => {
    void mountEffect(fixture(variant, log, slot), slot)
  })
}

export { fixture, mount }
