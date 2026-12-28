const ROUNDS = 4;
const SWAP = 210;

/** Shuffles the boxes in a stack by eye only, then calls `settle` to put the chosen one on top for real. */
export async function shuffleTo(stack: HTMLElement, chosen: HTMLElement, settle: () => void): Promise<void> {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  scrollTo({ top: 0, behavior: still ? 'auto' : 'smooth' });
  if (still) return settle();

  const boxes = [...stack.children] as HTMLElement[];
  for (const box of boxes) box.classList.remove('drop');
  const tops = new Map(boxes.map(b => [b, b.offsetTop]));
  const gap = parseFloat(getComputedStyle(stack).rowGap) || 0;
  const start = tops.get(boxes[0]!)!;
  let at = new Map(boxes.map(b => [b, 0]));
  let order = boxes;

  for (let round = 1; round <= ROUNDS; round++) {
    // Turning the order over each time guarantees every round visibly moves.
    order = round === ROUNDS ? [chosen, ...order.filter(b => b !== chosen)] : mixed(order);
    const next = new Map<HTMLElement, number>();
    let top = start;
    for (const box of order) {
      next.set(box, top - tops.get(box)!);
      top += box.offsetHeight + gap;
    }
    await Promise.all(boxes.map((box, i) => {
      const side = (i + round) % 2 ? 1 : -1;
      const [from, to] = [at.get(box)!, next.get(box)!];
      const lean = from === to ? 0 : side;
      return box.animate(
        [
          { transform: `translate(0, ${from}px)` },
          { transform: `translate(${lean * 16}px, ${(from + to) / 2}px) rotate(${lean * 1.5}deg)` },
          { transform: `translate(0, ${to}px)` },
        ],
        { duration: SWAP + round * 25, easing: 'ease-in-out', fill: 'forwards' },
      ).finished;
    }));
    at = next;
  }

  for (const box of boxes) box.getAnimations().forEach(a => a.cancel());
  settle();
  await chosen.animate(
    [{ transform: 'scale(1)' }, { transform: 'scale(1.06) rotate(-1.5deg)', offset: 0.4 }, { transform: 'scale(1)' }],
    { duration: 420, easing: 'ease-out' },
  ).finished;
}

function mixed<T>(items: T[]): T[] {
  if (items.length < 3) return [...items].reverse();
  const moved = Math.floor(Math.random() * (items.length - 1)) + 1;
  return [...items.slice(moved), ...items.slice(0, moved)];
}
