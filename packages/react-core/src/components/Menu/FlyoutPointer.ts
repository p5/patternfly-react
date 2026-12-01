const pointerPadding = 4;

export interface FlyoutPointerPosition {
  x: number;
  y: number;
}

export function isInFlyoutPath(
  point: FlyoutPointerPosition,
  anchor: FlyoutPointerPosition,
  rect: Pick<DOMRectReadOnly, 'left' | 'right' | 'top' | 'bottom'>,
  opensLeft: boolean
) {
  const direction = opensLeft ? -1 : 1;
  const edge = opensLeft ? rect.right : rect.left;
  if ((edge - anchor.x) * direction <= 0) {
    return false;
  }

  const start = anchor.x - direction * pointerPadding;
  const progress = (point.x - start) / (edge - start);
  return (
    progress >= 0 &&
    progress <= 1 &&
    point.y >= anchor.y + progress * (rect.top - anchor.y) &&
    point.y <= anchor.y + progress * (rect.bottom - anchor.y)
  );
}
