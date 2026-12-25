---
"@ui-sdk/core": patch
---

Arrow keys, Home, End and snapping on a Slider or NumberInput with a decimal step no longer stick one step short when `min` isn't a multiple of the step, like 36.3 on a range from 36 to 40 by 0.1.
