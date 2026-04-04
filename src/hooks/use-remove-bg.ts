import { useCallback, useEffect, useMemo, useState } from "react";

const MAX_FILE_BYTES = 10 * 1024 * 1024;

export type RemoveBgLabels = {
  seoTitle: string;
  seoDescription: string;
  seoKeywords: string[];
  heroBadge: string;
  heroTitle: string;
  heroDescription: string;
  heroTags: string[];
  uploadBadge: string;
  uploadTitle: string;
  uploadHint: string;
  uploadAction: string;
  uploadHelper: string;
  originalLabel: string;
  outputBadge: string;
  outputTitle: string;
  outputHint: string;
  quotaTitle: string;
  processLabel: string;
  processingLabel: string;
  clearLabel: string;
  downloadLabel: string;
  outputFormatLabel: string;
  outputFormatHint: string;
  outputFormatPngLabel: string;
  outputFormatWebpLabel: string;
  engineLabel: string;
  engineValue: string;
  engineHint: string;
  remainingLabel: string;
  emptyError: string;
  invalidFileError: string;
  failedError: string;
  successNotice: string;
  limitReachedError: string;
  limitNotice: string;
  limitRemainingNotice: string;
  supportedFormats: string;
  dropZoneHelper: string;
};

type RemoveBgUsage = {
  limit: number;
  remaining: number;
  used: number;
};

type RemoveBgOutputFormat = "image/png" | "image/webp";

const OUTPUT_EXTENSION_MAP: Record<RemoveBgOutputFormat, string> = {
  "image/png": "png",
  "image/webp": "webp",
};

export function getRemoveBgLabels(locale: string): RemoveBgLabels {
  const isVietnamese = locale.startsWith("vi");

  if (isVietnamese) {
    return {
      seoTitle: "X\u00f3a n\u1ec1n \u1ea3nh mi\u1ec5n ph\u00ed",
      seoDescription:
        "C\u00f4ng c\u1ee5 x\u00f3a n\u1ec1n \u1ea3nh online mi\u1ec5n ph\u00ed, t\u00e1ch background nhanh v\u00e0 t\u1ea3i xu\u1ed1ng PNG ho\u1eb7c WEBP n\u1ec1n trong su\u1ed1t.",
      seoKeywords: [
        "x\u00f3a n\u1ec1n",
        "x\u00f3a background",
        "t\u00e1ch n\u1ec1n \u1ea3nh",
        "x\u00f3a ph\u00f4ng n\u1ec1n",
        "remove background online",
        "remove bg",
        "PNG trong su\u1ed1t",
        "WEBP trong su\u1ed1t",
        "background remover",
        "free background remover",
        "free remove background",
        "ch\u1ec9nh s\u1eeda \u1ea3nh AI",
      ],
      heroBadge: "RemoveBG",
      heroTitle: "X\u00f3a n\u1ec1n \u1ea3nh nhanh",
      heroDescription:
        "T\u1ea3i l\u00ean \u1ea3nh, x\u00f3a n\u1ec1n v\u00e0 t\u1ea3i xu\u1ed1ng PNG trong su\u1ed1t ch\u1ec9 trong v\u00e0i gi\u00e2y.",
      heroTags: [
        "PNG trong su\u1ed1t",
        "rembg service",
        "Nhanh",
        "Gi\u1edbi h\u1ea1n 5/IP",
      ],
      uploadBadge: "D\u1eef li\u1ec7u",
      uploadTitle: "T\u1ea3i \u1ea3nh l\u00ean",
      uploadHint: "JPG, PNG, ho\u1eb7c WEBP. T\u1ed1i \u0111a 10MB.",
      uploadAction: "Ch\u1ecdn \u1ea3nh",
      uploadHelper:
        "K\u1ebft qu\u1ea3 s\u1ebd l\u00e0 PNG n\u1ec1n trong su\u1ed1t, s\u1eb5n s\u00e0ng t\u1ea3i xu\u1ed1ng.",
      originalLabel: "\u1ea2nh g\u1ed1c",
      outputBadge: "K\u1ebft qu\u1ea3",
      outputTitle: "\u1ea2nh \u0111\u00e3 x\u00f3a n\u1ec1n",
      outputHint: "K\u1ebft qu\u1ea3 s\u1ebd hi\u1ec3n th\u1ecb t\u1ea1i \u0111\u00e2y sau khi x\u1eed l\u00fd.",
      quotaTitle: "Gi\u1edbi h\u1ea1n",
      processLabel: "X\u00f3a n\u1ec1n",
      processingLabel: "\u0110ang x\u00f3a...",
      clearLabel: "X\u00f3a d\u1eef li\u1ec7u",
      downloadLabel: "T\u1ea3i file",
      outputFormatLabel: "\u0110\u1ecbnh d\u1ea1ng xu\u1ea5t",
      outputFormatHint: "Ch\u1ecdn PNG ho\u1eb7c WEBP \u0111\u1ec3 gi\u1eef n\u1ec1n trong su\u1ed1t.",
      outputFormatPngLabel: "PNG",
      outputFormatWebpLabel: "WEBP",
      engineLabel: "C\u00f4ng c\u1ee5",
      engineValue: "Python rembg microservice",
      engineHint:
        "Next.js g\u1ecdi sang service Python local \u0111\u1ec3 x\u1eed l\u00fd b\u1eb1ng rembg, kh\u00f4ng c\u1ea7n API key.",
      remainingLabel: "C\u00f2n l\u1ea1i h\u00f4m nay",
      emptyError: "H\u00e3y t\u1ea3i \u1ea3nh l\u00ean tr\u01b0\u1edbc khi x\u00f3a n\u1ec1n.",
      invalidFileError: "Vui l\u00f2ng ch\u1ecdn m\u1ed9t file \u1ea3nh h\u1ee3p l\u1ec7.",
      failedError: "Hi\u1ec7n ch\u01b0a th\u1ec3 x\u00f3a n\u1ec1n. Vui l\u00f2ng th\u1eed l\u1ea1i.",
      successNotice: "\u0110\u00e3 x\u00f3a n\u1ec1n th\u00e0nh c\u00f4ng.",
      limitReachedError:
        "Public IP n\u00e0y \u0111\u00e3 d\u00f9ng h\u1ebft 5 l\u01b0\u1ee3t x\u00f3a n\u1ec1n h\u00f4m nay. Vui l\u00f2ng th\u1eed l\u1ea1i v\u00e0o ng\u00e0y mai.",
      limitNotice:
        "M\u1ed7i public IP \u0111\u01b0\u1ee3c 5 l\u1ea7n x\u00f3a n\u1ec1n m\u1ed7i ng\u00e0y.",
      limitRemainingNotice:
        "Public IP n\u00e0y c\u00f2n {{count}}/5 l\u1ea7n x\u00f3a n\u1ec1n h\u00f4m nay.",
      supportedFormats: "\u0110\u1ecbnh d\u1ea1ng h\u1ed7 tr\u1ee3: PNG, JPG, WebP.",
      dropZoneHelper: "S\u1ebd t\u1ef1 t\u1ea1o PNG trong su\u1ed1t.",
    };
  }

  return {
    seoTitle: "Free Remove Background",
    seoDescription:
      "Free remove image backgrounds online, erase photo backdrops fast, and download transparent PNG or WEBP results.",
    seoKeywords: [
      "remove background",
      "remove background online",
      "photo background remover",
      "background remover",
      "free background remover",
      "free remove background",
      "erase background",
      "transparent PNG",
      "transparent WEBP",
      "AI image editing",
      "remove bg",
    ],
    heroBadge: "RemoveBG",
    heroTitle: "Remove background from any image",
    heroDescription:
      "Upload a photo, remove the background, and download a transparent PNG in seconds.",
    heroTags: ["Transparent PNG", "rembg service", "Fast", "5/IP per day"],
    uploadBadge: "Input",
    uploadTitle: "Upload image",
    uploadHint: "JPG, PNG, or WEBP. Max 10MB.",
    uploadAction: "Choose image",
    uploadHelper:
      "Your result will be a transparent PNG, ready to download and reuse.",
    originalLabel: "Original",
    outputBadge: "Output",
    outputTitle: "Background removed",
    outputHint: "The result will appear here after processing.",
    quotaTitle: "Usage",
    processLabel: "Remove background",
    processingLabel: "Removing...",
    clearLabel: "Clear",
    downloadLabel: "Download file",
    outputFormatLabel: "Output format",
    outputFormatHint: "Choose PNG or WEBP to keep transparency.",
    outputFormatPngLabel: "PNG",
    outputFormatWebpLabel: "WEBP",
    engineLabel: "Engine",
    engineValue: "Python rembg microservice",
    engineHint: "Processed by a local Python rembg service without any API key.",
    remainingLabel: "Remaining today",
    emptyError: "Please upload an image first.",
    invalidFileError: "Unsupported image type.",
    failedError: "Could not remove the background. Please try again.",
    successNotice: "Background removed successfully.",
    limitReachedError:
      "This public IP has used all 5 removals today. Please try again tomorrow.",
    limitNotice: "Each public IP is limited to 5 removals per day.",
    limitRemainingNotice: "This public IP has {{count}}/5 removals left today.",
    supportedFormats: "Supported formats: PNG, JPG, WebP.",
    dropZoneHelper: "Transparent PNG will be generated automatically.",
  };
}

type RemoveBgState = {
  status: "idle" | "loading" | "ready" | "error";
  imagePreviewUrl: string;
  imageBase64: string;
  imageMimeType: string;
  imageName: string;
  outputFormat: RemoveBgOutputFormat;
  resultUrl: string;
  resultMimeType: RemoveBgOutputFormat;
};

export function useRemoveBg(labels: RemoveBgLabels) {
  const [state, setState] = useState<RemoveBgState>({
    status: "idle",
    imagePreviewUrl: "",
    imageBase64: "",
    imageMimeType: "",
    imageName: "",
    outputFormat: "image/png",
    resultUrl: "",
    resultMimeType: "image/png",
  });
  const [errorMessage, setErrorMessage] = useState("");
  const [noticeMessage, setNoticeMessage] = useState("");
  const [usage, setUsage] = useState<RemoveBgUsage | null>(null);
  const [isUsageReady, setIsUsageReady] = useState(false);
  const [progressValue, setProgressValue] = useState(0);

  const isProcessing = state.status === "loading";

  useEffect(() => {
    if (!isProcessing) {
      setProgressValue(0);
      return;
    }

    setProgressValue(8);

    const interval = window.setInterval(() => {
      setProgressValue((current) => {
        if (current >= 92) {
          return current;
        }

        const nextStep = current < 36 ? 9 : current < 68 ? 6 : 3;
        return Math.min(92, current + nextStep);
      });
    }, 280);

    return () => {
      window.clearInterval(interval);
    };
  }, [isProcessing]);

  const systemRemaining = useMemo(
    () => (usage ? Math.max(0, usage.remaining) : 0),
    [usage]
  );
  const isSystemLimitReached = isUsageReady && systemRemaining === 0;

  const quotaStatus = labels.limitNotice;
  const quotaRemaining = isSystemLimitReached
    ? labels.limitReachedError
    : labels.limitRemainingNotice.replace("{{count}}", String(systemRemaining));

  const loadUsage = useCallback(async () => {
    try {
      const response = await fetch("/api/remove-bg");

      if (!response.ok) {
        throw new Error("Failed to load usage.");
      }

      const payload = (await response.json()) as RemoveBgUsage;
      setUsage(payload);
      setIsUsageReady(true);
    } catch (error) {
      console.error(error);
      setUsage({ limit: 5, remaining: 0, used: 0 });
      setIsUsageReady(true);
    }
  }, []);

  useEffect(() => {
    void loadUsage();
  }, [loadUsage]);

  useEffect(() => {
    if (!state.resultUrl) {
      return;
    }

    return () => {
      URL.revokeObjectURL(state.resultUrl);
    };
  }, [state.resultUrl]);

  const setImageState = (partial: Partial<RemoveBgState>) => {
    setState((current) => ({
      ...current,
      ...partial,
    }));
  };

  const handleFileChange = (file?: File | null) => {
    if (!file) {
      return;
    }

    if (!file.type.startsWith("image/")) {
      setErrorMessage(labels.invalidFileError);
      return;
    }

    if (file.size > MAX_FILE_BYTES) {
      setErrorMessage(labels.invalidFileError);
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === "string" ? reader.result : "";
      const base64 = dataUrl.split(",")[1] ?? "";

      setImageState({
        status: "idle",
        imagePreviewUrl: dataUrl,
        imageBase64: base64,
        imageMimeType: file.type,
        imageName: file.name,
        resultMimeType: state.outputFormat,
        resultUrl: "",
      });
      setErrorMessage("");
      setNoticeMessage("");
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveBg = async () => {
    if (!state.imageBase64) {
      setErrorMessage(labels.emptyError);
      return;
    }

    if (isSystemLimitReached) {
      setErrorMessage(labels.limitReachedError);
      return;
    }

    setImageState({ status: "loading" });
    setErrorMessage("");
    setNoticeMessage("");

    try {
      const response = await fetch("/api/remove-bg", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          imageBase64: state.imageBase64,
          mimeType: state.imageMimeType,
          outputFormat: state.outputFormat,
        }),
      });

      if (!response.ok) {
        let message = labels.failedError;

        if (response.status === 429) {
          message = labels.limitReachedError;
        } else {
          try {
            const payload = (await response.json()) as { error?: string };
            message = payload.error ?? message;
          } catch {}
        }

        throw new Error(message);
      }

      const contentType = response.headers.get("Content-Type") ?? "";

      if (contentType.includes("application/json")) {
        const payload = (await response.json()) as { error?: string };
        throw new Error(payload.error ?? labels.failedError);
      }

      const blob = await response.blob();
      const resultUrl = URL.createObjectURL(blob);
      const resultMimeType =
        contentType.includes("image/webp") ? "image/webp" : "image/png";

      setProgressValue(100);
      setImageState({ status: "ready", resultUrl, resultMimeType });
      setNoticeMessage(labels.successNotice);

      await loadUsage();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : labels.failedError;
      setImageState({ status: "error" });
      setErrorMessage(message);
    }
  };

  const handleClear = () => {
    setImageState({
      status: "idle",
      imagePreviewUrl: "",
        imageBase64: "",
        imageMimeType: "",
        imageName: "",
        outputFormat: "image/png",
        resultUrl: "",
        resultMimeType: "image/png",
      });
    setErrorMessage("");
    setNoticeMessage("");
  };

  const handleDownload = () => {
    if (!state.resultUrl) {
      return;
    }

    const link = document.createElement("a");
    link.href = state.resultUrl;
    const extension = OUTPUT_EXTENSION_MAP[state.resultMimeType];
    link.download = state.imageName
      ? state.imageName.replace(/\.[^.]+$/, "") + `-removebg.${extension}`
      : `remove-bg.${extension}`;
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const handleOutputFormatChange = (value: RemoveBgOutputFormat) => {
    setImageState({
      outputFormat: value,
      resultMimeType: value,
      resultUrl: "",
      status: state.imageBase64 ? "idle" : state.status,
    });
    setNoticeMessage("");
  };

  return {
    labels,
    status: state.status,
    imagePreviewUrl: state.imagePreviewUrl,
    imageName: state.imageName,
    outputFormat: state.outputFormat,
    resultUrl: state.resultUrl,
    isProcessing,
    progressValue,
    isSystemLimitReached,
    quotaStatus,
    quotaRemaining,
    errorMessage,
    noticeMessage,
    handleFileChange,
    handleOutputFormatChange,
    handleRemoveBg,
    handleClear,
    handleDownload,
  };
}
