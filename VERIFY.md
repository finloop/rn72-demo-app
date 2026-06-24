# Verifying the Reanimated 3.5.4 re-render Shareable leak & fix

This branch reproduces a memory leak in `react-native-reanimated@3.5.4` and
fixes it by backporting the upstream patch via
[`patch-package`](https://github.com/ds300/patch-package) — so anyone can
clone, install, and verify the fix without changing the dependency version.

## The leak

[`ReanimatedLeakRepro.tsx`](ReanimatedLeakRepro.tsx) renders a single
`Reanimated.View` whose parent re-renders at **20 Hz** (driven by a zustand
store tick — see `TICK_INTERVAL_MS`).

On 3.5.4, every re-render runs `AnimatedComponent._attachAnimatedStyles()`,
which unconditionally calls `viewDescriptors.add()`. That goes through
`mutable.modify → runOnUI(freshWorklet)`, and in a dev build each fresh worklet
is a `makeShareableClone` cache miss → a `ShareableJSRef` that is never freed.
Native memory climbs and never recovers.

## The fix (this branch)

[`patches/react-native-reanimated+3.5.4.patch`](patches/react-native-reanimated+3.5.4.patch)
backports upstream **PR #8336 / commit `53c663950`** (first shipped in **3.19.2**):

- `createAnimatedComponent` gains an `isStyleAttached` guard so
  `_attachAnimatedStyles` returns early — before `add()` — when the single
  style is unchanged and already attached to the view.
- `ViewDescriptorsSet` tracks attached tags in a `viewTags` Set and exposes
  `has(viewTag)` to back that guard.

It applies automatically on install via the `"postinstall": "patch-package"`
hook in [`package.json`](package.json).

## Verify the fix

```bash
npm install      # postinstall runs patch-package → "react-native-reanimated@3.5.4 ✔"
cd ios && RCT_NEW_ARCH_ENABLED=1 bundle exec pod install && cd ..
RCT_NEW_ARCH_ENABLED=1 npm run ios
```

Let the app run, then sample native memory on the host (iOS simulator
processes are host processes):

```bash
PID=$(pgrep -f "ReanimatedDemoApp.app/ReanimatedDemoApp")
heap "$PID" | grep ShareableJSRef                  # bounded; sawtooths, no upward trend
vmmap --summary "$PID" | grep "Physical footprint" # stays flat
```

## See the leak first (optional)

Disable the patch, reset the bundler cache, and rebuild the JS:

```bash
# comment out "postinstall" in package.json, then start from clean modules
rm -rf node_modules && npm install
npx react-native start --reset-cache
```

Re-measure: `ShareableJSRef` now climbs monotonically and
`Physical footprint` grows unbounded.

## Measured (iPhone 16 Pro, New Architecture, Hermes, 20 Hz)

| | UNPATCHED — 45 s / ~900 renders | PATCHED — 2 min / ~2,400 renders |
|---|---|---|
| `ShareableJSRef` | 47,283 → 60,922 (+13,639) | bounded sawtooth 3,510–6,785 |
| `DecoratedHostObject` | 48,788 → 63,578 (+14,790) | tracks the same bounded band |
| `Physical footprint` | 205.0M → 215.9M (+10.9 MB, climbing) | 178.5M flat across 9 samples |

## App-level alternative (no library patch)

If patching the library isn't an option, wrapping the animated component in
`React.memo` so it doesn't re-render also stops the leak — at the cost of the
component no longer reacting to parent prop changes. See the
`reanimated-leak-repro-fix` branch for that variant.
