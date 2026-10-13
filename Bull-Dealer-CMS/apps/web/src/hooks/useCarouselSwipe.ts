import { useRef } from "react";
import type { PointerEvent, MouseEvent, DragEvent } from "react";

export function swipeDirection(dx: number, dy: number, width: number) {
  const threshold = Math.max(24, Math.min(60, width * 0.07));
  return Math.abs(dx) >= threshold && Math.abs(dx) > Math.abs(dy) * 1.2
    ? dx < 0 ? 1 : -1
    : 0;
}

export function useCarouselSwipe(move: (direction: number) => void, pause: () => void, enabled = true) {
  const start = useRef<{ id: number; x: number; y: number } | null>(null);
  const suppressClick = useRef(false);
  return {
    onPointerDown(event: PointerEvent<HTMLDivElement>) {
      if (!enabled || !event.isPrimary || event.button !== 0) return;
      start.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
      suppressClick.current = false;
      pause();
    },
    onPointerMove(event: PointerEvent<HTMLDivElement>) {
      const point = start.current;
      if (!point || point.id !== event.pointerId) return;
      const dx = event.clientX - point.x;
      const dy = event.clientY - point.y;
      if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        if (!event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.setPointerCapture(event.pointerId);
        suppressClick.current = true;
      }
    },
    onPointerUp(event: PointerEvent<HTMLDivElement>) {
      const point = start.current;
      start.current = null;
      if (!point || point.id !== event.pointerId) return;
      const direction = swipeDirection(event.clientX - point.x, event.clientY - point.y, event.currentTarget.clientWidth);
      if (direction) { suppressClick.current = true; move(direction); }
    },
    onPointerCancel() { start.current = null; suppressClick.current = false; },
    onClickCapture(event: MouseEvent<HTMLDivElement>) {
      if (!suppressClick.current) return;
      event.preventDefault();
      event.stopPropagation();
      suppressClick.current = false;
    },
    onDragStart(event: DragEvent<HTMLDivElement>) { event.preventDefault(); },
  };
}
