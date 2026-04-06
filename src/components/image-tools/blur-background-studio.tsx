import { useEffect, useMemo, useRef, useState, type ChangeEvent } from "react";
import { useTranslation } from "next-i18next/pages";

import {
  BROWSER_IMAGE_OUTPUT_OPTIONS,
  type BrowserImageOutputFormat,
  canvasToBlob,
  clamp,
  getFileBaseName,
  loadImageElement,
} from "@/lib/browser-image";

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

export function BlurBackgroundStudio() {
  const { i18n } = useTranslation("common");
  const isVietnamese = i18n.language.startsWith("vi");
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [sourcePreviewUrl, setSourcePreviewUrl] = useState<string | null>(null);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [blurAmount, setBlurAmount] = useState(18);
  const [focusX, setFocusX] = useState(50);
  const [focusY, setFocusY] = useState(44);
  const [focusWidth, setFocusWidth] = useState(38);
  const [focusHeight, setFocusHeight] = useState(58);
  const [feather, setFeather] = useState(22);
  const [outputFormat, setOutputFormat] =
    useState<BrowserImageOutputFormat>("image/jpeg");
  const [isRendering, setIsRendering] = useState(false);
  const [noticeMessage, setNoticeMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const labels = useMemo(
    () =>
      isVietnamese
        ? {
            heroBadge: "Tool Image",
            heroTitle: "Lam mo hau canh cho anh chan dung.",
            heroDescription:
              "Tai anh len, dat tam focus vao chu the, dieu chinh vung giu net, va tao hieu ung blur background ngay trong browser.",
            heroTags: ["Blur background", "Portrait", "Focus mask", "Client-side"],
            uploadBadge: "Input",
            uploadTitle: "Anh can lam mo nen",
            uploadAction: "Chon anh",
            uploadHint:
              "Anh chan dung chup giua khung se cho ket qua dep hon vi focus mac dinh nam o trung tam.",
            settingsTitle: "Tuy chinh blur",
            blurLabel: "Do mo",
            focusXLabel: "Tam ngang",
            focusYLabel: "Tam doc",
            focusWidthLabel: "Rong vung net",
            focusHeightLabel: "Cao vung net",
            featherLabel: "Do mem vien",
            formatLabel: "Dinh dang xuat",
            clearLabel: "Xoa het",
            renderLabel: "Cap nhat blur",
            renderingLabel: "Dang render...",
            successLabel: "Da tao anh blur background thanh cong.",
            errorLabel: "Khong the tao hieu ung blur cho file nay.",
            originalLabel: "Anh goc",
            resultLabel: "Anh da lam mo nen",
            outputHint: "Anh blur se xuat hien tai day.",
            downloadLabel: "Tai anh",
          }
        : {
            heroBadge: "Tool Image",
            heroTitle: "Blur the background behind a portrait.",
            heroDescription:
              "Upload a portrait, place the focus area over the subject, adjust the protected region, and render a soft background blur directly in the browser.",
            heroTags: ["Blur background", "Portrait", "Focus mask", "Client-side"],
            uploadBadge: "Input",
            uploadTitle: "Source portrait",
            uploadAction: "Choose image",
            uploadHint:
              "Portraits with the subject near the center work best because the default focus mask starts around the middle of the frame.",
            settingsTitle: "Blur settings",
            blurLabel: "Blur strength",
            focusXLabel: "Horizontal center",
            focusYLabel: "Vertical center",
            focusWidthLabel: "Focus width",
            focusHeightLabel: "Focus height",
            featherLabel: "Edge softness",
            formatLabel: "Output format",
            clearLabel: "Clear all",
            renderLabel: "Refresh blur",
            renderingLabel: "Rendering...",
            successLabel: "Background blur rendered successfully.",
            errorLabel: "This image could not be rendered with background blur.",
            originalLabel: "Original image",
            resultLabel: "Blurred background image",
            outputHint: "Your blurred preview will appear here.",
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
    return () => {
      if (resultUrl) {
        URL.revokeObjectURL(resultUrl);
      }
    };
  }, [resultUrl]);

  useEffect(() => {
    let cancelled = false;

    const renderBlur = async () => {
      if (!sourcePreviewUrl) {
        return;
      }

      setIsRendering(true);
      setErrorMessage("");

      try {
        const image = await loadImageElement(sourcePreviewUrl);
        const width = image.naturalWidth;
        const height = image.naturalHeight;

        const sharpCanvas = document.createElement("canvas");
        sharpCanvas.width = width;
        sharpCanvas.height = height;
        const sharpContext = sharpCanvas.getContext("2d");

        const blurredCanvas = document.createElement("canvas");
        blurredCanvas.width = width;
        blurredCanvas.height = height;
        const blurredContext = blurredCanvas.getContext("2d");

        const maskCanvas = document.createElement("canvas");
        maskCanvas.width = width;
        maskCanvas.height = height;
        const maskContext = maskCanvas.getContext("2d");

        const resultCanvas = document.createElement("canvas");
        resultCanvas.width = width;
        resultCanvas.height = height;
        const resultContext = resultCanvas.getContext("2d");

        if (
          !sharpContext ||
          !blurredContext ||
          !maskContext ||
          !resultContext
        ) {
          throw new Error("Canvas unavailable");
        }

        sharpContext.drawImage(image, 0, 0);

        blurredContext.filter = `blur(${blurAmount}px)`;
        blurredContext.drawImage(image, 0, 0);
        blurredContext.filter = "none";

        const centerX = (focusX / 100) * width;
        const centerY = (focusY / 100) * height;
        const radiusX = (focusWidth / 100) * width * 0.5;
        const radiusY = (focusHeight / 100) * height * 0.5;
        const softness = clamp(feather / 100, 0.05, 0.95);

        maskContext.save();
        maskContext.translate(centerX, centerY);
        maskContext.scale(radiusX, radiusY);
        const gradient = maskContext.createRadialGradient(0, 0, 0, 0, 0, 1);
        gradient.addColorStop(0, "rgba(255,255,255,1)");
        gradient.addColorStop(clamp(1 - softness, 0.05, 0.92), "rgba(255,255,255,1)");
        gradient.addColorStop(1, "rgba(255,255,255,0)");
        maskContext.fillStyle = gradient;
        maskContext.fillRect(-1.2, -1.2, 2.4, 2.4);
        maskContext.restore();

        sharpContext.globalCompositeOperation = "destination-in";
        sharpContext.drawImage(maskCanvas, 0, 0);
        sharpContext.globalCompositeOperation = "source-over";

        resultContext.drawImage(blurredCanvas, 0, 0);
        resultContext.drawImage(sharpCanvas, 0, 0);

        const blob = await canvasToBlob(
          resultCanvas,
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

    void renderBlur();

    return () => {
      cancelled = true;
    };
  }, [
    blurAmount,
    feather,
    focusHeight,
    focusWidth,
    focusX,
    focusY,
    labels.errorLabel,
    labels.successLabel,
    outputFormat,
    sourcePreviewUrl,
  ]);

  const resultFileName = useMemo(() => {
    const extension =
      BROWSER_IMAGE_OUTPUT_OPTIONS.find((option) => option.value === outputFormat)
        ?.extension ?? "jpg";

    if (!sourceFile) {
      return `blur-background.${extension}`;
    }

    return `${getFileBaseName(sourceFile.name)}-blur-background.${extension}`;
  }, [outputFormat, sourceFile]);

  const handleChooseFile = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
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

    setSourceFile(nextFile);
    setErrorMessage("");
    setNoticeMessage("");
  };

  const handleClear = () => {
    setSourceFile(null);
    setBlurAmount(18);
    setFocusX(50);
    setFocusY(44);
    setFocusWidth(38);
    setFocusHeight(58);
    setFeather(22);
    setOutputFormat("image/jpeg");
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
      <div className="absolute inset-x-0 top-0 -z-10 h-[28rem] bg-[radial-gradient(circle_at_top_left,_rgba(16,185,129,0.18),_transparent_42%),radial-gradient(circle_at_top_right,_rgba(59,130,246,0.16),_transparent_36%)]" />

      <section className="mx-auto w-full max-w-[88rem] px-3 pb-12 pt-6 sm:px-5 sm:pb-20 sm:pt-14">
        <div className="rounded-[2rem] border border-emerald-100 bg-white/90 p-5 shadow-[0_24px_80px_rgba(16,185,129,0.10)] backdrop-blur sm:p-8">
          <p className="text-xs font-semibold uppercase text-emerald-600 sm:text-sm">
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
                className="rounded-full border border-emerald-100 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-700 sm:px-4 sm:text-sm"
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
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/jpg,image/webp"
                className="hidden"
                onChange={handleFileChange}
              />
              <button
                type="button"
                onClick={handleChooseFile}
                className="inline-flex w-full cursor-pointer items-center justify-center rounded-full bg-sky-500 px-5 py-3 text-sm font-semibold text-white transition-all hover:-translate-y-0.5 hover:bg-sky-600"
              >
                {labels.uploadAction}
              </button>
              <p className="mt-3 text-sm leading-7 text-zinc-600">
                {labels.uploadHint}
              </p>
            </div>

            <div className="mt-5 rounded-[1.5rem] border border-sky-100 bg-white p-4">
              <p className="text-xs font-semibold uppercase text-sky-500">
                {labels.settingsTitle}
              </p>

              <div className="mt-4 grid gap-4">
                <RangeField
                  label={labels.blurLabel}
                  value={blurAmount}
                  min={4}
                  max={40}
                  step={1}
                  onChange={setBlurAmount}
                  suffix="px"
                />
                <RangeField
                  label={labels.focusXLabel}
                  value={focusX}
                  min={10}
                  max={90}
                  step={1}
                  onChange={setFocusX}
                  suffix="%"
                />
                <RangeField
                  label={labels.focusYLabel}
                  value={focusY}
                  min={10}
                  max={90}
                  step={1}
                  onChange={setFocusY}
                  suffix="%"
                />
                <RangeField
                  label={labels.focusWidthLabel}
                  value={focusWidth}
                  min={12}
                  max={80}
                  step={1}
                  onChange={setFocusWidth}
                  suffix="%"
                />
                <RangeField
                  label={labels.focusHeightLabel}
                  value={focusHeight}
                  min={18}
                  max={90}
                  step={1}
                  onChange={setFocusHeight}
                  suffix="%"
                />
                <RangeField
                  label={labels.featherLabel}
                  value={feather}
                  min={6}
                  max={50}
                  step={1}
                  onChange={setFeather}
                  suffix="%"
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
                className="inline-flex cursor-default items-center justify-center rounded-full bg-emerald-500 px-5 py-3 text-sm font-semibold text-white disabled:opacity-70"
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
                <p className="text-[10px] uppercase text-emerald-300 sm:text-xs">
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
                  className="inline-flex items-center justify-center rounded-full bg-white px-4 py-2 text-sm font-semibold text-zinc-950 transition-colors hover:bg-emerald-100"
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
