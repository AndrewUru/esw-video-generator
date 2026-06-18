# Weekly UI/UX Checklist

Use this checklist when reviewing the weekly report.

## Layout

- No horizontal page overflow on desktop or mobile.
- Main creation panel remains usable at 390px mobile width.
- Header controls do not overlap or hide important actions.
- Cards keep readable spacing with long prompts, tags, and dates.

## Motion

- Loading states feel active but do not block reading.
- Three.js canvas is visible and not blank.
- Animations respect reduced motion settings.
- Tooltips stay inside the viewport and do not create scroll overflow.

## Product Flow

- Empty state makes the next action obvious.
- Processing state shows status and progress clearly.
- Failed state offers retry and new prompt actions.
- History and resources remain scannable after many generations.

## Accessibility

- Buttons and tabs are keyboard reachable.
- Focus states are visible.
- Important status text is readable against the background.
- Disabled controls explain why they are unavailable when needed.

## Technical

- `npm run lint` passes.
- `npm run build` passes.
- Browser console has no runtime errors.
- Dependency and audit reports have no urgent issues.

