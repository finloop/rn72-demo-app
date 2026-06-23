# CLAUDE.md

Guidance for working in this repository.

## What this is

`ReanimatedDemoApp` — a React Native **0.72.17** demo app showcasing
`react-native-reanimated` **3.5.4**. It runs on the **New Architecture**
(Fabric + TurboModules). The animated examples live in `App.tsx`.

## Build & run (iOS, New Architecture)

Always enable the New Architecture via `RCT_NEW_ARCH_ENABLED=1` for both the pod
install and the run step.

```bash
npm install                                                  # JS deps
cd ios && bundle install && cd ..                            # CocoaPods gem (first time)
cd ios && RCT_NEW_ARCH_ENABLED=1 bundle exec pod install && cd ..   # native deps, new arch
RCT_NEW_ARCH_ENABLED=1 npm run ios                           # build + launch on simulator
```

To reset the Metro bundler cache (needed after `babel.config.js` changes):

```bash
npx react-native start --reset-cache
```

## Project-specific gotchas

- **Reanimated Babel plugin** is in `babel.config.js` and **must stay last** in
  the `plugins` array. After editing babel config, restart Metro with
  `--reset-cache`, otherwise you get `[Reanimated] 'valueUnpacker' is not a worklet`.
- **Xcode 15+/26 Pods build fix**: `ios/Podfile`'s `post_install` hook suppresses
  the `-Wdeprecated-literal-operator` error from Yoga's `YGValue.h`. Don't remove it
  or the Pods build breaks under newer Clang.
- Re-run `RCT_NEW_ARCH_ENABLED=1 bundle exec pod install` whenever native deps change.

## Verifying changes

This repo is set up with the Argent MCP tooling for the iOS simulator. After a
visible change, build/run with the commands above and use Argent
(`list-devices` → `screenshot` / `describe` → `gesture-tap`) to confirm the UI
and animations render correctly. Don't guess tap coordinates — use a discovery
tool first.
