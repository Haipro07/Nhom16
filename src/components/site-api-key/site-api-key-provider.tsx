"use client";

import { createContext, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";

const API_KEY_STORAGE_KEY = "ai_agent_api_key";

type SiteApiKeyContextValue = {
  apiKey: string;
  apiKeyInput: string;
  hasCustomApiKey: boolean;
  isApiKeyModalOpen: boolean;
  isApiKeyReady: boolean;
  handleApiKeyClear: () => void;
  handleApiKeyModalClose: () => void;
  handleApiKeyModalOpen: () => void;
  handleApiKeySave: () => void;
  setApiKeyInput: (value: string) => void;
};

const SiteApiKeyContext = createContext<SiteApiKeyContextValue | null>(null);

export function SiteApiKeyProvider({ children }: { children: ReactNode }) {
  const [apiKey, setApiKey] = useState("");
  const [apiKeyInput, setApiKeyInput] = useState("");
  const [isApiKeyModalOpen, setIsApiKeyModalOpen] = useState(false);
  const [isApiKeyReady, setIsApiKeyReady] = useState(false);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      const savedKey = window.localStorage.getItem(API_KEY_STORAGE_KEY) ?? "";
      setApiKey(savedKey);
      setApiKeyInput(savedKey);
      setIsApiKeyReady(true);
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, []);

  const handleApiKeyModalOpen = () => {
    setApiKeyInput(apiKey);
    setIsApiKeyModalOpen(true);
  };

  const handleApiKeyModalClose = () => {
    setIsApiKeyModalOpen(false);
  };

  const persistApiKey = (nextKey: string) => {
    setApiKey(nextKey);
    setApiKeyInput(nextKey);
    window.localStorage.setItem(API_KEY_STORAGE_KEY, nextKey);
  };

  const handleApiKeySave = () => {
    persistApiKey(apiKeyInput.trim());
    setIsApiKeyModalOpen(false);
  };

  const handleApiKeyClear = () => {
    persistApiKey("");
    setIsApiKeyModalOpen(false);
  };

  return (
    <SiteApiKeyContext.Provider
      value={{
        apiKey,
        apiKeyInput,
        hasCustomApiKey: apiKey.trim().length > 0,
        isApiKeyModalOpen,
        isApiKeyReady,
        handleApiKeyClear,
        handleApiKeyModalClose,
        handleApiKeyModalOpen,
        handleApiKeySave,
        setApiKeyInput,
      }}
    >
      {children}
    </SiteApiKeyContext.Provider>
  );
}

export function useSiteApiKey() {
  const context = useContext(SiteApiKeyContext);

  if (!context) {
    throw new Error("useSiteApiKey must be used within SiteApiKeyProvider.");
  }

  return context;
}
