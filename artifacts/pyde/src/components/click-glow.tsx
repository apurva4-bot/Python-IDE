import { useEffect, useRef } from 'react';

// A soft ring with a few petals wherever the person clicks or taps.
export function ClickGlow() {
  const layer = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
    const glow = (event: PointerEvent) => {
      if (!layer.current || calm.matches || event.button > 0) return;
      const spot = document.createElement('span');
      spot.className = 'click-glow';
      spot.style.left = `${event.clientX}px`;
      spot.style.top = `${event.clientY}px`;
      for (let petal = 0; petal < 6; petal++) {
        const dot = document.createElement('i');
        dot.style.rotate = `${petal * 60 + 15}deg`;
        spot.append(dot);
      }
      layer.current.append(spot);
      setTimeout(() => spot.remove(), 750);
    };
    document.addEventListener('pointerdown', glow, true);
    return () => document.removeEventListener('pointerdown', glow, true);
  }, []);
  return <div ref={layer} aria-hidden="true" className="pointer-events-none fixed inset-0 z-[100] overflow-hidden" />;
}
