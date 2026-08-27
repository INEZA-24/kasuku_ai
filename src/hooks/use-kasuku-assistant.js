"use client";

import { useCallback, useState } from "react";

const INITIAL_STATE = Object.freeze({
  status: "idle",
  suggestion: "",
  error: "",
});

export function useKasukuAssistant() {
  const [state, setState] = useState(INITIAL_STATE);

  const askAssistant = useCallback(async ({ message, targetLanguage }) => {
    const trimmedMessage = message.trim();

    if (!trimmedMessage) {
      setState({
        status: "error",
        suggestion: "",
        error: "Tell Kasuku what you want to say first.",
      });
      return null;
    }

    setState({ status: "loading", suggestion: "", error: "" });

    try {
      const response = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: trimmedMessage,
          targetLanguage,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.error || "Kasuku Assistant could not help right now.");
      }

      if (typeof data.suggestion !== "string" || !data.suggestion.trim()) {
        throw new Error("Kasuku Assistant returned an invalid suggestion.");
      }

      const suggestion = data.suggestion.trim();
      setState({ status: "success", suggestion, error: "" });
      return suggestion;
    } catch (error) {
      setState({
        status: "error",
        suggestion: "",
        error: error?.message || "Kasuku Assistant could not help right now.",
      });
      return null;
    }
  }, []);

  const clearAssistant = useCallback(() => setState(INITIAL_STATE), []);

  return {
    ...state,
    askAssistant,
    clearAssistant,
  };
}
