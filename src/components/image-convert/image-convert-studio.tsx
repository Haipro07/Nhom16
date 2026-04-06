import { useEffect, useMemo, useRef, useState, type ChangeEvent } from "react";
import { useTranslation } from "next-i18next/pages";

type OutputFormat = "image/png" | "image/jpeg" | "image/webp";

const OUTPUT_FORMAT_OPTIONS: Array<{
  value: OutputFormat;
  extension: string;
}> = [
  { value: "image/png", extension: "png" },
  { value: "image/jpeg", extension: "jpg" },
  { value: "image/webp", extension: "webp" },
];

const getFileBaseName = (fileName: string) => {
  const dotIndex = fileName.lastIndexOf(".");

  if (dotIndex <= 0) {
    return fileName;
  }

  return fileName.slice(0, dotIndex);
};

export function ImageConvertStudio() {
  const { i18n } = useTranslation("common");
  const isVietnamese = i18n.language.startsWith("vi");
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [sourcePreviewUrl, setSourcePreviewUrl] = useState<string | null>(null);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [outputFormat, setOutputFormat] = useState<OutputFormat>("image/png");
  const [isConverting, setIsConverting] = useState(false);
  const [noticeMessage, setNoticeMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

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

  const labels = useMemo(
    () =>
      isVietnamese
        ? {
            heroBadge: "Tool Image",
            heroTitle: "Doi duoi file anh ngay tren trinh duyet.",
            heroDescription:
              "Tai anh len, chon dinh dang moi, roi xuat file PNG, JPG, hoac WEBP ma khong can dung API.",
            heroTags: ["PNG", "JPG", "WEBP", "Client-side"],
            uploadBadge: "Input",
            uploadTitle: "Anh goc",
            uploadAction: "Chon anh",
            uploadHint:
              "Ho tro PNG, JPG, JPEG, va WEBP. Tool se doc anh, doi dinh dang, roi tao file moi de tai xuong.",
            formatLabel: "Dinh dang dau ra",
            formatHint:
              "Neu chon JPG, cac vung trong suot se duoc nen trang khi xuat file.",
            convertLabel: "Doi dinh dang",
            convertingLabel: "Dang xu ly...",
            clearLabel: "Xoa het",
            successLabel:
              "Da tao file moi. Ban co the xem truoc hoac tai xuong.",
            outputBadge: "Output",
            outputTitle: "File da doi duoi",
            outputHint:
              "Chua co file output. Tai anh len va bam doi dinh dang.",
            originalLabel: "Anh goc",
            resultLabel: "Anh da chuyen doi",
            downloadLabel: "Tai file",
            emptyPreviewLabel: "Chua co anh de xem truoc.",
            invalidFileLabel: "Hay chon mot file anh hop le.",
            convertErrorLabel:
              "Khong the doi dinh dang file nay. Thu file khac hoac dinh dang khac.",
            pngLabel: "PNG",
            jpgLabel: "JPG",
            webpLabel: "WEBP",
          }
        : {
            heroBadge: "Tool Image",
            heroTitle: "Convert image file formats directly in the browser.",
            heroDescription:
              "Upload an image, choose a new format, and export PNG, JPG, or WEBP without calling any API.",
            heroTags: ["PNG", "JPG", "WEBP", "Client-side"],
            uploadBadge: "Input",
            uploadTitle: "Original image",
            uploadAction: "Choose image",
            uploadHint:
              "Supports PNG, JPG, JPEG, and WEBP. The tool reads the image, converts it, and prepares a new file for download.",
            formatLabel: "Output format",
            formatHint:
              "If you choose JPG, transparent areas will be flattened onto a white background.",
            convertLabel: "Convert format",
            convertingLabel: "Converting...",
            clearLabel: "Clear all",
            successLabel:
              "The converted file is ready. You can preview it or download it now.",
            outputBadge: "Output",
            outputTitle: "Converted file",
            outputHint:
              "No output file yet. Upload an image and run the conversion.",
            originalLabel: "Original image",
            resultLabel: "Converted image",
            downloadLabel: "Download file",
            emptyPreviewLabel: "No image available for preview.",
            invalidFileLabel: "Please choose a valid image file.",
            convertErrorLabel:
              "This image could not be converted. Try another file or another format.",
            pngLabel: "PNG",
            jpgLabel: "JPG",
            webpLabel: "WEBP",
          },
    [isVietnamese],
  );

  const resultFileName = useMemo(() => {
    if (!sourceFile) {
      return "converted-image";
    }

    const extension =
      OUTPUT_FORMAT_OPTIONS.find((option) => option.value === outputFormat)
        ?.extension ?? "png";

    return `${getFileBaseName(sourceFile.name)}.${extension}`;
  }, [outputFormat, sourceFile]);

  const clearResultUrl = () => {
    if (resultUrl) {
      URL.revokeObjectURL(resultUrl);
      setResultUrl(null);
    }
  };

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
      setErrorMessage(labels.invalidFileLabel);
      setNoticeMessage("");
      return;
    }

    clearResultUrl();
    setSourceFile(nextFile);
    setErrorMessage("");
    setNoticeMessage("");
  };

  const handleClear = () => {
    clearResultUrl();
    setSourceFile(null);
    setErrorMessage("");
    setNoticeMessage("");
  };

  const handleConvert = async () => {
    if (!sourceFile) {
      setErrorMessage(labels.invalidFileLabel);
      setNoticeMessage("");
      return;
    }

    setIsConverting(true);
    setErrorMessage("");
    setNoticeMessage("");

    try {
      const imageUrl = URL.createObjectURL(sourceFile);

      try {
        const image = await new Promise<HTMLImageElement>((resolve, reject) => {
          const img = new Image();
          img.onload = () => resolve(img);
          img.onerror = () => reject(new Error("Image load failed"));
          img.src = imageUrl;
        });

        const canvas = document.createElement("canvas");
        canvas.width = image.naturalWidth;
        canvas.height = image.naturalHeight;
        const context = canvas.getContext("2d");

        if (!context) {
          throw new Error("Canvas unavailable");
        }

        if (outputFormat === "image/jpeg") {
          context.fillStyle = "#ffffff";
          context.fillRect(0, 0, canvas.width, canvas.height);
        } else {
          context.clearRect(0, 0, canvas.width, canvas.height);
        }

        context.drawImage(image, 0, 0);

        const blob = await new Promise<Blob>((resolve, reject) => {
          canvas.toBlob(
            (nextBlob) => {
              if (nextBlob) {
                resolve(nextBlob);
                return;
              }

              reject(new Error("Blob generation failed"));
            },
            outputFormat,
            outputFormat === "image/jpeg" || outputFormat === "image/webp"
              ? 0.92
              : undefined,
          );
        });

        clearResultUrl();
        const nextResultUrl = URL.createObjectURL(blob);
        setResultUrl(nextResultUrl);
        setNoticeMessage(labels.successLabel);
      } finally {
        URL.revokeObjectURL(imageUrl);
      }
    } catch {
      setErrorMessage(labels.convertErrorLabel);
    } finally {
      setIsConverting(false);
    }
  };

  return (
    <div className="relative overflow-hidden">
      <div className="absolute inset-x-0 top-0 -z-10 h-[28rem] bg-[radial-gradient(circle_at_top_left,_rgba(249,115,22,0.22),_transparent_40%),radial-gradient(circle_at_top_right,_rgba(14,165,233,0.18),_transparent_34%)]" />

      <section className="mx-auto w-full max-w-[88rem] px-3 pb-12 pt-6 sm:px-5 sm:pb-20 sm:pt-14">
        <div className="rounded-[2rem] border border-orange-100 bg-white/90 p-5 shadow-[0_24px_80px_rgba(249,115,22,0.12)] backdrop-blur sm:p-8">
          <p className="text-xs font-semibold uppercase text-orange-600 sm:text-sm">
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
                className="rounded-full border border-orange-100 bg-orange-50 px-3 py-2 text-xs font-medium text-orange-700 sm:px-4 sm:text-sm"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-[0.92fr_1.08fr]">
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
              <label className="text-xs font-semibold uppercase text-sky-500">
                {labels.formatLabel}
              </label>
              <select
                value={outputFormat}
                onChange={(event) =>
                  setOutputFormat(event.target.value as OutputFormat)
                }
                className="mt-3 w-full rounded-2xl border border-sky-100 bg-sky-50 px-4 py-3 text-sm font-medium text-zinc-900 outline-none transition focus:border-sky-300"
              >
                <option value="image/png">{labels.pngLabel}</option>
                <option value="image/jpeg">{labels.jpgLabel}</option>
                <option value="image/webp">{labels.webpLabel}</option>
              </select>
              <p className="mt-2 text-xs leading-6 text-zinc-500">
                {labels.formatHint}
              </p>
            </div>

            <div className="mt-5 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={handleConvert}
                disabled={isConverting}
                className="inline-flex cursor-pointer items-center justify-center rounded-full bg-orange-500 px-5 py-3 text-sm font-semibold text-white transition-all hover:-translate-y-0.5 hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
              >
                {isConverting ? labels.convertingLabel : labels.convertLabel}
              </button>
              <button
                type="button"
                onClick={handleClear}
                className="inline-flex cursor-pointer items-center justify-center rounded-full border border-sky-100 bg-white px-5 py-3 text-sm font-semibold text-zinc-800 transition-colors hover:bg-sky-50 sm:w-auto"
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
                    {labels.emptyPreviewLabel}
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="rounded-[2rem] border border-zinc-200 bg-zinc-950 p-5 text-white shadow-[0_24px_80px_rgba(15,23,42,0.18)] sm:p-7">
            <div className="flex flex-col gap-3 border-b border-white/10 pb-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-[10px] uppercase text-orange-300 sm:text-xs">
                  {labels.outputBadge}
                </p>
                <h2 className="mt-2 text-xl font-semibold uppercase sm:text-2xl">
                  {labels.outputTitle}
                </h2>
              </div>
              {resultUrl ? (
                <a
                  href={resultUrl}
                  download={resultFileName}
                  className="inline-flex items-center justify-center rounded-full bg-white px-4 py-2 text-sm font-semibold text-zinc-950 transition-colors hover:bg-orange-100"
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
                  className="h-[28rem] w-full object-contain"
                />
              ) : (
                <div className="flex h-[28rem] items-center justify-center px-6 text-center text-sm leading-7 text-zinc-300">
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
