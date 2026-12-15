# Motion

## Principles

1. **One choreographed moment per page.** A hero headline that assembles, a logo that shrinks into the nav, a line that draws itself. Design it, time it, polish it. Everything else stays still or responds to the user.
2. **Motion explains.** Use it to show state changes, cause and effect, and where things come from. Decoration that doesn't explain anything is noise.
3. **Content is visible at load.** Never hide readable content behind a scroll-triggered fade. People scroll fast, screenshot tools don't scroll, and some people have reduced motion on.
4. **Personality is consistent.** Choose one motion personality and use its easing everywhere.
5. **Respect `prefers-reduced-motion`.** Always.

## Personalities

| id | Feel | Durations | Easing |
|---|---|---|---|
| `still` | Archival, literary, Swiss | 120–180ms state changes only | `cubic-bezier(0.2, 0, 0, 1)` |
| `glide` | Luxury, editorial | 600–1200ms reveals | `cubic-bezier(0.22, 1, 0.36, 1)` |
| `snap` | Brutal, terminal, desktop OS | 0–120ms | `steps(1)` / none |
| `tape` | Print, zine, analogue | 300–600ms, stepped | `steps(8, end)` |
| `spring` | Playful, Y2K, maximalist | 350–700ms | `linear()` spring (below) |
| `fluid` | Instruments, maps, tools | 200–400ms, continuous | `cubic-bezier(0.2, 0, 0, 1)` |

```css
:root {
  --ease-out:    cubic-bezier(0.22, 1, 0.36, 1);
  --ease-in-out: cubic-bezier(0.65, 0, 0.35, 1);
  --ease-snap:   cubic-bezier(0.2, 0, 0, 1);
  --ease-spring: linear(0, 0.006, 0.025 2.8%, 0.101 6.1%, 0.539 18.9%, 0.721 25.3%, 0.849 31.5%,
                 0.937 38.1%, 0.968 41.8%, 0.991 45.7%, 1.006 50.1%, 1.015 55%, 1.017 63.9%, 1.001);
}
```

## Native CSS first

**Scroll-driven animations** run off the main thread with no library:

```css
@media (prefers-reduced-motion: no-preference) {
  @supports (animation-timeline: view()) {
    .reveal { animation: reveal linear both; animation-timeline: view(); animation-range: entry 0% cover 30%; }
  }
}
@keyframes reveal { from { opacity: 0; translate: 0 3rem; } }
```

Use `animation-timeline: scroll(root)` for page progress, and `view()` for an element's own trip through the viewport. Keep the starting state inside `@supports`, so browsers without support show content normally.

**View Transitions** morph between states or pages:

```js
const go = (update) => (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches)
  ? update() : document.startViewTransition(update);
```

```css
.product-title { view-transition-name: product-title; }
@view-transition { navigation: auto; }              /* cross-document, for multi-page sites */
::view-transition-group(*) { animation-duration: .45s; animation-timing-function: var(--ease-out); }
```

**Entry and exit with no JS:**

```css
.sheet { transition: opacity .3s, translate .3s var(--ease-out), display .3s allow-discrete, overlay .3s allow-discrete; }
.sheet:popover-open { opacity: 1; translate: 0 0; }
@starting-style { .sheet:popover-open { opacity: 0; translate: 0 2rem; } }
:root { interpolate-size: allow-keywords; }        /* lets height: auto animate */
```

**Animating custom properties** (angles, numbers, colours):

```css
@property --angle { syntax: "<angle>"; initial-value: 0deg; inherits: false; }
.sunburst { background: repeating-conic-gradient(from var(--angle), var(--accent) 0 6deg, transparent 6deg 12deg);
            animation: spin 60s linear infinite; }
@keyframes spin { to { --angle: 360deg; } }
```

## When JavaScript is worth it

- **GSAP** (free, including ScrollTrigger, SplitText and Flip) for complex timelines, pinning and morphs.
- **Motion** (formerly Framer Motion) for React gesture, drag and layout animation.
- **Lenis** for smooth scrolling, only if the concept truly needs it. It hijacks native feel, so test on trackpad and touch.
- Plain `requestAnimationFrame` with linear interpolation for cursor followers: `x += (tx - x) * 0.15`.

## Performance

- Animate `transform`, `opacity`, `clip-path` and `filter` (carefully). Avoid animating `width`, `height`, `top` or `left`.
- Never animate elements that have `filter` or `mix-blend-mode` across large areas on mobile, because it stalls the GPU.
- Use `will-change` only during the animation, not permanently.
- Throttle pointer handlers with rAF. Use IntersectionObserver to pause off-screen canvases and loops.
- Pause infinite animations (marquees, shaders) when the tab is hidden: `document.visibilityState`.

## Reduced motion

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: .01ms !important; animation-iteration-count: 1 !important;
    transition-duration: .01ms !important; scroll-behavior: auto !important;
  }
}
```

For a signature motion, design a still alternative (a static frame of the shader, a fully drawn line), not just a disabled one.
