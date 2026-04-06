export type BrowserImageOutputFormat =
  | "image/png"
  | "image/jpeg"
  | "image/webp";

export const BROWSER_IMAGE_OUTPUT_OPTIONS: Array<{
  value: BrowserImageOutputFormat;
  extension: string;
  label: string;
}> = [
  { value: "image/png", extension: "png", label: "PNG" },
  { value: "image/jpeg", extension: "jpg", label: "JPG" },
  { value: "image/webp", extension: "webp", label: "WEBP" },
];

export function getFileBaseName(fileName: string) {
  const dotIndex = fileName.lastIndexOf(".");

  if (dotIndex <= 0) {
    return fileName;
  }

  return fileName.slice(0, dotIndex);
}

export function loadImageElement(source: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.decoding = "async";
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Image load failed"));
    image.src = source;
  });
}

export function canvasToBlob(
  canvas: HTMLCanvasElement,
  outputFormat: BrowserImageOutputFormat,
  quality?: number,
) {
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error("Blob generation failed"));
          return;
        }

        resolve(blob);
      },
      outputFormat,
      quality,
    );
  });
}

export function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}
