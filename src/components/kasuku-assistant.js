"use client";

import { useEffect, useId, useRef, useState } from "react";

import { useKasukuAssistant } from "../hooks/use-kasuku-assistant.js";

export default function KasukuAssistant({ targetLanguage, onUseSuggestion }) {
  const [isOpen, setIsOpen] = useState(false);
  const [request, setRequest] = useState("");
  const titleId = useId();
  const inputRef = useRef(null);
  const { status, suggestion, error, askAssistant, clearAssistant } =
    useKasukuAssistant();

  useEffect(() => {
    if (isOpen) {
      inputRef.current?.focus();
    }
  }, [isOpen]);

  function close() {
    setIsOpen(false);
    setRequest("");
    clearAssistant();
  }

  async function submit(event) {
    event.preventDefault();
    await askAssistant({ message: request, targetLanguage });
  }

  function useSuggestion() {
    if (!suggestion) {
      return;
    }

    onUseSuggestion(suggestion);
    close();
  }

  return (
    <>
      <button
        className="kasuku-assistant-trigger"
        type="button"
        onClick={() => setIsOpen(true)}
      >
        <span className="kasuku-assistant-spark" aria-hidden="true">✦</span>
        Need help phrasing it?
      </button>

      {isOpen ? (
        <div
          className="kasuku-assistant-backdrop"
          role="presentation"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              close();
            }
          }}
        >
          <section
            className="kasuku-assistant-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
          >
            <div className="kasuku-assistant-heading">
              <div>
                <p className="kasuku-assistant-eyebrow">KASUKU AI</p>
                <h3 id={titleId}>Tell Kasuku what you want to say</h3>
                <p>
                  Describe it naturally. Kasuku can help turn your idea into a
                  clear message you can use in the conversation.
                </p>
              </div>
              <button
                className="kasuku-assistant-close"
                type="button"
                onClick={close}
                aria-label="Close Kasuku Assistant"
              >
                ×
              </button>
            </div>

            <form onSubmit={submit}>
              <label htmlFor="kasuku-assistant-request">
                What would you like to communicate?
              </label>
              <textarea
                id="kasuku-assistant-request"
                ref={inputRef}
                rows="4"
                value={request}
                onChange={(event) => setRequest(event.target.value)}
                placeholder="For example: I want to ask the driver to stop near Nyabugogo, but I am not sure how to phrase it clearly."
                maxLength="2000"
                disabled={status === "loading"}
              />
              <button
                className="kasuku-assistant-submit"
                type="submit"
                disabled={!request.trim() || status === "loading"}
              >
                {status === "loading" ? "Kasuku is thinking…" : "Help me phrase it"}
              </button>
            </form>

            {error ? (
              <p className="kasuku-assistant-error" role="alert">{error}</p>
            ) : null}

            {suggestion ? (
              <div className="kasuku-assistant-result">
                <p className="kasuku-assistant-result-label">Suggested message</p>
                <p>{suggestion}</p>
                <button type="button" onClick={useSuggestion}>
                  Use this message
                </button>
              </div>
            ) : null}
          </section>
        </div>
      ) : null}
    </>
  );
}
