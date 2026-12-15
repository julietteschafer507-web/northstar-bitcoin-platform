
import React, { useEffect, useState } from 'react';
import { supabase } from './supabase';
import { Analytics } from '@vercel/analytics/react';

export default function App() {
  const [session, setSession] = useState(null);
  const [mode, setMode] = useState('login');
  const [page, setPage] = useState('Overview');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!supabase) return;

    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, newSession) => {
        setSession(newSession);
      }
    );

    return () => listener.subscription.unsubscribe();
  }, []);

  async function authenticate(event) {
    event.preventDefault();
    setMessage('');

    if (!supabase) {
      setMessage('Authentication is not configured. Please check the project settings.');
      return;
    }

    setLoading(true);

    try {
      if (mode === 'register') {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: name }
          }
        });

        if (error) throw error;

        if (data.session) {
          setMessage('Your account has been created successfully.');
        } else {
          setMessage('Registration successful. Please check your email and verify your account before signing in.');
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password
        });

        if (error) throw error;
      }
    } catch (error) {
      setMessage(error.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  async function logout() {
    if (supabase) {
      await supabase.auth.signOut();
    }
    setSession(null);
    setPage('Overview');
  }

  const user = session?.user;
  const fullName = user?.user_metadata?.full_name || 'Member';

  const pages = [
    'Overview',
    'Deposits',
    'Withdrawals',
    'Activity',
    'Profile',
    'Security'
  ];

  function pageContent() {
    switch (page) {
      case 'Deposits':
        return (
          <section>
            <h2>Deposits</h2>
            <p>Deposit services are not enabled in this demonstration.</p>
            <p>No Bitcoin wallet address or payment instructions are provided.</p>
          </section>
        );

      case 'Withdrawals':
        return (
          <section>
            <h2>Withdrawals</h2>
            <p>Withdrawal services are not enabled in this demonstration.</p>
            <p>No funds are held by this prototype.</p>
          </section>
        );

      case 'Activity':
        return (
          <section>
            <h2>Account activity</h2>
            <p>You have no recorded transactions in this demonstration.</p>
          </section>
        );

      case 'Profile':
        return (
          <section>
            <h2>Profile</h2>
            <div className="info-row">
              <strong>Full name</strong>
              <span>{fullName}</span>
            </div>
            <div className="info-row">
              <strong>Email address</strong>
              <span>{user?.email}</span>
            </div>
            <div className="info-row">
              <strong>Account created</strong>
              <span>
                {user?.created_at
                  ? new Date(user.created_at).toLocaleDateString()
                  : 'Not available'}
              </span>
            </div>
          </section>
        );

      case 'Security':
        return (
          <section>
            <h2>Security</h2>
            <p>Your account sign-in is handled through Supabase Authentication.</p>
            <p>Use a strong, unique password and never share your login details.</p>
            <button className="primary" onClick={logout}>
              Sign out
            </button>
          </section>
        );

      default:
        return (
          <section>
            <h2>Account overview</h2>
            <p>Welcome to your Northstar Digital account, {fullName}.</p>

            <div className="summary-grid">
              <div className="summary-card">
                <span>Account mode</span>
                <strong>Demonstration</strong>
              </div>

              <div className="summary-card">
                <span>Live assets held</span>
                <strong>None</strong>
              </div>

              <div className="summary-card">
                <span>Transactions</span>
                <strong>None recorded</strong>
              </div>
            </div>

            <div className="notice">
              This is a prototype account interface. It does not hold
              cryptocurrency, accept deposits, process withdrawals or
              provide investment returns.
            </div>
          </section>
        );
    }
  }

  if (session) {
    return (
      <main className="app-shell">
        <header className="topbar">
          <div>
            <h1>Northstar Digital</h1>
            <p>Digital asset account portal</p>
          </div>
          <button className="secondary" onClick={logout}>
            Sign out
          </button>
        </header>

        <div className="dashboard">
          <div className="welcome">
            <span className="eyebrow">PERSONAL ACCOUNT</span>
            <h2>Welcome, {fullName}</h2>
            <p>{user?.email}</p>
          </div>

          <nav className="nav-tabs" aria-label="Account navigation">
            {pages.map((item) => (
              <button
                key={item}
                className={page === item ? 'active' : ''}
                onClick={() => setPage(item)}
              >
                {item}
              </button>
            ))}
          </nav>

          <article className="panel">
            {pageContent()}
          </article>

          <p className="notice">
            Demonstration only. No real Bitcoin deposits, withdrawals
            or investment services are available.
          </p>
        </div>
        <Analytics />
      </main>
    );
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <h1>Northstar Digital</h1>
        <span>Digital asset account portal</span>
      </header>

      <div className="hero">
        <span className="eyebrow">DIGITAL ASSET ACCOUNT</span>
        <h2>Manage your digital future.</h2>
        <p>
          Access your personal demonstration account.
        </p>
      </div>

      <section className="auth-card">
        <div className="mode-switch">
          <button
            className={mode === 'login' ? 'active' : ''}
            onClick={() => {
              setMode('login');
              setMessage('');
            }}
          >
            Sign in
          </button>

          <button
            className={mode === 'register' ? 'active' : ''}
            onClick={() => {
              setMode('register');
              setMessage('');
            }}
          >
            Create account
          </button>
        </div>

        <h2>{mode === 'login' ? 'Welcome back' : 'Create your account'}</h2>

        <form onSubmit={authenticate}>
          {mode === 'register' && (
            <label>
              Full name
              <input
                type="text"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Enter your full name"
                required
              />
            </label>
          )}

          <label>
            Email address
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="Enter your email"
              required
            />
          </label>

          <label>
            Password
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Enter your password"
              minLength={8}
              required
            />
          </label>

          {message && <p className="notice" role="status">{message}</p>}

          <button className="primary" type="submit" disabled={loading}>
            {loading
              ? 'Please wait...'
              : mode === 'login'
                ? 'Sign in'
                : 'Create account'}
          </button>
        </form>

        <p className="notice">
          Demonstration only. Do not send cryptocurrency or money
          to this prototype.
        </p>
      </section>
      <Analytics />
    </main>
  );
}
