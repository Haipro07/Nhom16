import { useMemo, useState } from "react";
import { useTranslation } from "next-i18next/pages";

type PromptPresetId =
  | "marketing"
  | "coding"
  | "learning"
  | "planning"
  | "video"
  | "image"
  | "social"
  | "seo";

type PromptFields = {
  role: string;
  task: string;
  audience: string;
  tone: string;
  format: string;
  context: string;
  constraints: string;
};

type PromptPreset = {
  id: PromptPresetId;
  title: string;
  description: string;
  values: PromptFields;
};

function capitalizeFirstLetter(value: string) {
  const trimmed = value.trim();

  if (!trimmed) {
    return "";
  }

  return `${trimmed[0].toUpperCase()}${trimmed.slice(1)}`;
}

function capitalizePresetFields(fields: PromptFields): PromptFields {
  return {
    role: capitalizeFirstLetter(fields.role),
    task: capitalizeFirstLetter(fields.task),
    audience: capitalizeFirstLetter(fields.audience),
    tone: capitalizeFirstLetter(fields.tone),
    format: capitalizeFirstLetter(fields.format),
    context: capitalizeFirstLetter(fields.context),
    constraints: capitalizeFirstLetter(fields.constraints),
  };
}

function buildPrompt(
  fields: PromptFields,
  languageLabel: string,
  locale: string
) {
  const isVietnamese = locale === "vi";
  const lines = isVietnamese
    ? [
        `Hãy đóng vai ${fields.role || "một trợ lý chuyên gia"}.`,
        fields.task
          ? `Hãy giúp tôi ${fields.task}.`
          : "Hãy giúp tôi tạo ra một kết quả hữu ích và chất lượng cao.",
        fields.context ? `Bối cảnh: ${fields.context}` : "",
        fields.audience ? `Đối tượng: ${fields.audience}` : "",
        fields.tone ? `Giọng điệu: ${fields.tone}` : "",
        fields.format ? `Định dạng đầu ra: ${fields.format}` : "",
        fields.constraints ? `Ràng buộc: ${fields.constraints}` : "",
        `Vui lòng trả lời bằng ${languageLabel.toLowerCase()}.`,
      ]
    : [
        `Act as ${fields.role || "an expert assistant"}.`,
        fields.task
          ? `Help me ${fields.task}.`
          : "Help me create a useful, high-quality response.",
        fields.context ? `Context: ${fields.context}` : "",
        fields.audience ? `Audience: ${fields.audience}` : "",
        fields.tone ? `Tone: ${fields.tone}` : "",
        fields.format ? `Output format: ${fields.format}` : "",
        fields.constraints ? `Constraints: ${fields.constraints}` : "",
        `Please answer in ${languageLabel}.`,
      ];

  return lines.join("\n");
}

export function useAiPrompt() {
  const { t, i18n } = useTranslation("common");
  const [role, setRole] = useState("");
  const [task, setTask] = useState("");
  const [audience, setAudience] = useState("");
  const [tone, setTone] = useState("");
  const [format, setFormat] = useState("");
  const [context, setContext] = useState("");
  const [constraints, setConstraints] = useState("");
  const [generatedPrompt, setGeneratedPrompt] = useState("");
  const [noticeMessage, setNoticeMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [reviewText, setReviewText] = useState("");
  const [reviewError, setReviewError] = useState("");
  const [isReviewing, setIsReviewing] = useState(false);

  const languageLabel =
    i18n.language === "vi"
      ? t("aiPrompt.languageVietnamese")
      : t("aiPrompt.languageEnglish");

  const presets = useMemo<PromptPreset[]>(
    () => [
      {
        id: "marketing",
        title: t("aiPrompt.presetMarketingTitle"),
        description: t("aiPrompt.presetMarketingDescription"),
        values: {
          role: t("aiPrompt.presetMarketingRole"),
          task: t("aiPrompt.presetMarketingTask"),
          audience: t("aiPrompt.presetMarketingAudience"),
          tone: t("aiPrompt.presetMarketingTone"),
          format: t("aiPrompt.presetMarketingFormat"),
          context: t("aiPrompt.presetMarketingContext"),
          constraints: t("aiPrompt.presetMarketingConstraints"),
        },
      },
      {
        id: "coding",
        title: t("aiPrompt.presetCodingTitle"),
        description: t("aiPrompt.presetCodingDescription"),
        values: {
          role: t("aiPrompt.presetCodingRole"),
          task: t("aiPrompt.presetCodingTask"),
          audience: t("aiPrompt.presetCodingAudience"),
          tone: t("aiPrompt.presetCodingTone"),
          format: t("aiPrompt.presetCodingFormat"),
          context: t("aiPrompt.presetCodingContext"),
          constraints: t("aiPrompt.presetCodingConstraints"),
        },
      },
      {
        id: "learning",
        title: t("aiPrompt.presetLearningTitle"),
        description: t("aiPrompt.presetLearningDescription"),
        values: {
          role: t("aiPrompt.presetLearningRole"),
          task: t("aiPrompt.presetLearningTask"),
          audience: t("aiPrompt.presetLearningAudience"),
          tone: t("aiPrompt.presetLearningTone"),
          format: t("aiPrompt.presetLearningFormat"),
          context: t("aiPrompt.presetLearningContext"),
          constraints: t("aiPrompt.presetLearningConstraints"),
        },
      },
      {
        id: "planning",
        title: t("aiPrompt.presetPlanningTitle"),
        description: t("aiPrompt.presetPlanningDescription"),
        values: {
          role: t("aiPrompt.presetPlanningRole"),
          task: t("aiPrompt.presetPlanningTask"),
          audience: t("aiPrompt.presetPlanningAudience"),
          tone: t("aiPrompt.presetPlanningTone"),
          format: t("aiPrompt.presetPlanningFormat"),
          context: t("aiPrompt.presetPlanningContext"),
          constraints: t("aiPrompt.presetPlanningConstraints"),
        },
      },
      {
        id: "video",
        title: t("aiPrompt.presetVideoTitle"),
        description: t("aiPrompt.presetVideoDescription"),
        values: {
          role: t("aiPrompt.presetVideoRole"),
          task: t("aiPrompt.presetVideoTask"),
          audience: t("aiPrompt.presetVideoAudience"),
          tone: t("aiPrompt.presetVideoTone"),
          format: t("aiPrompt.presetVideoFormat"),
          context: t("aiPrompt.presetVideoContext"),
          constraints: t("aiPrompt.presetVideoConstraints"),
        },
      },
      {
        id: "image",
        title: t("aiPrompt.presetImageTitle"),
        description: t("aiPrompt.presetImageDescription"),
        values: {
          role: t("aiPrompt.presetImageRole"),
          task: t("aiPrompt.presetImageTask"),
          audience: t("aiPrompt.presetImageAudience"),
          tone: t("aiPrompt.presetImageTone"),
          format: t("aiPrompt.presetImageFormat"),
          context: t("aiPrompt.presetImageContext"),
          constraints: t("aiPrompt.presetImageConstraints"),
        },
      },
      {
        id: "social",
        title: t("aiPrompt.presetSocialTitle"),
        description: t("aiPrompt.presetSocialDescription"),
        values: {
          role: t("aiPrompt.presetSocialRole"),
          task: t("aiPrompt.presetSocialTask"),
          audience: t("aiPrompt.presetSocialAudience"),
          tone: t("aiPrompt.presetSocialTone"),
          format: t("aiPrompt.presetSocialFormat"),
          context: t("aiPrompt.presetSocialContext"),
          constraints: t("aiPrompt.presetSocialConstraints"),
        },
      },
      {
        id: "seo",
        title: t("aiPrompt.presetSeoTitle"),
        description: t("aiPrompt.presetSeoDescription"),
        values: {
          role: t("aiPrompt.presetSeoRole"),
          task: t("aiPrompt.presetSeoTask"),
          audience: t("aiPrompt.presetSeoAudience"),
          tone: t("aiPrompt.presetSeoTone"),
          format: t("aiPrompt.presetSeoFormat"),
          context: t("aiPrompt.presetSeoContext"),
          constraints: t("aiPrompt.presetSeoConstraints"),
        },
      },
    ],
    [t]
  );

  const promptFields = useMemo(
    () => ({ role, task, audience, tone, format, context, constraints }),
    [audience, constraints, context, format, role, task, tone]
  );

  const handleGenerate = () => {
    const prompt = buildPrompt(promptFields, languageLabel, i18n.language);

    if (!promptFields.task.trim()) {
      setErrorMessage(t("aiPrompt.emptyError"));
      setNoticeMessage("");
      return;
    }

    setGeneratedPrompt(prompt);
    setErrorMessage("");
    setNoticeMessage(t("aiPrompt.generatedNotice"));
    setReviewText("");
    setReviewError("");
  };

  const handleReviewByAi = async () => {
    const prompt = generatedPrompt.trim();

    if (!prompt) {
      setReviewError(t("aiPrompt.reviewEmptyError"));
      setNoticeMessage("");
      return;
    }

    setIsReviewing(true);
    setReviewText("");
    setReviewError("");
    setNoticeMessage("");

    try {
      const response = await fetch("/api/ai-prompt-review", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          prompt,
          locale: i18n.language,
        }),
      });

      if (!response.ok) {
        let message = t("aiPrompt.reviewFailedError");

        try {
          const payload = (await response.json()) as { error?: string };
          message = payload.error ?? message;
        } catch {}

        throw new Error(message);
      }

      const payload = (await response.json()) as { review?: string };

      setReviewText(payload.review ?? "");
      setNoticeMessage(t("aiPrompt.reviewSuccessNotice"));
    } catch (error) {
      const message =
        error instanceof Error ? error.message : t("aiPrompt.reviewFailedError");

      setReviewError(message);
    } finally {
      setIsReviewing(false);
    }
  };

  const handleCopy = async () => {
    const prompt = generatedPrompt.trim();

    if (!prompt) {
      setErrorMessage(t("aiPrompt.copyEmptyError"));
      setNoticeMessage("");
      return;
    }

    try {
      await navigator.clipboard.writeText(prompt);
      setNoticeMessage(t("aiPrompt.copiedNotice"));
      setErrorMessage("");
    } catch {
      setErrorMessage(t("aiPrompt.copyError"));
      setNoticeMessage("");
    }
  };

  const handleClear = () => {
    setRole("");
    setTask("");
    setAudience("");
    setTone("");
    setFormat("");
    setContext("");
    setConstraints("");
    setGeneratedPrompt("");
    setErrorMessage("");
    setNoticeMessage("");
    setReviewText("");
    setReviewError("");
  };

  const handleUsePreset = (preset: PromptPreset) => {
    const capitalizedPreset = capitalizePresetFields(preset.values);

    setRole(capitalizedPreset.role);
    setTask(capitalizedPreset.task);
    setAudience(capitalizedPreset.audience);
    setTone(capitalizedPreset.tone);
    setFormat(capitalizedPreset.format);
    setContext(capitalizedPreset.context);
    setConstraints(capitalizedPreset.constraints);
    setGeneratedPrompt(
      buildPrompt(capitalizedPreset, languageLabel, i18n.language)
    );
    setErrorMessage("");
    setNoticeMessage(t("aiPrompt.presetAppliedNotice"));
    setReviewText("");
    setReviewError("");
  };

  const outputPlaceholder = t("aiPrompt.outputPlaceholder");
  const currentOutput = generatedPrompt || outputPlaceholder;
  const hasGeneratedPrompt = generatedPrompt.trim().length > 0;

  return {
    audience,
    constraints,
    currentOutput,
    errorMessage,
    format,
    generatedPrompt,
    handleClear,
    handleCopy,
    handleGenerate,
    handleUsePreset,
    handleReviewByAi,
    languageLabel,
    hasGeneratedPrompt,
    isReviewing,
    reviewError,
    reviewText,
    noticeMessage,
    presets,
    promptFields,
    role,
    task,
    t,
    tone,
    context,
    setAudience,
    setConstraints,
    setContext,
    setFormat,
    setRole,
    setTask,
    setTone,
    builderBadge: t("aiPrompt.builderBadge"),
    builderDescription: t("aiPrompt.builderDescription"),
    builderTitle: t("aiPrompt.builderTitle"),
    clearLabel: t("aiPrompt.clearLabel"),
    copyLabel: t("aiPrompt.copyLabel"),
    emptyPromptLabel: t("aiPrompt.emptyPromptLabel"),
    formatLabel: t("aiPrompt.formatLabel"),
    formatPlaceholder: t("aiPrompt.formatPlaceholder"),
    generateLabel: t("aiPrompt.generateLabel"),
    inputHint: t("aiPrompt.inputHint"),
    inputTitle: t("aiPrompt.inputTitle"),
    outputBadge: t("aiPrompt.outputBadge"),
    outputDescription: t("aiPrompt.outputDescription"),
    outputTitle: t("aiPrompt.outputTitle"),
    roleLabel: t("aiPrompt.roleLabel"),
    rolePlaceholder: t("aiPrompt.rolePlaceholder"),
    taskLabel: t("aiPrompt.taskLabel"),
    taskPlaceholder: t("aiPrompt.taskPlaceholder"),
    audienceLabel: t("aiPrompt.audienceLabel"),
    audiencePlaceholder: t("aiPrompt.audiencePlaceholder"),
    toneLabel: t("aiPrompt.toneLabel"),
    tonePlaceholder: t("aiPrompt.tonePlaceholder"),
    contextLabel: t("aiPrompt.contextLabel"),
    contextPlaceholder: t("aiPrompt.contextPlaceholder"),
    constraintsLabel: t("aiPrompt.constraintsLabel"),
    constraintsPlaceholder: t("aiPrompt.constraintsPlaceholder"),
    presetBadge: t("aiPrompt.presetBadge"),
    presetDescription: t("aiPrompt.presetDescription"),
    presetTitle: t("aiPrompt.presetTitle"),
    copiedNotice: t("aiPrompt.copiedNotice"),
    generatedNotice: t("aiPrompt.generatedNotice"),
    presetAppliedNotice: t("aiPrompt.presetAppliedNotice"),
    emptyErrorLabel: t("aiPrompt.emptyError"),
    copyError: t("aiPrompt.copyError"),
    copyEmptyError: t("aiPrompt.copyEmptyError"),
    reviewBadge: t("aiPrompt.reviewBadge"),
    reviewButtonLabel: t("aiPrompt.reviewButtonLabel"),
    reviewDescription: t("aiPrompt.reviewDescription"),
    reviewFailedError: t("aiPrompt.reviewFailedError"),
    reviewPlaceholder: t("aiPrompt.reviewPlaceholder"),
    reviewSuccessNotice: t("aiPrompt.reviewSuccessNotice"),
    reviewTitle: t("aiPrompt.reviewTitle"),
    reviewEmptyError: t("aiPrompt.reviewEmptyError"),
    reviewingButtonLabel: t("aiPrompt.reviewingButtonLabel"),
    outputPlaceholder,
    startLabel: t("aiPrompt.startLabel"),
  };
}
