import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type PointerEvent,
} from "react";
import { useTranslation } from "next-i18next/pages";

import {
  BROWSER_IMAGE_OUTPUT_OPTIONS,
  type BrowserImageOutputFormat,
  canvasToBlob,
  getFileBaseName,
  loadImageElement,
} from "@/lib/browser-image";

type PortraitPresetId = "3x4" | "4x6";
type PortraitBackgroundMode = "color" | "image";

const PRESET_OPTIONS: Record<
  PortraitPresetId,
  { width: number; height: number; ratioLabel: string }
> = {
  "3x4": { width: 900, height: 1200, ratioLabel: "3x4" },
  "4x6": { width: 1200, height: 1800, ratioLabel: "4x6" },
};

export function PortraitIdPhotoStudio() {
  const { i18n } = useTranslation("common");
  const isVietnamese = i18n.language.startsWith("vi");
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const backgroundImageInputRef = useRef<HTMLInputElement | null>(null);
  const outputFrameRef = useRef<HTMLDivElement | null>(null);
  const outputImageRef = useRef<HTMLImageElement | null>(null);
  const dragStateRef = useRef<{
    startY: number;
    startOffsetY: number;
    startX: number;
    startOffsetX: number;
    lastClientX: number;
    lastClientY: number;
    frameId: number | null;
  } | null>(null);
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [sourcePreviewUrl, setSourcePreviewUrl] = useState<string | null>(null);
  const [backgroundImageFile, setBackgroundImageFile] = useState<File | null>(
    null,
  );
  const [backgroundImagePreviewUrl, setBackgroundImagePreviewUrl] = useState<
    string | null
  >(null);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [presetId, setPresetId] = useState<PortraitPresetId>("3x4");
  const [backgroundMode, setBackgroundMode] =
    useState<PortraitBackgroundMode>("color");
  const [backgroundColor, setBackgroundColor] = useState("#ffffff");
  const [scale, setScale] = useState(1);
  const [offsetX, setOffsetX] = useState(0);
  const [offsetY, setOffsetY] = useState(0);
  const [outputPreviewScale, setOutputPreviewScale] = useState(1);
  const [outputFormat, setOutputFormat] =
    useState<BrowserImageOutputFormat>("image/jpeg");
  const [isRendering, setIsRendering] = useState(false);
  const [isDraggingOutput, setIsDraggingOutput] = useState(false);
  const [noticeMessage, setNoticeMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const applyOutputTransform = (nextOffsetX: number, nextOffsetY: number) => {
    const imageElement = outputImageRef.current;

    if (!imageElement) {
      return;
    }


    imageElement.style.transform = `translate(calc(-50% + ${nextOffsetX * outputPreviewScale}px), calc(-50% + ${nextOffsetY * outputPreviewScale}px))`;
  };

  const outputAspectRatio = presetId === "3x4" ? "3 / 4" : "2 / 3";
  const outputGridLines = presetId === "4x6"
    ? {
        vertical: [25, 50, 75],
        horizontal: [33.33, 66.67],
      }
    : {
        vertical: [33.33, 66.67],
        horizontal: [33.33, 66.67],
      };

  const labels = useMemo(
    () =>
      isVietnamese
        ? {
            heroBadge: "Tool Image",
            heroTitle: "Chuyen anh chan dung thanh anh the.",
            heroDescription:
              "Tai anh len, canh lai bo cuc, chon nen mau hoac anh nen, va xuat anh the 3x4 hoac 4x6 ngay tren trinh duyet.",
            heroTags: ["3x4", "4x6", "Nen tuy chon", "Client-side"],
            uploadBadge: "Input",
            uploadTitle: "Anh chan dung",
            uploadAction: "Chon anh",
            uploadHint:
              "Nen dung anh doc, mat ro, va chu the nam gan giua khung de canh anh the nhanh hon.",
            settingsTitle: "Canh anh the",
            presetLabel: "Ty le anh the",
            backgroundLabel: "Nen anh",
            backgroundColorModeLabel: "Nen mau",
            backgroundImageModeLabel: "Anh nen",
            backgroundImageAction: "Chon anh nen",
            scaleLabel: "Phong to",
            offsetLabel: "Di chuyen anh",
            offsetHint: "Keo truc tiep o khung output de canh vi tri.",
            formatLabel: "Dinh dang xuat",
            processLabel: "Tao anh the",
            processingLabel: "Dang tao...",
            clearLabel: "Xoa het",
            successLabel:
              "Anh the da san sang. Ban co the xem truoc va tai xuong ngay.",
            errorLabel: "Khong the tao anh the tu file nay. Hay thu anh khac.",
            originalLabel: "Anh goc",
            resultLabel: "Anh the da tao",
            outputHint: "Anh the se xuat hien tai day sau khi tai anh len.",
            downloadLabel: "Tai anh the",
            helperText:
              "Meo: dung anh da xoa nen de ket qua tron sach hon khi doi nen.",
          }
        : {
            heroBadge: "Tool Image",
            heroTitle: "Turn portrait photos into ID photos.",
            heroDescription:
              "Upload a portrait, adjust the framing, pick a solid color or a background image, and export a 3x4 or 4x6 ID photo directly in the browser.",
            heroTags: ["3x4", "4x6", "Custom background", "Client-side"],
            uploadBadge: "Input",
            uploadTitle: "Portrait image",
            uploadAction: "Choose image",
            uploadHint:
              "Portrait-oriented photos with the subject near the center work best for fast ID photo framing.",
            settingsTitle: "ID photo settings",
            presetLabel: "Photo ratio",
            backgroundLabel: "Background",
            backgroundColorModeLabel: "Solid color",
            backgroundImageModeLabel: "Background image",
            backgroundImageAction: "Choose background image",
            scaleLabel: "Zoom",
            offsetLabel: "Move image",
            offsetHint:
              "Drag directly on the output frame to reposition the portrait.",
            formatLabel: "Output format",
            processLabel: "Generate ID photo",
            processingLabel: "Rendering...",
            clearLabel: "Clear all",
            successLabel:
              "Your ID photo is ready. Preview it and download the file.",
            errorLabel:
              "This file could not be turned into an ID photo. Try another image.",
            originalLabel: "Original image",
            resultLabel: "Generated ID photo",
            outputHint: "Your ID photo preview will appear here after upload.",
            downloadLabel: "Download ID photo",
            helperText:
              "Tip: transparent cutouts from Remove BG usually produce cleaner results when you switch backgrounds.",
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

    return () => URL.revokeObjectURL(nextUrl);
  }, [sourceFile]);

  useEffect(() => {
    if (!backgroundImageFile) {
      setBackgroundImagePreviewUrl(null);
      return undefined;
    }

    const nextUrl = URL.createObjectURL(backgroundImageFile);
    setBackgroundImagePreviewUrl(nextUrl);

    return () => URL.revokeObjectURL(nextUrl);
  }, [backgroundImageFile]);

  useEffect(() => {
    return () => {
      if (resultUrl) {
        URL.revokeObjectURL(resultUrl);
      }
    };
  }, [resultUrl]);

  useEffect(() => {
    return () => {
      dragStateRef.current = null;
      setIsDraggingOutput(false);
    };
  }, []);

  useEffect(() => {
    const frameElement = outputFrameRef.current;

    if (!frameElement) {
      return undefined;
    }

    const updatePreviewScale = () => {
      const frameWidth = frameElement.getBoundingClientRect().width;
      if (!frameWidth) {
        return;
      }

      const preset = PRESET_OPTIONS[presetId];
      setOutputPreviewScale(frameWidth / preset.width);
    };

    updatePreviewScale();

    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', updatePreviewScale);
      return () => window.removeEventListener('resize', updatePreviewScale);
    }

    const observer = new ResizeObserver(updatePreviewScale);
    observer.observe(frameElement);

    return () => observer.disconnect();
  }, [presetId]);

  useEffect(() => {
    let cancelled = false;

    const renderPortrait = async () => {
      if (!sourcePreviewUrl) {
        return;
      }

      setIsRendering(true);
      setErrorMessage("");

      try {
        const image = await loadImageElement(sourcePreviewUrl);
        const backgroundImage =
          backgroundMode === "image" && backgroundImagePreviewUrl
            ? await loadImageElement(backgroundImagePreviewUrl)
            : null;
        const preset = PRESET_OPTIONS[presetId];
        const canvas = document.createElement("canvas");
        canvas.width = preset.width;
        canvas.height = preset.height;

        const context = canvas.getContext("2d");

        if (!context) {
          throw new Error("Canvas unavailable");
        }

        if (backgroundImage) {
          const coverScale = Math.max(
            canvas.width / backgroundImage.naturalWidth,
            canvas.height / backgroundImage.naturalHeight,
          );
          const backgroundWidth = backgroundImage.naturalWidth * coverScale;
          const backgroundHeight = backgroundImage.naturalHeight * coverScale;
          const backgroundX = (canvas.width - backgroundWidth) / 2;
          const backgroundY = (canvas.height - backgroundHeight) / 2;
          context.drawImage(
            backgroundImage,
            backgroundX,
            backgroundY,
            backgroundWidth,
            backgroundHeight,
          );
        } else {
          context.fillStyle = backgroundColor;
          context.fillRect(0, 0, canvas.width, canvas.height);
        }

        const baseScale = Math.max(
          canvas.width / image.naturalWidth,
          canvas.height / image.naturalHeight,
        );
        const drawWidth = image.naturalWidth * baseScale * scale;
        const drawHeight = image.naturalHeight * baseScale * scale;
        const drawX = (canvas.width - drawWidth) / 2 + offsetX;
        const drawY = (canvas.height - drawHeight) / 2 + offsetY;

        context.drawImage(image, drawX, drawY, drawWidth, drawHeight);

        const blob = await canvasToBlob(
          canvas,
          outputFormat,
          outputFormat === "image/png" ? undefined : 0.94,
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

    void renderPortrait();

    return () => {
      cancelled = true;
    };
  }, [
    backgroundColor,
    backgroundImagePreviewUrl,
    backgroundMode,
    labels.errorLabel,
    labels.successLabel,
    offsetX,
    offsetY,
    outputFormat,
    presetId,
    scale,
    sourcePreviewUrl,
  ]);

  const handleChooseFile = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const nextFile = event.target.files?.[0] ?? null;
    event.currentTarget.value = "";

    if (!nextFile) return;

    if (!nextFile.type.startsWith("image/")) {
      setErrorMessage(labels.errorLabel);
      setNoticeMessage("");
      return;
    }

    setSourceFile(nextFile);
    setScale(1);
    setOffsetX(0);
    setOffsetY(0);
    setErrorMessage("");
    setNoticeMessage("");
  };

  const handleBackgroundImageChange = (
    event: ChangeEvent<HTMLInputElement>,
  ) => {
    const nextFile = event.target.files?.[0] ?? null;
    event.currentTarget.value = "";

    if (!nextFile) return;

    if (!nextFile.type.startsWith("image/")) {
      setErrorMessage(labels.errorLabel);
      setNoticeMessage("");
      return;
    }

    setBackgroundImageFile(nextFile);
    setBackgroundMode("image");
    setErrorMessage("");
    setNoticeMessage("");
  };

  const startOutputDrag = (clientX: number, clientY: number) => {
    const dragState = dragStateRef.current;
    if (dragState && dragState.frameId !== null) {
      cancelAnimationFrame(dragState.frameId);
    }

    dragStateRef.current = {
      startY: clientY,
      startOffsetY: offsetY,
      startX: clientX,
      startOffsetX: offsetX,
      lastClientX: clientX,
      lastClientY: clientY,
      frameId: null,
    };
    setIsDraggingOutput(true);
  };

  const scheduleOutputTransform = () => {
    const dragState = dragStateRef.current;
    if (!dragState || dragState.frameId !== null) {
      return;
    }

    dragState.frameId = window.requestAnimationFrame(() => {
      const currentDragState = dragStateRef.current;
      if (!currentDragState) {
        return;
      }

      currentDragState.frameId = null;
      const deltaY = currentDragState.lastClientY - currentDragState.startY;
      const deltaX = currentDragState.lastClientX - currentDragState.startX;
      const nextOffsetY = currentDragState.startOffsetY + deltaY / outputPreviewScale;
      const nextOffsetX = currentDragState.startOffsetX + deltaX / outputPreviewScale;

      applyOutputTransform(nextOffsetX, nextOffsetY);
    });
  };

  const finishOutputDrag = (clientX?: number, clientY?: number) => {
    const dragState = dragStateRef.current;
    if (!dragState) {
      return;
    }

    if (dragState.frameId !== null) {
      cancelAnimationFrame(dragState.frameId);
      dragState.frameId = null;
    }

    const finalClientX = clientX ?? dragState.lastClientX;
    const finalClientY = clientY ?? dragState.lastClientY;
    const deltaX = finalClientX - dragState.startX;
    const deltaY = finalClientY - dragState.startY;
    const nextOffsetX = dragState.startOffsetX + deltaX / outputPreviewScale;
    const nextOffsetY = dragState.startOffsetY + deltaY / outputPreviewScale;

    applyOutputTransform(nextOffsetX, nextOffsetY);
    dragStateRef.current = null;
    setOffsetX(nextOffsetX);
    setOffsetY(nextOffsetY);
    setIsDraggingOutput(false);
  };

  const handleOutputPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (!resultUrl) return;
    event.preventDefault();
    startOutputDrag(event.clientX, event.clientY);
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handleOutputPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!dragStateRef.current) return;
    event.preventDefault();
    dragStateRef.current.lastClientX = event.clientX;
    dragStateRef.current.lastClientY = event.clientY;
    scheduleOutputTransform();
  };

  const handleOutputPointerUp = (event: PointerEvent<HTMLDivElement>) => {
    if (!dragStateRef.current) return;
    event.preventDefault();
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    finishOutputDrag(event.clientX, event.clientY);
  };

  const handleOutputPointerCancel = (event: PointerEvent<HTMLDivElement>) => {
    if (!dragStateRef.current) return;
    event.preventDefault();
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    finishOutputDrag();
  };

  const handleClear = () => {
    const dragState = dragStateRef.current;
    if (dragState && dragState.frameId !== null) {
      cancelAnimationFrame(dragState.frameId);
    }

    dragStateRef.current = null;
    setSourceFile(null);
    setBackgroundImageFile(null);
    setScale(1);
    setOffsetX(0);
    setOffsetY(0);
    setBackgroundMode("color");
    setBackgroundColor("#ffffff");
    setOutputFormat("image/jpeg");
    setPresetId("3x4");
    setNoticeMessage("");
    setErrorMessage("");
    setIsDraggingOutput(false);
    setResultUrl((current) => {
      if (current) URL.revokeObjectURL(current);
      return null;
    });
  };

  const resultFileName = useMemo(() => {
    const extension =
      BROWSER_IMAGE_OUTPUT_OPTIONS.find(
        (option) => option.value === outputFormat,
      )?.extension ?? "jpg";

    if (!sourceFile) return `id-photo.${extension}`;
    return `${getFileBaseName(sourceFile.name)}-id-photo.${extension}`;
  }, [outputFormat, sourceFile]);

  return (
    <div className="relative overflow-hidden">
      <div className="absolute inset-x-0 top-0 -z-10 h-[28rem] bg-[radial-gradient(circle_at_top_left,_rgba(37,99,235,0.20),_transparent_42%),radial-gradient(circle_at_top_right,_rgba(56,189,248,0.18),_transparent_36%)]" />

      <section className="mx-auto w-full max-w-[88rem] px-3 pb-12 pt-6 sm:px-5 sm:pb-20 sm:pt-14">
        <div className="rounded-[2rem] border border-blue-100 bg-white/90 p-5 shadow-[0_24px_80px_rgba(37,99,235,0.10)] backdrop-blur sm:p-8">
          <p className="text-xs font-semibold uppercase text-blue-600 sm:text-sm">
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
                className="rounded-full border border-blue-100 bg-blue-50 px-3 py-2 text-xs font-medium text-blue-700 sm:px-4 sm:text-sm"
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
              <p className="mt-3 text-xs leading-6 text-zinc-500">
                {labels.helperText}
              </p>
            </div>

            <div className="mt-5 rounded-[1.5rem] border border-sky-100 bg-white p-4">
              <p className="text-xs font-semibold uppercase text-sky-500">
                {labels.settingsTitle}
              </p>

              <div className="mt-4 grid gap-4">
                <label className="block">
                  <span className="text-xs font-semibold uppercase text-zinc-500">
                    {labels.presetLabel}
                  </span>
                  <select
                    value={presetId}
                    onChange={(event) =>
                      setPresetId(event.target.value as PortraitPresetId)
                    }
                    className="mt-2 w-full rounded-2xl border border-sky-100 bg-sky-50 px-4 py-3 text-sm font-medium text-zinc-900 outline-none transition focus:border-sky-300"
                  >
                    {Object.entries(PRESET_OPTIONS).map(([value, preset]) => (
                      <option key={value} value={value}>
                        {preset.ratioLabel}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block">
                  <span className="text-xs font-semibold uppercase text-zinc-500">
                    {labels.backgroundLabel}
                  </span>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setBackgroundMode("color")}
                      className={`rounded-2xl px-4 py-3 text-sm font-semibold transition-colors ${
                        backgroundMode === "color"
                          ? "bg-blue-500 text-white"
                          : "border border-sky-100 bg-sky-50 text-zinc-700"
                      }`}
                    >
                      {labels.backgroundColorModeLabel}
                    </button>
                    <button
                      type="button"
                      onClick={() => setBackgroundMode("image")}
                      className={`rounded-2xl px-4 py-3 text-sm font-semibold transition-colors ${
                        backgroundMode === "image"
                          ? "bg-blue-500 text-white"
                          : "border border-sky-100 bg-sky-50 text-zinc-700"
                      }`}
                    >
                      {labels.backgroundImageModeLabel}
                    </button>
                  </div>
                </label>

                {backgroundMode === "color" ? (
                  <label className="block">
                    <span className="text-xs font-semibold uppercase text-zinc-500">
                      {labels.backgroundColorModeLabel}
                    </span>
                    <div className="mt-2 flex items-center gap-3">
                      <input
                        type="color"
                        value={backgroundColor}
                        onChange={(event) =>
                          setBackgroundColor(event.target.value)
                        }
                        className="h-11 w-16 cursor-pointer rounded-xl border border-sky-100 bg-white"
                      />
                      <span className="rounded-full border border-sky-100 bg-sky-50 px-3 py-2 text-xs font-semibold text-sky-700">
                        {backgroundColor.toUpperCase()}
                      </span>
                    </div>
                  </label>
                ) : (
                  <label className="block">
                    <span className="text-xs font-semibold uppercase text-zinc-500">
                      {labels.backgroundImageModeLabel}
                    </span>
                    <input
                      ref={backgroundImageInputRef}
                      type="file"
                      accept="image/png,image/jpeg,image/jpg,image/webp"
                      className="hidden"
                      onChange={handleBackgroundImageChange}
                    />
                    <button
                      type="button"
                      onClick={() => backgroundImageInputRef.current?.click()}
                      className="mt-2 inline-flex w-full cursor-pointer items-center justify-center rounded-2xl border border-sky-100 bg-sky-50 px-4 py-3 text-sm font-semibold text-sky-700 transition-colors hover:bg-sky-100"
                    >
                      {labels.backgroundImageAction}
                    </button>
                    {backgroundImagePreviewUrl ? (
                      <div className="mt-3 overflow-hidden rounded-2xl border border-sky-100 bg-white">
                        <img
                          src={backgroundImagePreviewUrl}
                          alt={labels.backgroundImageModeLabel}
                          draggable={false}
                          className="h-28 w-full object-cover select-none"
                        />
                      </div>
                    ) : null}
                  </label>
                )}

                <label className="block">
                  <span className="flex items-center justify-between text-xs font-semibold uppercase text-zinc-500">
                    <span>{labels.scaleLabel}</span>
                    <span>{scale.toFixed(2)}x</span>
                  </span>
                  <input
                    type="range"
                    min="0.8"
                    max="10.0"
                    step="0.01"
                    value={scale}
                    onChange={(event) => setScale(Number(event.target.value))}
                    className="mt-3 w-full"
                  />
                </label>

                <label className="block">
                  <span className="flex items-center justify-between text-xs font-semibold uppercase text-zinc-500">
                    <span>{labels.offsetLabel}</span>
                    <span>{Math.round(offsetY)} px</span>
                  </span>
                  <p className="mt-3 text-xs leading-6 text-zinc-500">
                    {labels.offsetHint}
                  </p>
                </label>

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
                className="inline-flex cursor-default items-center justify-center rounded-full bg-blue-500 px-5 py-3 text-sm font-semibold text-white disabled:opacity-70"
              >
                {isRendering ? labels.processingLabel : labels.processLabel}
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
                  <div className="relative h-72 overflow-hidden bg-white select-none">
                    <img
                      src={sourcePreviewUrl}
                      alt={labels.originalLabel}
                      draggable={false}
                      className="absolute inset-0 h-full w-full object-contain select-none"
                    />
                  </div>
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
                <p className="text-[10px] uppercase text-blue-300 sm:text-xs">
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
                  className="inline-flex items-center justify-center rounded-full bg-white px-4 py-2 text-sm font-semibold text-zinc-950 transition-colors hover:bg-blue-100"
                >
                  {labels.downloadLabel}
                </a>
              ) : null}
            </div>

            <div
              className={`mt-5 flex items-center justify-center overflow-hidden border border-white/10 bg-white/5 p-4 ${
                resultUrl
                  ? isDraggingOutput
                    ? "cursor-grabbing"
                    : "cursor-grab"
                  : ""
              }`}
            >
              {resultUrl ? (
                <div
                  ref={outputFrameRef}
                  className="relative mx-auto w-full max-w-[22rem] overflow-hidden select-none touch-none sm:max-w-[24rem]"
                  style={{ aspectRatio: outputAspectRatio }}
                  onPointerDown={handleOutputPointerDown}
                  onPointerMove={handleOutputPointerMove}
                  onPointerUp={handleOutputPointerUp}
                  onPointerCancel={handleOutputPointerCancel}
                >
                  {backgroundMode === "image" && backgroundImagePreviewUrl ? (
                    <img
                      src={backgroundImagePreviewUrl}
                      alt={labels.backgroundImageModeLabel}
                      draggable={false}
                      className="pointer-events-none absolute inset-0 h-full w-full object-cover select-none"
                    />
                  ) : (
                    <div
                      className="pointer-events-none absolute inset-0"
                      style={{ backgroundColor }}
                    />
                  )}
                  {resultUrl ? (
                    <img
                      ref={outputImageRef}
                      src={resultUrl}
                      alt={labels.resultLabel}
                      draggable={false}
                      className="pointer-events-none absolute left-1/2 top-1/2 h-full w-full max-w-none object-contain select-none"
                      style={{
                        transform: `translate(calc(-50% + ${offsetX * outputPreviewScale}px), calc(-50% + ${offsetY * outputPreviewScale}px))`,
                      }}
                    />
                  ) : null}
                  <div className="pointer-events-none absolute inset-0">
                    <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(255,255,255,0.03)_0%,rgba(255,255,255,0.01)_100%)]" />
                    {outputGridLines.vertical.map((position) => (
                      <div
                        key={`v-${position}`}
                        className="absolute inset-y-0 w-px bg-white/15"
                        style={{ left: `${position}%` }}
                      />
                    ))}
                    {outputGridLines.horizontal.map((position) => (
                      <div
                        key={`h-${position}`}
                        className="absolute inset-x-0 h-px bg-white/15"
                        style={{ top: `${position}%` }}
                      />
                    ))}
                    <div className="absolute inset-0 border border-white/25" />
                    <span className="absolute left-3 top-3 rounded-full bg-zinc-950/60 px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-white">
                      {presetId === "3x4" ? "3:4" : "4:6"}
                    </span>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex w-full justify-center px-2">
                    <div
                      className="relative mx-auto w-full max-w-[22rem] overflow-hidden border border-white/15 bg-white/5 select-none sm:max-w-[24rem]"
                      style={{ aspectRatio: outputAspectRatio }}
                    >
                      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(135deg,rgba(255,255,255,0.03)_0%,rgba(255,255,255,0.01)_100%)]" />
                      {outputGridLines.vertical.map((position) => (
                        <div
                          key={`v-${position}`}
                          className="absolute inset-y-0 w-px bg-white/15"
                          style={{ left: `${position}%` }}
                        />
                      ))}
                      {outputGridLines.horizontal.map((position) => (
                        <div
                          key={`h-${position}`}
                          className="absolute inset-x-0 h-px bg-white/15"
                          style={{ top: `${position}%` }}
                        />
                      ))}
                      <div className="absolute inset-0 border border-white/25" />
                      <span className="absolute left-3 top-3 rounded-full bg-zinc-950/60 px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-white">
                        {presetId === "3x4" ? "3:4" : "4:6"}
                      </span>
                    </div>
                  </div>

                </>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}


























