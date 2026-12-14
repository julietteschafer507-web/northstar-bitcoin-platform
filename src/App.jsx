
import React, { useState } from 'react';
import { supabase } from './supabase';

export default function App() {
  const [session, setSession] = useState(null);
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [page, setPage] = useState('Overview');

  React.useEffect(() => {
    supabase?.auth.getSession().then(({ data }) => {
      setSession(data.session);
    });

    const { data } = supabase?.auth.onAuthStateChange(
      (_event, currentSession) => setSession(currentSession)
    ) || {};

    return () => data?.subscription?.unsubscribe();
  }, []);

  async function authenticate(event) {
    event.preventDefault();
    setMessage('Please wait...');

    if (!supabase) {
      setMessage('Authentication setup is required before registration or login.');
      return;
    }

    const result = mode === 'register'
      ? await supabase.auth.signUp({
          email,
          password,
          options: { data: { full_name: name } }
        })
      : await supabase.auth.signInWithPassword({ email, password });

    if (result.error) {
      setMessage(result.error.message);
    } else {
      setMessage(mode === 'register'
        ? 'Registration submitted. Check your email if confirmation is required.'
        : 'Welcome back!');
      if (result.data.session) setSession(result.data.session);
    }
  }

  async function logout() {
    await supabase?.auth.signOut();
    setSession(null);
  }

  if (session) {
    return (
      <main className="app-shell">
        <header className="topbar">
          <h2>Northstar Digital</h2>
          <button onClick={logout}>Sign out</button>
        </header>
        <section className="dashboard">
          <p className="eyebrow">PERSONAL ACCOUNT</p>
          <h1>Welcome to your dashboard</h1>
          <p>{session.user.email}</p>
          <nav className="nav-tabs">
            {['Overview', 'Deposits', 'Withdrawals', 'Activity'].map(item =>
              <button key={item} onClick={() => setPage(item)}>
                {item}
              </button>
            )}
          </nav>
          <article className="panel">
            <h2>{page}</h2>
            {page === 'Overview'
              ? <p>Your account overview will appear here.</p>
              : <p>This section is a demonstration. No real Bitcoin transfers are enabled.</p>}
          </article>
          <p className="notice">
            Prototype only. No live Bitcoin deposits, withdrawals or investment returns.
          </p>
        </section>
      </main>
    );
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <h2>Northstar Digital</h2>
        <span>Bitcoin account portal</span>
      </header>
      <section className="hero">
        <p className="eyebrow">DIGITAL ASSET ACCOUNT</p>
        <h1>Manage your digital future.</h1>
        <p>A secure account experience prototype.</p>
      </section>
      <section className="auth-card">
        <h2>{mode === 'register' ? 'Create your account' : 'Welcome back'}</h2>
        <div className="mode-switch">
          <button onClick={() => setMode('login')}>Sign in</button>
          <button onClick={() => setMode('register')}>Register</button>
        </div>
        <form onSubmit={authenticate}>
          {mode === 'register' && (
            <label>
              Full name
              <input value={name} onChange={e => setName(e.target.value)} required />
            </label>
          )}
          <label>
            Email address
            <input type="email" value={email}
              onChange={e => setEmail(e.target.value)} required />
          </label>
          <label>
            Password
            <input type="password" minLength="8" value={password}
              onChange={e => setPassword(e.target.value)} required />
          </label>
          <button className="primary" type="submit">
            {mode === 'register' ? 'Create account' : 'Sign in'}
          </button>
        </form>
        <p>{message}</p>
        <small>Demonstration only. Do not send cryptocurrency or money to this prototype.</small>
      </section>
    </main>
  );
            }
