import React, { lazy, Suspense, useRef, useState } from 'react';
import './AssistantLauncher.css';

const VoiceAssistant = lazy(() => import('./VoiceAssistant'));

export default function AssistantLauncher() {
  const [open, setOpen] = useState(false);
  const launcher = useRef(null);
  const close = () => { setOpen(false); launcher.current?.focus(); };

  return (
    <>
      <button ref={launcher} type="button" className="voice-launcher" aria-label={open ? 'Close portfolio assistant' : 'Open portfolio assistant'}
        aria-expanded={open} aria-controls={open ? 'portfolio-assistant' : undefined} onClick={() => setOpen(!open)}>
        <svg viewBox="0 0 24 24" fill="none" width="22" height="22" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true"><path d="M4 10v4m4-7v10m4-13v16m4-13v10m4-7v4" /></svg>
      </button>
      {open && <Suspense fallback={<div id="portfolio-assistant" className="voice-panel" role="status">Loading assistant…</div>}><VoiceAssistant onClose={close} /></Suspense>}
    </>
  );
}
