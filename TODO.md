# TODO — Tata Innovate scrollytelling polish

- [ ] Refactor scroll->progress pipeline:
  - [ ] Add smoothed progress value (low-pass filter) in `App.tsx`
  - [ ] Use smoothed progress for both video `currentTime` and `EngineCanvas`
- [x] Implement phase-synced palette interpolation in `App.tsx`:
- [ ] Improve EngineCanvas phase transitions:
  - [ ] Replace hard phase switching with crossfades based on progress
  - [ ] Make particle spawning depend on phase and progress to reduce load
- [ ] Validate:
  - [ ] Run dev server and verify scroll scrub
  - [ ] Confirm reduced lag and stable 30fps
  - [ ] Verify turbo fan parts look continuous across phases


