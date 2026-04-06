import { useCallback, useEffect, useMemo, useState } from "react";

const MAX_FILE_BYTES = 10 * 1024 * 1024;

export type RemoveBgBackgroundId =
  | "transparent"
  | "white"
  | "cream"
  | "sky"
  | "sunset"
  | "dark"
  | "custom";

export type RemoveBgBackgroundOption = {
  id: RemoveBgBackgroundId;
  label: string;
};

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
  backgroundTitle: string;
  backgroundHint: string;
  backgroundTransparentLabel: string;
  backgroundWhiteLabel: string;
  backgroundCreamLabel: string;
  backgroundSkyLabel: string;
  backgroundSunsetLabel: string;
  backgroundDarkLabel: string;
  backgroundCustomLabel: string;
  backgroundCustomHint: string;
  backgroundColorLabel: string;
  backgroundError: string;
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

function createCompositeBlob(
  sourceUrl: string,
  backgroundId: RemoveBgBackgroundId,
  backgroundColor: string,
  mimeType: RemoveBgOutputFormat,
) {
  return new Promise<Blob>((resolve, reject) => {
    const image = new Image();
    image.decoding = "async";
    image.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = image.naturalWidth || image.width;
      canvas.height = image.naturalHeight || image.height;

      const context = canvas.getContext("2d");

      if (!context) {
        reject(new Error("Canvas context unavailable."));
        return;
      }

      if (backgroundId !== "transparent") {
        const background = context.createLinearGradient(
          0,
          0,
          canvas.width,
          canvas.height,
        );

        if (backgroundId === "white") {
          context.fillStyle = "#ffffff";
        } else if (backgroundId === "cream") {
          background.addColorStop(0, "#fff7ed");
          background.addColorStop(1, "#fde68a");
          context.fillStyle = background;
        } else if (backgroundId === "sky") {
          background.addColorStop(0, "#e0f2fe");
          background.addColorStop(1, "#bae6fd");
          context.fillStyle = background;
        } else if (backgroundId === "sunset") {
          background.addColorStop(0, "#fed7aa");
          background.addColorStop(0.5, "#fbcfe8");
          background.addColorStop(1, "#c4b5fd");
          context.fillStyle = background;
        } else if (backgroundId === "custom") {
          context.fillStyle = backgroundColor;
        } else {
          background.addColorStop(0, "#0f172a");
          background.addColorStop(1, "#334155");
          context.fillStyle = background;
        }

        context.fillRect(0, 0, canvas.width, canvas.height);
      }

      context.drawImage(image, 0, 0, canvas.width, canvas.height);

      canvas.toBlob(
        (blob) => {
          if (!blob) {
            reject(new Error("Failed to generate the composite image."));
            return;
          }

          resolve(blob);
        },
        mimeType,
      );
    };
    image.onerror = () => reject(new Error("Failed to load the result image."));
    image.src = sourceUrl;
  });
}

function getRemoveBgBackgroundOptions(
  labels: RemoveBgLabels,
): RemoveBgBackgroundOption[] {
  return [
    { id: "transparent", label: labels.backgroundTransparentLabel },
    { id: "white", label: labels.backgroundWhiteLabel },
    { id: "cream", label: labels.backgroundCreamLabel },
    { id: "sky", label: labels.backgroundSkyLabel },
    { id: "sunset", label: labels.backgroundSunsetLabel },
    { id: "dark", label: labels.backgroundDarkLabel },
    { id: "custom", label: labels.backgroundCustomLabel },
  ];
}

function revokeObjectUrlIfNeeded(url: string, protectedUrl?: string) {
  if (url && url !== protectedUrl) {
    URL.revokeObjectURL(url);
  }
}

export function getRemoveBgLabels(locale: string): RemoveBgLabels {
  const isVietnamese = locale.startsWith("vi");

  if (isVietnamese) {
    return {
      seoTitle: "Xóa nền ảnh miễn phí",
      seoDescription:
        "Công cụ xóa nền ảnh online miễn phí, tách background nhanh và tải xuống PNG hoặc WEBP nền trong suốt.",
      seoKeywords: [
        "xóa nền",
        "xóa background",
        "tách nền ảnh",
        "xóa phông nền",
        "remove background online",
        "remove bg",
        "PNG trong suốt",
        "WEBP trong suốt",
        "background remover",
        "free background remover",
        "free remove background",
        "chỉnh sửa ảnh AI",
      ],
      heroBadge: "RemoveBG",
      heroTitle: "Xóa nền ảnh nhanh",
      heroDescription:
        "Tải lên ảnh, xóa nền và tải xuống PNG trong suốt chỉ trong vài giây.",
      heroTags: [
        "PNG trong suốt",
        "rembg service",
        "Nhanh",
        "Giới hạn 5/IP",
      ],
      uploadBadge: "Dữ liệu",
      uploadTitle: "Tải ảnh lên",
      uploadHint: "JPG, PNG, hoặc WEBP. Tối đa 10MB.",
      uploadAction: "Chọn ảnh",
      uploadHelper:
        "Kết quả sẽ là PNG nền trong suốt, sẵn sàng tải xuống.",
      originalLabel: "Ảnh gốc",
      outputBadge: "Kết quả",
      outputTitle: "Ảnh đã xóa nền",
      outputHint: "Kết quả sẽ hiển thị tại đây sau khi xử lý.",
      quotaTitle: "Giới hạn",
      processLabel: "Xóa nền",
      processingLabel: "Đang xóa...",
      clearLabel: "Xóa dữ liệu",
      downloadLabel: "Tải file",
      outputFormatLabel: "Định dạng xuất",
      outputFormatHint: "Chọn PNG hoặc WEBP để giữ nền trong suốt.",
      outputFormatPngLabel: "PNG",
      outputFormatWebpLabel: "WEBP",
      engineLabel: "Công cụ",
      engineValue: "Python rembg microservice",
      engineHint:
        "Next.js gọi sang service Python local để xử lý bằng rembg, không cần API key.",
      remainingLabel: "Còn lại hôm nay",
      backgroundTitle: "Phông nền",
      backgroundHint:
        "Chọn một phông để ghép ngay vào ảnh đã xóa nền.",
      backgroundTransparentLabel: "Trong suốt",
      backgroundWhiteLabel: "Trắng",
      backgroundCreamLabel: "Kem",
      backgroundSkyLabel: "Bầu trời",
      backgroundSunsetLabel: "Hoàng hôn",
      backgroundDarkLabel: "Đậm",
      backgroundCustomLabel: "Tự chọn",
      backgroundCustomHint: "Chọn một màu tự do để ghép vào ảnh.",
      backgroundColorLabel: "Màu nền",
      backgroundError: "Không thể ghép phông nền. Vui lòng thử lại.",
      emptyError: "Hãy tải ảnh lên trước khi xóa nền.",
      invalidFileError: "Vui lòng chọn một file ảnh hợp lệ.",
      failedError: "Hiện chưa thể xóa nền. Vui lòng thử lại.",
      successNotice: "Đã xóa nền thành công.",
      limitReachedError:
        "Bạn đã dùng hết 5 lượt xóa nền hôm nay. Vui lòng thử lại vào ngày mai.",
      limitNotice: "Mỗi IP công khai có 5 lượt xóa mỗi ngày.",
      limitRemainingNotice:
        "Lượt xóa của bạn hôm nay còn {{count}}/5.",
      supportedFormats: "Định dạng hỗ trợ: PNG, JPG, WebP.",
      dropZoneHelper: "Sẽ tự tạo PNG trong suốt.",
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
    backgroundTitle: "Background",
    backgroundHint: "Pick a background to merge directly into the cutout.",
    backgroundTransparentLabel: "Transparent",
    backgroundWhiteLabel: "White",
    backgroundCreamLabel: "Cream",
    backgroundSkyLabel: "Sky",
    backgroundSunsetLabel: "Sunset",
    backgroundDarkLabel: "Dark",
    backgroundCustomLabel: "Custom",
    backgroundCustomHint: "Pick any color to merge into the image.",
    backgroundColorLabel: "Background color",
    backgroundError: "Could not apply the selected background. Please try again.",
    emptyError: "Please upload an image first.",
    invalidFileError: "Unsupported image type.",
    failedError: "Could not remove the background. Please try again.",
    successNotice: "Background removed successfully.",
    limitReachedError:
      "You have used all 5 removals today. Please try again tomorrow.",
    limitNotice: "Each public IP gets 5 removals per day.",
    limitRemainingNotice: "Your removals left today: {{count}}/5.",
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
  cutoutUrl: string;
  resultUrl: string;
  displayResultUrl: string;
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
    cutoutUrl: "",
    resultUrl: "",
    displayResultUrl: "",
    resultMimeType: "image/png",
  });
  const [errorMessage, setErrorMessage] = useState("");
  const [noticeMessage, setNoticeMessage] = useState("");
  const [usage, setUsage] = useState<RemoveBgUsage | null>(null);
  const [isUsageReady, setIsUsageReady] = useState(false);
  const [selectedBackground, setSelectedBackground] =
    useState<RemoveBgBackgroundId>("transparent");
  const [selectedBackgroundColor, setSelectedBackgroundColor] =
    useState("#ffffff");
  const [isApplyingBackground, setIsApplyingBackground] = useState(false);
  const [progressValue, setProgressValue] = useState(0);
  const backgroundOptions = useMemo(
    () => getRemoveBgBackgroundOptions(labels),
    [labels],
  );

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
    if (!state.cutoutUrl) {
      setState((current) => {
        return {
          ...current,
          resultUrl: "",
          displayResultUrl: "",
        };
      });
      setIsApplyingBackground(false);
      return;
    }

    let cancelled = false;

    const applyBackground = async () => {
      if (selectedBackground === "transparent") {
        setState((current) => {
          return {
            ...current,
            resultUrl: current.cutoutUrl,
            displayResultUrl: current.cutoutUrl,
          };
        });
        setIsApplyingBackground(false);
        return;
      }

      setIsApplyingBackground(true);

      try {
        const blob = await createCompositeBlob(
          state.cutoutUrl,
          selectedBackground,
          selectedBackgroundColor,
          state.resultMimeType,
        );
        const nextResultUrl = URL.createObjectURL(blob);

        if (cancelled) {
          URL.revokeObjectURL(nextResultUrl);
          return;
        }

        const preloadImage = new Image();
        preloadImage.onload = () => {
          if (cancelled) {
            URL.revokeObjectURL(nextResultUrl);
            return;
          }

          setState((current) => {
            revokeObjectUrlIfNeeded(current.displayResultUrl, current.cutoutUrl);

            return {
              ...current,
              resultUrl: nextResultUrl,
              displayResultUrl: nextResultUrl,
            };
          });
        };
        preloadImage.onerror = () => {
          URL.revokeObjectURL(nextResultUrl);
          if (!cancelled) {
            setErrorMessage(labels.backgroundError);
          }
        };
        preloadImage.src = nextResultUrl;
      } catch (error) {
        console.error(error);
        if (!cancelled) {
          setErrorMessage(labels.backgroundError);
        }
      } finally {
        if (!cancelled) {
          setIsApplyingBackground(false);
        }
      }
    };

    void applyBackground();

    return () => {
      cancelled = true;
    };
  }, [
    labels.backgroundError,
    selectedBackground,
    selectedBackgroundColor,
    state.cutoutUrl,
    state.resultMimeType,
  ]);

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

      setState((current) => {
        revokeObjectUrlIfNeeded(current.cutoutUrl);
        revokeObjectUrlIfNeeded(current.displayResultUrl, current.cutoutUrl);

        return {
          ...current,
          status: "idle",
          imagePreviewUrl: dataUrl,
          imageBase64: base64,
          imageMimeType: file.type,
          imageName: file.name,
          cutoutUrl: "",
          resultUrl: "",
          displayResultUrl: "",
          resultMimeType: current.outputFormat,
        };
      });
      setErrorMessage("");
      setNoticeMessage("");
      setIsApplyingBackground(false);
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
    setIsApplyingBackground(false);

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
      const cutoutUrl = URL.createObjectURL(blob);
      const resultMimeType =
        contentType.includes("image/webp") ? "image/webp" : "image/png";

      setProgressValue(100);
      setState((current) => {
        revokeObjectUrlIfNeeded(current.cutoutUrl);
        revokeObjectUrlIfNeeded(current.displayResultUrl, current.cutoutUrl);

        return {
          ...current,
          status: "ready",
          cutoutUrl,
          resultUrl: cutoutUrl,
          displayResultUrl: cutoutUrl,
          resultMimeType,
        };
      });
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
    setState((current) => {
      revokeObjectUrlIfNeeded(current.cutoutUrl);
      revokeObjectUrlIfNeeded(current.displayResultUrl, current.cutoutUrl);

      return {
        status: "idle",
        imagePreviewUrl: "",
        imageBase64: "",
        imageMimeType: "",
        imageName: "",
        outputFormat: "image/png",
        cutoutUrl: "",
        resultUrl: "",
        displayResultUrl: "",
        resultMimeType: "image/png",
      };
      });
    setErrorMessage("");
    setNoticeMessage("");
    setSelectedBackground("transparent");
    setSelectedBackgroundColor("#ffffff");
    setIsApplyingBackground(false);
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
    });
    setNoticeMessage("");
  };

  const handleBackgroundChange = (value: RemoveBgBackgroundId) => {
    setSelectedBackground(value);
    setErrorMessage("");
  };

  const handleBackgroundColorChange = (value: string) => {
    setSelectedBackground("custom");
    setSelectedBackgroundColor(value);
    setErrorMessage("");
  };

  return {
    labels,
    status: state.status,
    imagePreviewUrl: state.imagePreviewUrl,
    imageName: state.imageName,
    outputFormat: state.outputFormat,
    resultUrl: state.resultUrl,
    displayResultUrl: state.displayResultUrl,
    selectedBackground,
    selectedBackgroundColor,
    backgroundOptions,
    isProcessing,
    isApplyingBackground,
    progressValue,
    isSystemLimitReached,
    quotaStatus,
    quotaRemaining,
    errorMessage,
    noticeMessage,
    handleFileChange,
    handleOutputFormatChange,
    handleBackgroundChange,
    handleBackgroundColorChange,
    handleRemoveBg,
    handleClear,
    handleDownload,
  };
}
