import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Lightbulb, Mic, Square, Languages, Sparkles, Trash2, Check, ArrowUpRight, Plus, X } from 'lucide-react';
import './styles.css';

const KEY = 'idea-foundry-captures';
const CATEGORY_KEY = 'idea-foundry-categories';

function App() {
  const [captures, setCaptures] = useState(() => JSON.parse(localStorage.getItem(KEY) || '[]'));
  const [categories, setCategories] = useState(() => JSON.parse(localStorage.getItem(CATEGORY_KEY) || '["Uncategorised"]'));
  const [category, setCategory] = useState('Uncategorised');
  const [filter, setFilter] = useState('All categories');
  const [newCategory, setNewCategory] = useState('');
  const [showCategoryForm, setShowCategoryForm] = useState(false);
  const [text, setText] = useState('');
  const [language, setLanguage] = useState('en-GB');
  const [listening, setListening] = useState(false);
  const [notice, setNotice] = useState('');
  const recognition = useRef(null);
  const voiceBase = useRef('');
  const finalVoice = useRef('');

  useEffect(() => localStorage.setItem(KEY, JSON.stringify(captures)), [captures]);
  useEffect(() => localStorage.setItem(CATEGORY_KEY, JSON.stringify(categories)), [categories]);

  const save = () => {
    const transcript = text.trim();
    if (!transcript) return;
    setCaptures(items => [{ id: Date.now(), transcript, language, category, createdAt: new Date().toISOString() }, ...items]);
    setText('');
    setNotice('Saved instantly');
    setTimeout(() => setNotice(''), 2200);
  };

  const toggleVoice = () => {
    const Speech = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Speech) { setNotice('Live transcription is not supported by this phone browser. Try Chrome on Android, or use text capture.'); return; }
    if (listening) { recognition.current?.stop(); return; }
    const r = new Speech();
    r.lang = language;
    r.continuous = true;
    r.interimResults = true;
    voiceBase.current = text.trim();
    finalVoice.current = '';
    r.onresult = event => {
      let finalText = '';
      let interimText = '';
      for (let i = 0; i < event.results.length; i++) {
        const phrase = event.results[i][0].transcript;
        if (event.results[i].isFinal) finalText += phrase;
        else interimText += phrase;
      }
      finalVoice.current = finalText.trim();
      setText([voiceBase.current, finalText, interimText].filter(Boolean).join(' ').trim());
    };
    r.onend = () => { setText([voiceBase.current, finalVoice.current].filter(Boolean).join(' ').trim()); setListening(false); recognition.current = null; };
    r.onerror = () => { setListening(false); setNotice('Microphone access was unavailable.'); };
    recognition.current = r;
    r.start();
    setListening(true);
  };

  const remove = id => setCaptures(items => items.filter(item => item.id !== id));
  const addCategory = event => { event.preventDefault(); const value = newCategory.trim(); if (!value || categories.includes(value)) return; setCategories(items => [...items, value]); setCategory(value); setNewCategory(''); setShowCategoryForm(false); };
  const updateCategory = (id, value) => setCaptures(items => items.map(item => item.id === id ? { ...item, category: value } : item));
  const visibleCaptures = filter === 'All categories' ? captures : captures.filter(item => (item.category || 'Uncategorised') === filter);

  return <main className="shell">
    <header className="topbar"><div className="brand"><span className="brand-icon"><Lightbulb size={18}/></span><span>idea<span>foundry</span></span></div><div className="account">idea@tripbhaiofficial.com</div></header>
    <section className="capture-card">
      <div className="kicker"><Sparkles size={14}/> QUICK CAPTURE</div>
      <h1>Save the idea.<br/><em>Keep moving.</em></h1>
      <p className="intro">Write it or say it. No title, category or extra questions—just capture the thought before it disappears.</p>
      <div className="voice-row">
        <button className={listening ? 'mic recording' : 'mic'} onClick={toggleVoice}>{listening ? <Square size={25}/> : <Mic size={28}/>}<span>{listening ? 'Stop speaking' : 'Speak an idea'}</span></button>
        <label className="language"><Languages size={16}/><select value={language} onChange={e => setLanguage(e.target.value)} disabled={listening}><option value="en-GB">English</option><option value="bn-BD">বাংলা</option></select></label>
      </div>
      <textarea value={text} onChange={e => setText(e.target.value)} placeholder="Or type the rough idea here..." />
      <div className="category-row"><label>Category<select value={category} onChange={e => setCategory(e.target.value)}>{categories.map(item => <option key={item}>{item}</option>)}</select></label><button className="new-category" onClick={() => setShowCategoryForm(true)}><Plus size={14}/> New category</button></div>
      <div className="save-row"><span>{notice || (text.trim() ? 'Ready to save' : 'Transcript only · saved privately')}</span><button className="save" onClick={save} disabled={!text.trim()}>Save idea <ArrowUpRight size={16}/></button></div>
    </section>
    <section className="inbox"><div className="inbox-head"><div><div className="kicker muted">YOUR IDEAS</div><h2>Captured ideas</h2></div><label className="filter-label">Filter<select value={filter} onChange={e => setFilter(e.target.value)}><option>All categories</option>{categories.map(item => <option key={item}>{item}</option>)}</select></label></div>
      {!visibleCaptures.length ? <div className="empty"><Lightbulb size={22}/><p>{captures.length ? 'No ideas in this category yet.' : 'Your ideas will appear here as soon as you capture them.'}</p></div> : <div className="items">{visibleCaptures.map(item => <article className="item" key={item.id}><div><small>{new Date(item.createdAt).toLocaleString([], {dateStyle:'medium', timeStyle:'short'})} · {item.language === 'bn-BD' ? 'বাংলা' : 'English'}</small><p>{item.transcript}</p><label className="item-category">Category<select value={item.category || 'Uncategorised'} onChange={e => updateCategory(item.id, e.target.value)}>{categories.map(option => <option key={option}>{option}</option>)}</select></label></div><div className="item-actions"><span className="pending">Saved</span><button onClick={() => remove(item.id)} aria-label="Delete idea"><Trash2 size={15}/></button></div></article>)}</div>}
    </section>
    {showCategoryForm && <div className="overlay" onClick={() => setShowCategoryForm(false)}><form className="category-form" onSubmit={addCategory} onClick={e => e.stopPropagation()}><button type="button" className="close" onClick={() => setShowCategoryForm(false)}><X size={18}/></button><div className="kicker muted">NEW CATEGORY</div><h3>Create a category</h3><input autoFocus value={newCategory} onChange={e => setNewCategory(e.target.value)} placeholder="e.g. Business ideas"/><button className="save" type="submit">Add category <Plus size={15}/></button></form></div>}
    <footer>One thought at a time. Nothing gets lost.</footer>
  </main>;
}
createRoot(document.getElementById('root')).render(<App/>);
