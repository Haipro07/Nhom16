import { useEffect, useMemo, useRef, useState, type ChangeEvent } from "react";
import { useTranslation } from "next-i18next/pages";

import {
  BROWSER_IMAGE_OUTPUT_OPTIONS,
  type BrowserImageOutputFormat,
  canvasToBlob,
  getFileBaseName,
  loadImageElement,
} from "@/lib/browser-image";

type WatermarkMode = "text" | "logo";
type WatermarkPosition =
  | "top-left"
  | "top-right"
  | "bottom-left"
  | "bottom-right"
  | "center";

const POSITION_OPTIONS: WatermarkPosition[] = [
  "top-left",
  "top-right",
  "bottom-left",
  "bottom-right",
  "center",
];

function getWatermarkPosition(
  position: WatermarkPosition,
  canvasWidth: number,
  canvasHeight: number,
  markWidth: number,
  markHeight: number,
  padding: number,
) {
  if (position === "top-left") {
    return { x: padding, y: padding };
  }

  if (position === "top-right") {
    return { x: canvasWidth - markWidth - padding, y: padding };
  }

  if (position === "bottom-left") {
    return { x: padding, y: canvasHeight - markHeight - padding };
  }

  if (position === "center") {
    return {
      x: (canvasWidth - markWidth) / 2,
      y: (canvasHeight - markHeight) / 2,
    };
  }

  return {
    x: canvasWidth - markWidth - padding,
    y: canvasHeight - markHeight - padding,
  };
}

function RangeField({
  label,
  value,
  min,
  max,
  step,
  suffix,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  suffix: string;
  onChange: (value: number) => void;
}) {
  return (
    <label className="block">
      <span className="flex items-center justify-between text-xs font-semibold uppercase text-zinc-500">
        <span>{label}</span>
        <span>
          {Math.round(value)}
          {suffix}
        </span>
      </span>
      <input
        type="range"
        min={String(min)}
        max={String(max)}
        step={String(step)}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="mt-3 w-full"
      />
    </label>
  );
}

export function ImageWatermarkStudio() {
  const { i18n } = useTranslation("common");
  const isVietnamese = i18n.language.startsWith("vi");
  const sourceInputRef = useRef<HTMLInputElement | null>(null);
  const logoInputRef = useRef<HTMLInputElement | null>(null);
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [sourcePreviewUrl, setSourcePreviewUrl] = useState<string | null>(null);
  const [logoPreviewUrl, setLogoPreviewUrl] = useState<string | null>(null);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [mode, setMode] = useState<WatermarkMode>("text");
  const [textValue, setTextValue] = useState("XUXU AI");
  const [position, setPosition] = useState<WatermarkPosition>("bottom-right");
  const [opacity, setOpacity] = useState(0.7);
  const [sizeRatio, setSizeRatio] = useState(0.18);
  const [padding, setPadding] = useState(32);
  const [outputFormat, setOutputFormat] =
    useState<BrowserImageOutputFormat>("image/png");
  const [isRendering, setIsRendering] = useState(false);
  const [noticeMessage, setNoticeMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const labels = useMemo(
    () =>
      isVietnamese
        ? {
            heroBadge: "Tool Image",
            heroTitle: "Dong dau watermark bang text hoac logo.",
            heroDescription:
              "Tai anh len, chen chu hoac logo, dieu chinh vi tri, do mo, kich thuoc, roi tai file da dong dau.",
            heroTags: ["Watermark", "Logo", "Text", "Client-side"],
            uploadBadge: "Input",
            uploadTitle: "Anh can dong dau",
            uploadAction: "Chon anh",
            uploadHint:
              "Ban co the chen ten thuong hieu, ten web, hoac logo PNG trong suot len anh.",
            logoAction: "Chon logo",
            settingsTitle: "Tuy chinh watermark",
            modeLabel: "Loai watermark",
            modeTextLabel: "Text",
            modeLogoLabel: "Logo",
            textLabel: "Noi dung",
            positionLabel: "Vi tri",
            opacityLabel: "Do dam",
            sizeLabel: "Kich thuoc",
            paddingLabel: "Le trong",
            formatLabel: "Dinh dang xuat",
            resultLabel: "Anh da dong dau",
            outputHint: "Ket qua watermark se hien tai day.",
            clearLabel: "Xoa het",
            renderLabel: "Cap nhat watermark",
            renderingLabel: "Dang render...",
            successLabel: "Da tao watermark thanh cong.",
            errorLabel: "Khong the render watermark cho file nay.",
            originalLabel: "Anh goc",
            downloadLabel: "Tai anh",
          }
        : {
            heroBadge: "Tool Image",
            heroTitle: "Add watermark text or logo to any image.",
            heroDescription:
              "Upload an image, place text or a logo, adjust the position, opacity, and size, then download the watermarked file.",
            heroTags: ["Watermark", "Logo", "Text", "Client-side"],
            uploadBadge: "Input",
            uploadTitle: "Source image",
            uploadAction: "Choose image",
            uploadHint:
              "Add a brand name, website text, or a transparent PNG logo on top of the image.",
            logoAction: "Choose logo",
            settingsTitle: "Watermark settings",
            modeLabel: "Watermark type",
            modeTextLabel: "Text",
            modeLogoLabel: "Logo",
            textLabel: "Content",
            positionLabel: "Position",
            opacityLabel: "Opacity",
            sizeLabel: "Size",
            paddingLabel: "Padding",
            formatLabel: "Output format",
            resultLabel: "Watermarked image",
            outputHint: "Your watermarked preview will appear here.",
            clearLabel: "Clear all",
            renderLabel: "Refresh watermark",
            renderingLabel: "Rendering...",
            successLabel: "Watermark applied successfully.",
            errorLabel: "This image could not be rendered with a watermark.",
            originalLabel: "Original image",
            downloadLabel: "Download image",
          },
    [isVietnamese],
  );

  useEffect(() => {
    if (!sourceFile) {
      setSourcePreviewUrl(null);
      return undefined;
    }

    const nextUrl = URL.createObjectURL(sourceFile);
    setSourcePreviewUrl(nextUrl);

    return () => {
      URL.revokeObjectURL(nextUrl);
    };
  }, [sourceFile]);

  useEffect(() => {
    if (!logoFile) {
      setLogoPreviewUrl(null);
      return undefined;
    }

    const nextUrl = URL.createObjectURL(logoFile);
    setLogoPreviewUrl(nextUrl);

    return () => {
      URL.revokeObjectURL(nextUrl);
    };
  }, [logoFile]);

  useEffect(() => {
    return () => {
      if (resultUrl) {
        URL.revokeObjectURL(resultUrl);
      }
    };
  }, [resultUrl]);

  useEffect(() => {
    let cancelled = false;

    const renderWatermark = async () => {
      if (!sourcePreviewUrl) {
        return;
      }

      if (mode === "logo" && !logoPreviewUrl) {
        setNoticeMessage("");
        return;
      }

      setIsRendering(true);
      setErrorMessage("");

      try {
        const image = await loadImageElement(sourcePreviewUrl);
        const canvas = document.createElement("canvas");
        canvas.width = image.naturalWidth;
        canvas.height = image.naturalHeight;
        const context = canvas.getContext("2d");

        if (!context) {
          throw new Error("Canvas unavailable");
        }

        context.drawImage(image, 0, 0);

        const shortEdge = Math.min(canvas.width, canvas.height);
        const markSize = Math.max(32, shortEdge * sizeRatio);
        let watermarkWidth = markSize * 2.2;
        let watermarkHeight = markSize;

        if (mode === "logo" && logoPreviewUrl) {
          const logo = await loadImageElement(logoPreviewUrl);
          const aspectRatio = logo.naturalWidth / Math.max(logo.naturalHeight, 1);
          watermarkWidth = Math.max(48, canvas.width * sizeRatio);
          watermarkHeight = watermarkWidth / aspectRatio;

          const { x, y } = getWatermarkPosition(
            position,
            canvas.width,
            canvas.height,
            watermarkWidth,
            watermarkHeight,
            padding,
          );

          context.save();
          context.globalAlpha = opacity;
          context.drawImage(logo, x, y, watermarkWidth, watermarkHeight);
          context.restore();
        } else {
          const fontSize = Math.max(28, shortEdge * sizeRatio * 0.46);
          context.save();
          context.font = `700 ${fontSize}px ui-sans-serif, system-ui, sans-serif`;
          context.textBaseline = "top";
          const textMetrics = context.measureText(textValue || "XUXU AI");
          watermarkWidth = textMetrics.width;
          watermarkHeight = fontSize * 1.25;
          const { x, y } = getWatermarkPosition(
            position,
            canvas.width,
            canvas.height,
            watermarkWidth,
            watermarkHeight,
            padding,
          );

          context.globalAlpha = opacity;
          context.fillStyle = "#ffffff";
          context.strokeStyle = "rgba(15,23,42,0.42)";
          context.lineWidth = Math.max(2, fontSize * 0.08);
          context.strokeText(textValue || "XUXU AI", x, y);
          context.fillText(textValue || "XUXU AI", x, y);
          context.restore();
        }

        const blob = await canvasToBlob(
          canvas,
          outputFormat,
          outputFormat === "image/png" ? undefined : 0.92,
        );
        const nextUrl = URL.createObjectURL(blob);

        if (cancelled) {
          URL.revokeObjectURL(nextUrl);
          return;
        }

        setResultUrl((current) => {
          if (current) {
            URL.revokeObjectURL(current);
          }

          return nextUrl;
        });
        setNoticeMessage(labels.successLabel);
      } catch {
        if (!cancelled) {
          setErrorMessage(labels.errorLabel);
          setNoticeMessage("");
        }
      } finally {
        if (!cancelled) {
          setIsRendering(false);
        }
      }
    };

    void renderWatermark();

    return () => {
      cancelled = true;
    };
  }, [
    labels.errorLabel,
    labels.successLabel,
    logoPreviewUrl,
    mode,
    opacity,
    outputFormat,
    padding,
    position,
    sizeRatio,
    sourcePreviewUrl,
    textValue,
  ]);

  const resultFileName = useMemo(() => {
    const extension =
      BROWSER_IMAGE_OUTPUT_OPTIONS.find((option) => option.value === outputFormat)
        ?.extension ?? "png";

    if (!sourceFile) {
      return `watermarked-image.${extension}`;
    }

    return `${getFileBaseName(sourceFile.name)}-watermark.${extension}`;
  }, [outputFormat, sourceFile]);

  const handleFileChange =
    (setter: (file: File | null) => void) =>
    (event: ChangeEvent<HTMLInputElement>) => {
      const nextFile = event.target.files?.[0] ?? null;
      event.currentTarget.value = "";

      if (!nextFile) {
        return;
      }

      if (!nextFile.type.startsWith("image/")) {
        setErrorMessage(labels.errorLabel);
        setNoticeMessage("");
        return;
      }

      setter(nextFile);
      setErrorMessage("");
      setNoticeMessage("");
    };

  const handleClear = () => {
    setSourceFile(null);
    setLogoFile(null);
    setMode("text");
    setTextValue("XUXU AI");
    setPosition("bottom-right");
    setOpacity(0.7);
    setSizeRatio(0.18);
    setPadding(32);
    setOutputFormat("image/png");
    setNoticeMessage("");
    setErrorMessage("");
    setResultUrl((current) => {
      if (current) {
        URL.revokeObjectURL(current);
      }

      return null;
    });
  };

  return (
    <div className="relative overflow-hidden">
      <div className="absolute inset-x-0 top-0 -z-10 h-[28rem] bg-[radial-gradient(circle_at_top_left,_rgba(244,114,182,0.18),_transparent_42%),radial-gradient(circle_at_top_right,_rgba(251,191,36,0.16),_transparent_36%)]" />

      <section className="mx-auto w-full max-w-[88rem] px-3 pb-12 pt-6 sm:px-5 sm:pb-20 sm:pt-14">
        <div className="rounded-[2rem] border border-pink-100 bg-white/90 p-5 shadow-[0_24px_80px_rgba(244,114,182,0.10)] backdrop-blur sm:p-8">
          <p className="text-xs font-semibold uppercase text-pink-600 sm:text-sm">
            {labels.heroBadge}
          </p>
          <h1 className="mt-3 max-w-3xl text-3xl font-semibold uppercase leading-tight text-zinc-950 sm:text-5xl">
            {labels.heroTitle}
          </h1>
          <p className="mt-4 max-w-3xl text-sm leading-7 text-zinc-600 sm:mt-5 sm:text-lg sm:leading-8">
            {labels.heroDescription}
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            {labels.heroTags.map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-pink-100 bg-pink-50 px-3 py-2 text-xs font-medium text-pink-700 sm:px-4 sm:text-sm"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-[0.94fr_1.06fr]">
          <div className="rounded-[2rem] border border-sky-100 bg-white p-5 shadow-[0_24px_80px_rgba(14,165,233,0.08)] sm:p-7">
            <div className="flex items-center justify-between border-b border-sky-100 pb-4">
              <div>
                <p className="text-xs font-semibold uppercase text-sky-500">
                  {labels.uploadBadge}
                </p>
                <h2 className="mt-2 text-2xl font-semibold uppercase text-zinc-950">
                  {labels.uploadTitle}
                </h2>
              </div>
            </div>

            <div className="mt-5 rounded-[1.6rem] border border-dashed border-sky-200 bg-sky-50/50 p-5">
              <input
                ref={sourceInputRef}
                type="file"
                accept="image/png,image/jpeg,image/jpg,image/webp"
                className="hidden"
                onChange={handleFileChange(setSourceFile)}
              />
              <button
                type="button"
                onClick={() => sourceInputRef.current?.click()}
                className="inline-flex w-full cursor-pointer items-center justify-center rounded-full bg-sky-500 px-5 py-3 text-sm font-semibold text-white transition-all hover:-translate-y-0.5 hover:bg-sky-600"
              >
                {labels.uploadAction}
              </button>
              <p className="mt-3 text-sm leading-7 text-zinc-600">
                {labels.uploadHint}
              </p>

              <input
                ref={logoInputRef}
                type="file"
                accept="image/png,image/jpeg,image/jpg,image/webp"
                className="hidden"
                onChange={handleFileChange(setLogoFile)}
              />
              <button
                type="button"
                onClick={() => logoInputRef.current?.click()}
                className="mt-4 inline-flex w-full cursor-pointer items-center justify-center rounded-full border border-pink-100 bg-white px-5 py-3 text-sm font-semibold text-pink-700 transition-colors hover:bg-pink-50"
              >
                {labels.logoAction}
              </button>
            </div>

            <div className="mt-5 rounded-[1.5rem] border border-sky-100 bg-white p-4">
              <p className="text-xs font-semibold uppercase text-sky-500">
                {labels.settingsTitle}
              </p>

              <div className="mt-4 grid gap-4">
                <label className="block">
                  <span className="text-xs font-semibold uppercase text-zinc-500">
                    {labels.modeLabel}
                  </span>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setMode("text")}
                      className={`rounded-2xl px-4 py-3 text-sm font-semibold transition-colors ${
                        mode === "text"
                          ? "bg-pink-500 text-white"
                          : "border border-sky-100 bg-sky-50 text-zinc-700"
                      }`}
                    >
                      {labels.modeTextLabel}
                    </button>
                    <button
                      type="button"
                      onClick={() => setMode("logo")}
                      className={`rounded-2xl px-4 py-3 text-sm font-semibold transition-colors ${
                        mode === "logo"
                          ? "bg-pink-500 text-white"
                          : "border border-sky-100 bg-sky-50 text-zinc-700"
                      }`}
                    >
                      {labels.modeLogoLabel}
                    </button>
                  </div>
                </label>

                {mode === "text" ? (
                  <label className="block">
                    <span className="text-xs font-semibold uppercase text-zinc-500">
                      {labels.textLabel}
                    </span>
                    <input
                      type="text"
                      value={textValue}
                      onChange={(event) => setTextValue(event.target.value)}
                      className="mt-2 w-full rounded-2xl border border-sky-100 bg-sky-50 px-4 py-3 text-sm font-medium text-zinc-900 outline-none transition focus:border-sky-300"
                    />
                  </label>
                ) : null}

                <label className="block">
                  <span className="text-xs font-semibold uppercase text-zinc-500">
                    {labels.positionLabel}
                  </span>
                  <select
                    value={position}
                    onChange={(event) =>
                      setPosition(event.target.value as WatermarkPosition)
                    }
                    className="mt-2 w-full rounded-2xl border border-sky-100 bg-sky-50 px-4 py-3 text-sm font-medium text-zinc-900 outline-none transition focus:border-sky-300"
                  >
                    {POSITION_OPTIONS.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </label>

                <RangeField
                  label={labels.opacityLabel}
                  value={Math.round(opacity * 100)}
                  min={15}
                  max={100}
                  step={1}
                  onChange={(value) => setOpacity(value / 100)}
                  suffix="%"
                />
                <RangeField
                  label={labels.sizeLabel}
                  value={Math.round(sizeRatio * 100)}
                  min={8}
                  max={40}
                  step={1}
                  onChange={(value) => setSizeRatio(value / 100)}
                  suffix="%"
                />
                <RangeField
                  label={labels.paddingLabel}
                  value={padding}
                  min={8}
                  max={96}
                  step={1}
                  onChange={setPadding}
                  suffix="px"
                />

                <label className="block">
                  <span className="text-xs font-semibold uppercase text-zinc-500">
                    {labels.formatLabel}
                  </span>
                  <select
                    value={outputFormat}
                    onChange={(event) =>
                      setOutputFormat(
                        event.target.value as BrowserImageOutputFormat,
                      )
                    }
                    className="mt-2 w-full rounded-2xl border border-sky-100 bg-sky-50 px-4 py-3 text-sm font-medium text-zinc-900 outline-none transition focus:border-sky-300"
                  >
                    {BROWSER_IMAGE_OUTPUT_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </div>

            <div className="mt-5 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                disabled={isRendering}
                className="inline-flex cursor-default items-center justify-center rounded-full bg-pink-500 px-5 py-3 text-sm font-semibold text-white disabled:opacity-70"
              >
                {isRendering ? labels.renderingLabel : labels.renderLabel}
              </button>
              <button
                type="button"
                onClick={handleClear}
                className="inline-flex cursor-pointer items-center justify-center rounded-full border border-sky-100 bg-white px-5 py-3 text-sm font-semibold text-zinc-800 transition-colors hover:bg-sky-50"
              >
                {labels.clearLabel}
              </button>
            </div>

            {noticeMessage ? (
              <p className="mt-5 rounded-2xl border border-emerald-300/30 bg-emerald-400/10 px-4 py-3 text-sm text-emerald-700">
                {noticeMessage}
              </p>
            ) : null}

            {errorMessage ? (
              <p className="mt-5 rounded-2xl border border-rose-300/30 bg-rose-400/10 px-4 py-3 text-sm text-rose-700">
                {errorMessage}
              </p>
            ) : null}

            <div className="mt-6 rounded-[1.5rem] border border-sky-100 bg-sky-50/40 p-4">
              <p className="text-xs font-semibold uppercase text-sky-500">
                {labels.originalLabel}
              </p>
              <div className="mt-3 overflow-hidden rounded-2xl border border-sky-100 bg-white">
                {sourcePreviewUrl ? (
                  <img
                    src={sourcePreviewUrl}
                    alt={labels.originalLabel}
                    className="h-72 w-full object-contain"
                  />
                ) : (
                  <div className="flex h-72 items-center justify-center px-6 text-center text-sm leading-7 text-zinc-500">
                    {labels.outputHint}
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="rounded-[2rem] border border-zinc-200 bg-zinc-950 p-5 text-white shadow-[0_24px_80px_rgba(15,23,42,0.18)] sm:p-7">
            <div className="flex flex-col gap-3 border-b border-white/10 pb-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-[10px] uppercase text-pink-300 sm:text-xs">
                  {labels.resultLabel}
                </p>
                <h2 className="mt-2 text-xl font-semibold uppercase sm:text-2xl">
                  {labels.resultLabel}
                </h2>
              </div>
              {resultUrl ? (
                <a
                  href={resultUrl}
                  download={resultFileName}
                  className="inline-flex items-center justify-center rounded-full bg-white px-4 py-2 text-sm font-semibold text-zinc-950 transition-colors hover:bg-pink-100"
                >
                  {labels.downloadLabel}
                </a>
              ) : null}
            </div>

            <div className="mt-5 overflow-hidden rounded-[1.6rem] border border-white/10 bg-white/5">
              {resultUrl ? (
                <img
                  src={resultUrl}
                  alt={labels.resultLabel}
                  className="h-[30rem] w-full object-contain"
                />
              ) : (
                <div className="flex h-[30rem] items-center justify-center px-6 text-center text-sm leading-7 text-zinc-300">
                  {labels.outputHint}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
