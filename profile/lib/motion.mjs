// Shared build, hold, clear loop. Each piece is hidden for about a second per loop.
// A card cannot know when someone scrolls to it, so building only once would often go unseen.
const LOOP = 16;
const at = (seconds) => `${+((seconds / LOOP) * 100).toFixed(2)}%`;

const loop = (name, hidden, shown) =>
  `@keyframes ${name}{0%{${hidden}}${at(0.4)},${at(15)}{${shown}}${at(15.3)},100%{${hidden}}}.${name}{animation-name:${name}}`;

const KINDS = {
  flip: loop('flip', 'transform:scaleX(0)', 'transform:scaleX(1)'),
  slide: loop('slide', 'transform:translateX(-10px);opacity:0', 'transform:none;opacity:1'),
};

// With reduced motion on, every card shows its finished state.
export const motionCss = (...kinds) =>
  `.m{transform-box:fill-box;transform-origin:center;animation:${LOOP}s ease-out infinite both}${kinds.map((k) => KINDS[k]).join('')}` +
  '@media (prefers-reduced-motion:reduce){*{animation:none!important}}';

export const move = (kind, delay = 0) => ` class="m ${kind}" style="animation-delay:${+delay.toFixed(2)}s"`;
