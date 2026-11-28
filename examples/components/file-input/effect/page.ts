import { Html } from "@effect/ui/html"
import { fileKey } from "@ui-sdk/core/renderer"
import { FileInput, formatFileSize } from "@ui-sdk/effect/file-input"
import { Schema } from "effect"

const svg = <M>(h: Html.H<M>) =>
  h.svg.attrs({
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    "stroke-width": "2",
    "stroke-linecap": "round",
    "stroke-linejoin": "round",
    "aria-hidden": "true",
  })

const UploadIcon = <M>(h: Html.H<M>) =>
  svg(h).children(
    h.path.attr("d", "M12 3v12"),
    h.path.attr("d", "m17 8-5-5-5 5"),
    h.path.attr("d", "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4")
  )

const FileIcon = <M>(h: Html.H<M>) =>
  svg(h).children(
    h.path.attr(
      "d",
      "M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z"
    ),
    h.path.attr("d", "M14 2v5a1 1 0 0 0 1 1h5")
  )

const CloseIcon = <M>(h: Html.H<M>) =>
  svg(h).children(
    h.path.attr("d", "M18 6 6 18"),
    h.path.attr("d", "m6 6 12 12")
  )

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    FileInput(h, {
      props: { multiple: true },
      view: (files) =>
        files.root(h.div).children(
          h.div
            .attr("data-slot", "row")
            .children(
              h.p.attr("data-slot", "hint").children("Drop files anywhere."),
              files.trigger(h.button).children("Upload Files")
            ),
          files
            .dropzone(h.div, { target: "document" })
            .attr("data-variant", "overlay")
            .children(
              h.div
                .attr("data-slot", "stack")
                .children(UploadIcon(h), h.p.children("Drop to attach"))
            ),
          files
            .list(h.div)
            .attr("aria-label", "Attachments")
            .children(
              ...files.stateOf("list").value.map((file) => {
                const item = { file, value: fileKey(file) }
                return files
                  .item(h.div.key(item.value), item)
                  .children(
                    FileIcon(h),
                    h.span.children(file.name),
                    h.span
                      .attr("data-slot", "hint")
                      .children(formatFileSize(file.size)),
                    files.itemRemove(h.button, item).children(CloseIcon(h))
                  )
              })
            ),
          files.input(h.input)
        ),
    }),
})

export { Example }
