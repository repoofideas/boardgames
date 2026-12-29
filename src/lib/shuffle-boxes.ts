const HOPS = 9;

/** Lets a spotlight hop between the games, slowing down until it rests on the chosen one. Then `settle` moves that one to the top. */
export async function shuffleTo(stack: HTMLElement, chosen: HTMLElement, settle: () => void): Promise<void> {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  scrollTo({ top: 0, behavior: still ? 'auto' : 'smooth' });
  if (still) return settle();

  const boxes = [...stack.children] as HTMLElement[];
  for (const box of boxes) box.classList.remove('drop');
  // Counted back from the end, so the last hop always lands on the chosen game.
  const last = boxes.indexOf(chosen);
  for (let hop = 0; hop <= HOPS; hop++) {
    const lit = boxes[(((last - (HOPS - hop)) % boxes.length) + boxes.length) % boxes.length]!;
    for (const box of boxes) box.style.opacity = box === lit ? '1' : '0.12';
    await new Promise(r => setTimeout(r, 70 + hop * hop * 4));
  }
  await new Promise(r => setTimeout(r, 260));
  for (const box of boxes) box.style.opacity = '';
  settle();
  await chosen.animate([{ transform: 'translateY(24px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' }).finished;
}
