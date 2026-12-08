import React, { useEffect, useRef, useState } from 'react';
import { certifications } from '../constants/certifications';
import { education } from '../constants/education';
import { experience } from '../constants/experience';
import { projects } from '../constants/projects';
import { techStack } from '../constants/techStack';
import './VoiceAssistant.css';

const suggestions = ['What projects have you built?', 'Tell me about your experience.', 'What technologies do you use?', 'How can I contact you?'];
const labels = { frontend: 'Frontend', backend: 'Backend', database: 'Databases and cloud', ai: 'AI tools', tools: 'Developer tools' };

function portfolioAnswer(question) {
  const text = question.toLowerCase();
  const project = projects.find(({ title }) => text.includes(title.toLowerCase()));
  if (project) return `${project.title}: ${project.description} Technologies: ${project.technologies.join(', ')}.`;
  if (/\b(experience|company|intern|employment)\b/.test(text)) {
    return experience.map(({ company, role, duration, points }) => `${role} at ${company} (${duration}). ${points.join(' ')}`).join('\n');
  }
  if (/\b(projects?|built|apps?)\b/.test(text)) {
    return projects.filter(({ featured }) => featured).map(({ title, description }) => `${title}: ${description}`).join('\n\n');
  }
  if (/\b(technolog\w+|stack|skills?|tools?)\b/.test(text)) {
    return Object.entries(techStack).map(([key, skills]) => `${labels[key]}: ${skills.map(({ name }) => name).join(', ')}.`).join('\n');
  }
  if (/\b(contact|email|linkedin|hire)\b/.test(text)) return 'Email Suman at karmakarsuman12138@gmail.com, use the contact form, or find him on LinkedIn as Suman Karmakar.';
  if (/\b(education|degree|college|studied)\b/.test(text)) return education.map((item) => `${item.degree}, ${item.institution} (${item.duration}).`).join('\n');
  if (/\b(certificates?|certifications?)\b/.test(text)) return certifications.map(({ title, issuer }) => `${title} from ${issuer}.`).join('\n');
  if (/\b(leetcode|github)\b/.test(text)) return 'Suman’s GitHub username is SumanKarmakar467 and his LeetCode username is suman2k04. Both profiles are linked in Engineering Activity.';
  if (/\b(who|about|developer|suman)\b/.test(text)) return 'Suman Karmakar is a full-stack developer from West Bengal, India. He builds responsive interfaces, APIs, and database-backed applications.';
  return '';
}

export default function VoiceAssistant({ onClose }) {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([]);
  const [status, setStatus] = useState('idle');
  const [notice, setNotice] = useState('');
  const inputRef = useRef(null);
  const latest = useRef(null);
  const recognition = useRef(null);
  const transcript = useRef(null);
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

  useEffect(() => {
    inputRef.current?.focus();
    return () => {
      latest.current?.abort();
      const audio = recognition.current;
      recognition.current = null;
      audio?.abort();
    };
  }, []);

  useEffect(() => {
    if (transcript.current) transcript.current.scrollTop = transcript.current.scrollHeight;
  }, [messages, status]);

  const switchVoice = () => {
    if (recognition.current) { recognition.current.stop(); return; }
    if (!SpeechRecognition || latest.current) return;
    const audio = new SpeechRecognition();
    recognition.current = audio;
    audio.lang = document.documentElement.lang || 'en';
    audio.interimResults = false;
    audio.onstart = () => { if (recognition.current === audio) setStatus('listening'); };
    audio.onresult = (event) => {
      if (recognition.current !== audio) return;
      setInput((value) => [value, event.results[event.resultIndex][0].transcript].filter(Boolean).join(' ').slice(0, 750));
      inputRef.current?.focus();
    };
    audio.onerror = (event) => {
      if (recognition.current !== audio) return;
      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') setNotice('Microphone permission was denied. You can continue by typing.');
      else if (event.error !== 'aborted') setNotice('Voice input is unavailable right now. You can continue by typing.');
    };
    audio.onend = () => {
      if (recognition.current !== audio) return;
      recognition.current = null;
      setStatus('idle');
    };
    setNotice('');
    setStatus('listening');
    try { audio.start(); }
    catch {
      recognition.current = null;
      setStatus('idle');
      setNotice('Voice input could not start. You can continue by typing.');
    }
  };

  const ask = async (raw) => {
    const content = raw.trim();
    if (!content || latest.current || recognition.current) return;
    const next = [...messages, { role: 'user', content }];
    setMessages(next);
    setInput('');
    setNotice('');
    const local = portfolioAnswer(content);
    if (local) {
      setMessages([...next, { role: 'assistant', content: local }]);
      return;
    }

    const controller = new AbortController();
    latest.current = controller;
    setStatus('working');
    const timeout = setTimeout(() => controller.abort(), 14_000);
    try {
      const recent = next.slice(-5).map((message) => ({ ...message, content: message.content.slice(0, 1000) }));
      const response = await fetch('/api/claude', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ messages: recent }),
        signal: controller.signal,
      });
      if (!response.ok) throw new Error('Assistant unavailable');
      const { text } = await response.json();
      if (typeof text !== 'string' || !text.trim()) throw new Error('Empty assistant response');
      setMessages([...next, { role: 'assistant', content: text }]);
    } catch {
      if (latest.current !== controller) return;
      setMessages([...next, { role: 'assistant', content: 'The online assistant is temporarily unavailable. Try asking about projects, experience, skills, or contact details.' }]);
    } finally {
      clearTimeout(timeout);
      if (latest.current === controller) {
        latest.current = null;
        setStatus('idle');
      }
    }
  };

  return (
    <aside id="portfolio-assistant" className="voice-panel" aria-labelledby="assistant-heading"
      onKeyDown={(event) => { if (event.key === 'Escape') onClose(); }}>
      <header className="assistant-header">
        <h2 id="assistant-heading">Portfolio assistant</h2>
        <button type="button" className="showcase-button" aria-label="Close assistant" onClick={onClose}>×</button>
      </header>
      {messages.length === 0 && <div className="assistant-suggestions">{suggestions.map((question) => (
        <button type="button" key={question} onClick={() => ask(question)} disabled={status !== 'idle'}>{question}</button>
      ))}</div>}
      <div className="assistant-transcript" role="log" aria-label="Conversation" ref={transcript}>
        {messages.map(({ role, content }, index) => (
          <p key={index} data-role={role}><span>{role === 'user' ? 'You' : 'Assistant'}</span>{content}</p>
        ))}
      </div>
      <p className="assistant-status" role="status">{notice || (status === 'working' ? 'Working on your question…' : status === 'listening' ? 'Listening…' : '')}</p>
      <form className="assistant-form" onSubmit={(event) => { event.preventDefault(); ask(input); }}>
        <label className="sr-only" htmlFor="assistant-question">Your question</label>
        <input id="assistant-question" ref={inputRef} value={input} onChange={(event) => setInput(event.target.value)} maxLength={750} placeholder="Ask about this portfolio" />
        {SpeechRecognition && <button type="button" className="showcase-button assistant-mic" aria-label={status === 'listening' ? 'Stop recording' : 'Start voice input'}
          aria-pressed={status === 'listening'} disabled={status === 'working'} onClick={switchVoice}>
          <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><rect x="9" y="3" width="6" height="12" rx="3" /><path d="M6 11v1a6 6 0 0 0 12 0v-1m-6 7v3m-4 0h8" /></svg>
        </button>}
        <button type="submit" className="showcase-button showcase-button--primary" disabled={status !== 'idle' || !input.trim()}>Send</button>
      </form>
    </aside>
  );
}
