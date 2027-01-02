---
name: verify-pass-the-books
description: Drive the Pass The Books Expo app on the iOS Simulator with Expo Go, axe and simctl to prove behaviour. Use when verifying a PR or a screen in this repo.
---

# Verify Pass The Books

Surface: a React Native app (Expo SDK 57). iOS Simulator only on this machine, there is no Android SDK.

## Launch
From the checkout under test (a worktree for a PR):

1. `npm ci`
2. `CI=1 npx expo start --port 8097 --localhost` in the background. `CI=1` turns reloads off, so restart it after adding files.
3. `U=$(xcrun simctl list devices booted | grep -oE '[0-9A-F-]{36}' | head -1)`
4. `xcrun simctl terminate $U host.exp.Exponent; xcrun simctl openurl $U "exp://127.0.0.1:8097/--/gallery"`

Ready when Metro logs `iOS Bundled` and the screen shows. Allow 30 seconds on the first open.

## Doctor
`curl -s localhost:8097/status` prints `packager-status:running`, and `lsof -tiTCP:8097 -sTCP:LISTEN` is the process you started.

## Drive
- Tree: `axe describe-ui --udid $U` (labels in `AXLabel`, values in `AXValue`). Elements hidden from screen readers are absent.
- Tap: `axe touch -x X -y Y --down --up --delay 0.12 --udid $U`. A plain `axe tap` can report success and do nothing.
- Scroll: `axe swipe --start-x 200 --start-y 650 --end-x 200 --end-y 180 --duration 1.0 --udid $U`
- Text size: `xcrun simctl ui $U content_size <size>`, then relaunch. `large` is the default, `extra-extra-extra-large` is 1.35x, `accessibility-medium` 1.79x, `accessibility-large` 2.14x.
- Reduce Motion: `xcrun simctl spawn $U defaults write com.apple.Accessibility ReduceMotionEnabled -bool true`, then relaunch.
- Adversarial props: add a throwaway route under `src/app/` in the worktree, never in the user's checkout, and delete it afterwards.

The MobileBuildMCP UI tools have no simulator set in this repo. Use `axe` and `simctl`.

## Evidence
`xcrun simctl io $U screenshot <dir>/<name>.png`, with `<dir>` outside the repo (the session scratchpad). Keep the tree output for label claims.

## Cleanup
`lsof -tiTCP:8097 -sTCP:LISTEN | xargs kill`, set `content_size` back to `large` and Reduce Motion to `false`, remove the worktree. Keep the evidence.

## Features
See [features/README.md](features/README.md).
