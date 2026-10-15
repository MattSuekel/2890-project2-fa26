import type { ProjectImage } from "./cms/types";

export function getImageProps(
  image: ProjectImage,
  maxWidth: number,
  candidates = [320, 640, 960, 1280],
) {
  const width = Math.min(image.width || maxWidth, maxWidth);
  const widths = [...new Set([...candidates, width])]
    .filter((candidate) => candidate <= width)
    .sort((a, b) => a - b);

  if (image.width && image.height && image.width > 0 && image.height > 0) {
    return {
      width,
      height: Math.max(1, Math.round((width * image.height) / image.width)),
      widths,
    };
  }

  return { inferSize: true as const, widths: image.width ? widths : undefined };
}
