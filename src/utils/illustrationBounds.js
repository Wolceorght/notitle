export const MINION_ILLUSTRATION_BOUNDS = {
  cx: 271,
  cy: 243,
  width: 234,
  height: 326
};

export function fitMinionIllustration(imageWidth, imageHeight, padding = 2) {
  const width = MINION_ILLUSTRATION_BOUNDS.width + padding * 2;
  const height = MINION_ILLUSTRATION_BOUNDS.height + padding * 2;
  const scale = Math.max(width / imageWidth, height / imageHeight);

  return {
    scale,
    offsetX: MINION_ILLUSTRATION_BOUNDS.cx - (imageWidth * scale) / 2,
    offsetY: MINION_ILLUSTRATION_BOUNDS.cy - (imageHeight * scale) / 2
  };
}
