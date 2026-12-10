export type CaptionLayout = {
  fontSize: number;
  maxWidth: string;
  paddingX: number;
  paddingY: number;
  bottom: number;
  maxHeight: string;
  lineHeight: number;
};

/**
 * Computes conservative caption geometry for common social-video aspect ratios.
 * The width is intentionally capped inside the 8% horizontal safe margins.
 */
export function getCaptionLayout(text: string, width: number, height: number): CaptionLayout {
  if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) {
    throw new Error("Caption layout requires positive finite video dimensions.");
  }

  const safeWidth = Math.floor(width * 0.84);
  const paddingX = Math.max(12, Math.round(width * 0.025));
  const paddingY = Math.max(10, Math.round(height * 0.012));
  const availableWidth = Math.max(80, safeWidth - paddingX * 2);
  const baseFontSize = Math.min(52, Math.max(22, Math.round(height * 0.027)));
  const words = text.trim().split(/\\s+/).filter(Boolean);
  const charsPerLine = Math.max(8, availableWidth / (baseFontSize * 0.56));
  let estimatedLines = 1;
  let lineLength = 0;

  for (const word of words) {
    let remaining = word.length;
    while (remaining > charsPerLine) {
      if (lineLength > 0) {
        estimatedLines += 1;
        lineLength = 0;
      }
      estimatedLines += 1;
      remaining -= Math.floor(charsPerLine);
    }
    if (lineLength > 0 && lineLength + 1 + remaining > charsPerLine) {
      estimatedLines += 1;
      lineLength = remaining;
    } else {
      lineLength += (lineLength > 0 ? 1 : 0) + remaining;
    }
  }

  const lineBudget = Math.max(2, Math.floor(height * 0.2 / (baseFontSize * 1.18)));
  const shrink = Math.min(1, lineBudget / Math.max(1, estimatedLines));
  const maxHeight = Math.floor(height * 0.22);
  const fontByHeight = Math.floor(maxHeight / (Math.max(1, estimatedLines) * 1.18));
  const fontSize = Math.max(20, Math.min(baseFontSize, Math.floor(baseFontSize * shrink), fontByHeight));

  return {
    fontSize,
    maxWidth: `${safeWidth}px`,
    paddingX,
    paddingY,
    bottom: Math.round(height * 0.15),
    maxHeight: `${maxHeight}px`,
    lineHeight: 1.12
  };
}
