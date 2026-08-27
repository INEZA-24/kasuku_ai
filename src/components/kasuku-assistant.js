"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useKasukuAssistant } from "../hooks/use-kasuku-assistant.js";

export default function KasukuAssistant({ targetLanguage, onUseSuggestion }) {
  const [isOpen, setIsOpen] = useState(false);
  const [request, setRequest] = useState("");
  const titleId = useId();
  const inputRef = useRef(null);
  const { status, suggestion, error, askAssistant, clearAssistant } = useKasukuAssistant();

  useEffect(() => { if (isOpen) inputRef.current?.focus(); }, [isOpen]);
  function close() { setIsOpen(false); setRequest(""); clearAssistant(); }
  async function submit(event) { event.preventDefault(); await askAssistant({ message: request, targetLanguage }); }
  function useSuggestion() { if (!suggestion) return; onUseSuggestion(suggestion); close(); }

  return <>
    <button className="kasuku-assistant-trigger" type="button" onClick={() => setIsOpen(true)}><span aria-hidden="true">✦</span> Need help phrasing it?</button>
    {isOpen ? <div className="kasuku-assistant-backdrop" onClick={(event) => event.target === event.currentTarget && close()}>
      <section className="kasuku-assistant-dialog" role="dialog" aria-modal="true" aria-labelledby={titleId}>
        <div className="kasuku-assistant-heading"><div><p>KASUKU AI</p><h3 id={titleId}>Tell Kasuku what you want to say</h3><span>Describe it naturally. Kasuku can help turn your idea into a clear message you can use in the conversation.</span></div><button className="kasuku-assistant-close" type="button" onClick={close} aria-label="Close Kasuku Assistant">×</button></div>
        <form onSubmit={submit}><label htmlFor="kasuku-assistant-request">What would you like to communicate?</label><textarea id="kasuku-assistant-request" ref={inputRef} rows="4" value={request} onChange={(event) => setRequest(event.target.value)} placeholder="For example: I want to ask the driver to stop near Nyabugogo, but I am not sure how to phrase it clearly." maxLength="2000" disabled={status === "loading"} /><button className="kasuku-assistant-submit" type="submit" disabled={!request.trim() || status === "loading"}>{status === "loading" ? "Kasuku is thinking…" : "Help me phrase it"}</button></form>
        {error ? <p className="kasuku-assistant-error" role="alert">{error}</p> : null}
        {suggestion ? <div className="kasuku-assistant-result"><p>Suggested message</p><span>{suggestion}</span><button type="button" onClick={useSuggestion}>Use this message</button></div> : null}
      </section>
    </div> : null}
    <style jsx global>{`
      .kasuku-assistant-row{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:10px}.kasuku-assistant-row>p{margin:0;color:var(--muted);font-size:.7rem}.kasuku-assistant-trigger{display:inline-flex;align-items:center;gap:7px;padding:8px 11px;border:1px solid #9fc3ae;border-radius:999px;background:var(--accent-soft);color:var(--accent-dark);font-size:.72rem;font-weight:800}.kasuku-assistant-trigger span{color:#c47b25}.kasuku-assistant-backdrop{position:fixed;z-index:80;inset:0;display:grid;place-items:center;padding:18px;background:rgba(31,40,35,.45)}.kasuku-assistant-dialog{width:min(100%,560px);padding:22px;border:1px solid var(--line);border-radius:16px;background:var(--surface);box-shadow:0 24px 70px rgba(20,31,27,.26)}.kasuku-assistant-heading{display:flex;justify-content:space-between;gap:18px}.kasuku-assistant-heading p{margin:0 0 6px;color:var(--accent);font-size:.66rem;font-weight:900;letter-spacing:.12em}.kasuku-assistant-heading h3{margin:0 0 8px;font-size:1.15rem}.kasuku-assistant-heading span{display:block;color:var(--muted);font-size:.82rem;line-height:1.5}.kasuku-assistant-close{flex:0 0 34px;width:34px;height:34px;border:1px solid var(--line);border-radius:50%;background:transparent;color:var(--muted);font-size:1.3rem}.kasuku-assistant-dialog form{margin-top:18px}.kasuku-assistant-dialog label{display:block;margin-bottom:8px;color:var(--muted);font-size:.72rem;font-weight:800;text-transform:uppercase;letter-spacing:.05em}.kasuku-assistant-dialog textarea{min-height:110px}.kasuku-assistant-submit,.kasuku-assistant-result button{margin-top:10px;padding:10px 14px;border:0;border-radius:8px;background:var(--accent-dark);color:white;font-size:.8rem;font-weight:800}.kasuku-assistant-submit:disabled{cursor:not-allowed;opacity:.55}.kasuku-assistant-error{margin:12px 0 0;color:#9a2f2f;font-size:.8rem}.kasuku-assistant-result{margin-top:16px;padding:15px;border:1px solid #bdd3c6;border-radius:12px;background:var(--accent-soft)}.kasuku-assistant-result p{margin:0 0 7px;color:var(--accent-dark);font-size:.68rem;font-weight:900;text-transform:uppercase;letter-spacing:.08em}.kasuku-assistant-result span{display:block;line-height:1.55}@media(max-width:620px){.kasuku-assistant-row{align-items:flex-start;flex-direction:column}}
    `}</style>
  </>;
}
