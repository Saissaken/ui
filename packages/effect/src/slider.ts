import { slider } from "@ui-sdk/core/slider"
import { createParts } from "./create-parts"

/**
 * Picks a value, or a range, along a track. Its `input` part is the hidden
 * input the form submits.
 * Its `view` gets the parts: `root`, `control`, `track`, `indicator`, `thumb`, `thumbInput`, `value` and `input`.
 * @stable
 */
const Slider = createParts(
  slider,
  {
    root: "div",
    control: "div",
    track: "div",
    indicator: "div",
    thumb: "span",
    "thumb-input": "input",
    value: "span",
    input: "input",
  },
  // Each thumb, and its input, is its own part, keyed by its index.
  { keyBy: { thumb: "index", "thumb-input": "index" } }
)

export { createSliderController } from "@ui-sdk/core/slider"
export type {
  NumberFormat,
  SliderApi,
  SliderChangeOptions,
  SliderController,
  SliderOptions,
  SliderPrimitive,
  SliderState,
  SliderThumbProps,
  SliderThumbState,
  SliderValueChangeDetails,
  SliderValueChangeReason,
  SliderValueCommitDetails,
  SliderValueState,
} from "@ui-sdk/core/slider"

export { Slider }
