import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowDownRight,
  ArrowRight,
  BookOpen,
  Check,
  ChevronDown,
  CircleHelp,
  FileText,
  Leaf,
  LogOut,
  Menu,
  MoreHorizontal,
  Plus,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { api } from './api';

const blankNote = { title: '', description: '', content: '' };
const dateLabel = new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric' });

function initials(name = '') {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase();
}

function App() {
  const [user, setUser] = useState(null);
  const [checkingSession, setCheckingSession] = useState(true);
  const [authMode, setAuthMode] = useState('login');
  const [authForm, setAuthForm] = useState({ name: '', email: '', password: '' });
  const [notes, setNotes] = useState([]);
  const [search, setSearch] = useState('');
  const [loadingNotes, setLoadingNotes] = useState(false);
  const [editor, setEditor] = useState(null);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const showNotice = useCallback((message) => {
    setNotice(message);
    window.setTimeout(() => setNotice(''), 2800);
  }, []);

  const loadNotes = useCallback(async (query = '') => {
    setLoadingNotes(true);
    try {
      const result = await api(`/notes${query ? `?search=${encodeURIComponent(query)}` : ''}`);
      setNotes(result);
      setError('');
    } catch (loadError) {
      if (loadError.status === 401) {
        setUser(null);
        setNotes([]);
        return;
      }
      setError(loadError.message);
    } finally {
      setLoadingNotes(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    api('/auth/me')
      .then(({ user: sessionUser }) => {
        if (active) setUser(sessionUser);
      })
      .catch(() => {
        if (active) setUser(null);
      })
      .finally(() => {
        if (active) setCheckingSession(false);
      });

    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!user) return undefined;
    const timer = window.setTimeout(() => loadNotes(search), 220);
    return () => window.clearTimeout(timer);
  }, [user, search, loadNotes]);

  const noteCountLabel = useMemo(() => {
    if (notes.length === 1) return '1 note in your library';
    return `${notes.length} notes in your library`;
  }, [notes.length]);

  async function submitAuth(event) {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      const path = authMode === 'register' ? '/auth/register' : '/auth/login';
      const result = await api(path, {
        method: 'POST',
        body: JSON.stringify(authForm),
      });
      setUser(result.user);
      setAuthForm({ name: '', email: '', password: '' });
      showNotice(authMode === 'register' ? 'Your private space is ready.' : 'Welcome back.');
    } catch (authError) {
      setError(authError.message);
    } finally {
      setSaving(false);
    }
  }

  async function signOut() {
    try {
      await api('/auth/logout', { method: 'POST' });
      setUser(null);
      setNotes([]);
      setMobileMenuOpen(false);
    } catch (logoutError) {
      setError(logoutError.message);
    }
  }

  function openEditor(note = null) {
    setEditor(note ? { ...note } : { ...blankNote });
    setError('');
  }

  async function saveNote(event) {
    event.preventDefault();
    if (!editor) return;
    setSaving(true);
    setError('');
    try {
      const isEditing = Boolean(editor._id);
      await api(isEditing ? `/notes/${editor._id}` : '/notes', {
        method: isEditing ? 'PATCH' : 'POST',
        body: JSON.stringify({
          title: editor.title,
          description: editor.description,
          content: editor.content,
        }),
      });
      setEditor(null);
      await loadNotes(search);
      showNotice(isEditing ? 'Your note has been updated.' : 'A little more room for thought.');
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setSaving(false);
    }
  }

  async function deleteNote(note) {
    if (!window.confirm(`Delete “${note.title}”? This can’t be undone.`)) return;
    try {
      await api(`/notes/${note._id}`, { method: 'DELETE' });
      await loadNotes(search);
      showNotice('Note moved on.');
    } catch (deleteError) {
      setError(deleteError.message);
    }
  }

  if (checkingSession) {
    return <main className="loading-screen"><span className="brand-mark"><Leaf size={19} /></span><span>Making a little space…</span></main>;
  }

  if (!user) {
    return (
      <main className="auth-page">
        <section className="auth-story">
          <a className="brand" href="/" aria-label="Stillnote home">
            <span className="brand-mark"><Leaf size={19} /></span>
            <span>stillnote</span>
          </a>
          <div className="story-copy">
            <span className="eyebrow"><span className="eyebrow-dot" /> A quieter kind of workspace</span>
            <h1>Make room<br />for your <em>thoughts.</em></h1>
            <p>A calm place to catch the things you don’t want to lose. No noise, no pressure. Just you and a blank page.</p>
            <div className="story-note">
              <span className="quote-mark">“</span>
              <p>Some thoughts just need a place to land.</p>
              <span className="story-note-caption">A note to self, probably</span>
            </div>
          </div>
          <span className="story-footer">A small practice in being present.</span>
          <div className="sun-shape" aria-hidden="true" />
        </section>

        <section className="auth-panel">
          <div className="auth-topline">
            <span>YOUR PERSONAL NOTEBOOK</span>
            <span><Sparkles size={14} /> Thoughtfully made</span>
          </div>
          <div className="auth-card">
            <span className="auth-icon"><BookOpen size={20} /></span>
            <h2>{authMode === 'register' ? 'Start with a blank page.' : 'Good to have you back.'}</h2>
            <p>{authMode === 'register' ? 'Create your private space. It takes less than a minute.' : 'Sign in and pick up where your thoughts left off.'}</p>
            <form onSubmit={submitAuth} className="auth-form">
              {authMode === 'register' && (
                <label>
                  Your name
                  <input autoComplete="name" required minLength="2" maxLength="60" placeholder="How should we call you?" value={authForm.name} onChange={(event) => setAuthForm({ ...authForm, name: event.target.value })} />
                </label>
              )}
              <label>
                Email address
                <input type="email" autoComplete="email" required maxLength="254" placeholder="you@example.com" value={authForm.email} onChange={(event) => setAuthForm({ ...authForm, email: event.target.value })} />
              </label>
              <label>
                Password
                <input type="password" autoComplete={authMode === 'register' ? 'new-password' : 'current-password'} required minLength={authMode === 'register' ? (import.meta.env.DEV ? 3 : 8) : 1} maxLength="72" placeholder={import.meta.env.DEV && authMode === 'register' ? 'At least 8 characters (or 123 for local testing)' : 'At least 8 characters'} value={authForm.password} onChange={(event) => setAuthForm({ ...authForm, password: event.target.value })} />
              </label>
              {error && <p className="form-error" role="alert">{error}</p>}
              <button className="button button-dark auth-submit" type="submit" disabled={saving}>
                {saving ? 'One moment…' : authMode === 'register' ? 'Create your space' : 'Sign in'}
                {!saving && <ArrowRight size={17} />}
              </button>
            </form>
            <p className="auth-switch">
              {authMode === 'register' ? 'Already have a space?' : 'New to Stillnote?'}
              {' '}
              <button type="button" onClick={() => { setAuthMode(authMode === 'register' ? 'login' : 'register'); setError(''); }}>
                {authMode === 'register' ? 'Sign in' : 'Create an account'}
              </button>
            </p>
            <div className="privacy-note"><span className="privacy-dot" /> Your notes are private to your account.</div>
          </div>
          <span className="auth-bottom">Take a breath. You’re right on time.</span>
        </section>
      </main>
    );
  }

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileMenuOpen ? 'sidebar-open' : ''}`}>
        <a className="brand" href="/" aria-label="Stillnote home">
          <span className="brand-mark"><Leaf size={19} /></span>
          <span>stillnote</span>
        </a>
        <div className="sidebar-label">YOUR SPACE</div>
        <button className="nav-item nav-item-active" type="button"><FileText size={17} /> All notes <span className="nav-count">{notes.length}</span></button>
        <button className="nav-item" type="button" onClick={() => openEditor()}><Plus size={17} /> New note</button>
        <div className="sidebar-spacer" />
        <div className="sidebar-prompt">
          <span className="prompt-icon"><Sparkles size={15} /></span>
          <p>Small thoughts matter, too.</p>
          <span>Give them a place to stay.</span>
          <button type="button" onClick={() => openEditor()}>Write a note <ArrowDownRight size={14} /></button>
        </div>
        <button className="profile-button" type="button" onClick={signOut} title="Sign out">
          <span className="avatar">{initials(user.name)}</span>
          <span className="profile-copy"><strong>{user.name}</strong><small>Personal space</small></span>
          <LogOut size={16} className="logout-icon" />
        </button>
      </aside>

      {mobileMenuOpen && <button className="mobile-scrim" aria-label="Close menu" onClick={() => setMobileMenuOpen(false)} />}
      <main className="main-content">
        <header className="topbar">
          <button className="mobile-menu-button" type="button" aria-label="Open menu" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}><Menu size={20} /></button>
          <div className="breadcrumb"><span>Your space</span><ChevronDown size={13} /><strong>All notes</strong></div>
          <div className="topbar-right"><span className="today-label">{dateLabel.format(new Date())}</span><span className="topbar-divider" /><button className="help-button" type="button" aria-label="About Stillnote" title="Your notes are private to your account"><CircleHelp size={17} /></button></div>
        </header>

        <section className="content-wrap">
          <div className="welcome-row">
            <div>
              <span className="eyebrow"><span className="eyebrow-dot" /> YOUR MIND, UNCLUTTERED</span>
              <h1>A place to <em>begin.</em></h1>
              <p className="welcome-subtitle">A little space for everything on your mind.</p>
            </div>
            <button type="button" className="button button-dark create-button" onClick={() => openEditor()}><Plus size={17} /> New note</button>
          </div>

          <div className="library-toolbar">
            <div className="library-count"><span>YOUR LIBRARY</span><i />{noteCountLabel}</div>
            <label className="search-box">
              <Search size={16} />
              <input aria-label="Search notes" placeholder="Search your notes..." value={search} onChange={(event) => setSearch(event.target.value)} />
              {search && <button type="button" aria-label="Clear search" onClick={() => setSearch('')}><X size={14} /></button>}
            </label>
          </div>

          {error && <div className="notice notice-error" role="alert">{error}<button type="button" onClick={() => setError('')} aria-label="Dismiss error"><X size={15} /></button></div>}

          {loadingNotes ? (
            <div className="empty-state"><span className="loading-orbit" /><h2>Gathering your thoughts…</h2></div>
          ) : notes.length ? (
            <div className="notes-grid">
              {notes.map((note, index) => (
                <article className={`note-card note-tone-${index % 4}`} key={note._id} onClick={() => openEditor(note)}>
                  <div className="note-card-top"><span className="note-date">{dateLabel.format(new Date(note.updatedAt || note.createdAt))}</span><button type="button" className="note-menu" aria-label={`Delete ${note.title}`} title="Delete note" onClick={(event) => { event.stopPropagation(); deleteNote(note); }}><MoreHorizontal size={19} /></button></div>
                  <h2>{note.title}</h2>
                  {note.description && <p className="note-description">{note.description}</p>}
                  <p className="note-content">{note.content}</p>
                  <div className="note-card-bottom"><span>Open note</span><ArrowRight size={15} /></div>
                </article>
              ))}
              <button type="button" className="add-note-card" onClick={() => openEditor()}><span className="add-note-icon"><Plus size={19} /></span><strong>A thought to add?</strong><span>Start with a blank page</span></button>
            </div>
          ) : (
            <div className="empty-state">
              <span className="empty-illustration"><BookOpen size={25} /><Sparkles size={15} /></span>
              <span className="eyebrow">{search ? 'NOTHING TURNED UP' : 'A FRESH PAGE'}</span>
              <h2>{search ? 'No notes found.' : 'Your thoughts have room here.'}</h2>
              <p>{search ? 'Try another phrase, or clear your search.' : 'Start small. A reminder, an idea, or just a thought passing by.'}</p>
              {search ? <button className="text-button" type="button" onClick={() => setSearch('')}>Clear search <ArrowRight size={15} /></button> : <button className="button button-dark" type="button" onClick={() => openEditor()}><Plus size={17} /> Write your first note</button>}
            </div>
          )}

          <footer className="page-footer"><span><Leaf size={14} /> Made for the thoughts worth keeping.</span><span>{notes.length} {notes.length === 1 ? 'note' : 'notes'} <i /> Private to you</span></footer>
        </section>
      </main>

      {editor && (
        <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setEditor(null); }}>
          <form className="note-editor" onSubmit={saveNote}>
            <div className="editor-top"><span>{editor._id ? 'YOUR NOTE' : 'A NEW THOUGHT'}</span><button type="button" className="icon-button" aria-label="Close editor" onClick={() => setEditor(null)}><X size={18} /></button></div>
            <input className="editor-title" autoFocus maxLength="120" required placeholder="Give this thought a name…" value={editor.title} onChange={(event) => setEditor({ ...editor, title: event.target.value })} />
            <input className="editor-description" maxLength="280" placeholder="A short description (optional)" value={editor.description || ''} onChange={(event) => setEditor({ ...editor, description: event.target.value })} />
            <textarea className="editor-content" maxLength="20000" required placeholder="Start wherever you are…" value={editor.content} onChange={(event) => setEditor({ ...editor, content: event.target.value })} />
            {error && <p className="form-error" role="alert">{error}</p>}
            <div className="editor-footer"><span>{editor.content.length.toLocaleString()} / 20,000</span><button className="button button-dark" type="submit" disabled={saving}><Check size={16} /> {saving ? 'Saving…' : 'Save note'}</button></div>
          </form>
        </div>
      )}

      {notice && <div className="toast"><span><Check size={15} /></span>{notice}</div>}
      <span className="sr-only"><Menu aria-hidden="true" /></span>
    </div>
  );
}

export default App;
