// Shared build, hold, clear loop. Each piece is hidden for about a second per loop.
// A card cannot know when someone scrolls to it, so building only once would often go unseen.
const LOOP = 16;
const at = (seconds) => `${+((seconds / LOOP) * 100).toFixed(2)}%`;

const loop = (name, hidden, shown, build = 0.4) =>
  `@keyframes ${name}{0%{${hidden}}${at(build)},${at(15)}{${shown}}${at(15.3)},100%{${hidden}}}.${name}{animation-name:${name}}`;

const KINDS = {
  pop: loop('pop', 'transform:scale(0)', 'transform:scale(1)'),
  drop: loop('drop', 'transform:translateY(-28px);opacity:0', 'transform:none;opacity:1'),
  slide: loop('slide', 'transform:translateX(-10px);opacity:0', 'transform:none;opacity:1'),
  draw: `${loop('draw', 'transform:scaleY(0)', 'transform:scaleY(1)', 1.6)}.draw{transform-origin:top}`,
};

// With reduced motion on, every card shows its finished state.
export const motionCss = (...kinds) =>
  `.m{transform-box:fill-box;transform-origin:center;animation:${LOOP}s ease-out infinite both}${kinds.map((k) => KINDS[k]).join('')}` +
  '@media (prefers-reduced-motion:reduce){*{animation:none!important}}';

export const move = (kind, delay = 0) => ` class="m ${kind}" style="animation-delay:${+delay.toFixed(2)}s"`;
