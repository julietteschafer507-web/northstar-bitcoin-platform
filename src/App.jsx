
import React, { useEffect, useState } from 'react';
import { supabase } from './supabase';

export default function App() {
  const [session, setSession] = useState(null);
  const [page, setPage] = useState('Overview');
  const [mode, setMode] = useState('login');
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
      (_event, newSession) => setSession(newSession)
    );

    return () => listener.subscription.unsubscribe();
  }, []);

  async function authenticate(event) {
    event.preventDefault();
    setMessage('');

    if (!supabase) {
      setMessage('Authentication is not configured.');
      return;
    }

    setLoading(true);

    try {
      if (mode === 'register') {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { full_name: name } }
        });

        if (error) throw error;

        setMessage(
          data.session
            ? 'Your account has been created.'
            : 'Please check your email to verify your account.'
        );
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password
        });

        if (error) throw error;
      }
    } catch (error) {
      setMessage(error.message || 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  }

  async function logout() {
    if (supabase) await supabase.auth.signOut();
    setSession(null);
    setPage('Overview');
  }

  async function updateProfile(event) {
    event.preventDefault();
    setMessage('');

    const { error } = await supabase.auth.updateUser({
      data: { full_name: name }
    });

    setMessage(error ? error.message : 'Profile updated successfully.');
  }

  async function resetPassword() {
    setMessage('');

    const { error } = await supabase.auth.resetPasswordForEmail(
      session.user.email,
      { redirectTo: window.location.origin }
    );

    setMessage(
      error
        ? error.message
        : 'Password reset instructions have been sent to your email.'
    );
  }

  const user = session?.user;
  const fullName = user?.user_metadata?.full_name || 'Member';

  const pages = [
    'Overview',
    'Transactions',
    'Notifications',
    'Account Settings',
    'Security Centre',
    'Admin Management'
  ];

  function renderPage() {
    switch (page) {
      case 'Transactions':
        return (
          <>
            <h2>Transaction History</h2>
            <p>Review your account activity here.</p>
            <div className="notice">
              No transactions have been recorded. This demonstration
              does not process real deposits or withdrawals.
            </div>
          </>
        );

      case 'Notifications':
        return (
          <>
            <h2>Notifications</h2>
            <div className="panel">
              <strong>Welcome to Northstar Digital</strong>
              <p>Your account dashboard is ready.</p>
            </div>
            <div className="notice">
              You have no other notifications.
            </div>
          </>
        );

      case 'Account Settings':
        return (
          <>
            <h2>Account Settings</h2>
            <form onSubmit={updateProfile}>
              <label>
                Full name
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={fullName}
                  required
                />
              </label>
              <label>
                Email address
                <input value={user?.email || ''} disabled />
              </label>
              <button className="primary" type="submit">
                Save changes
              </button>
            </form>
          </>
        );

      case 'Security Centre':
        return (
          <>
            <h2>Security Centre</h2>
            <div className="info-row">
              <strong>Account email</strong>
              <span>{user?.email}</span>
            </div>
            <div className="info-row">
              <strong>Email verification</strong>
              <span>
                {user?.email_confirmed_at ? 'Verified' : 'Pending'}
              </span>
            </div>
            <p>Keep your password private and use a unique password.</p>
            <button className="primary" onClick={resetPassword}>
              Send password reset email
            </button>
          </>
        );

      case 'Admin Management':
        return (
          <>
            <h2>Admin Management</h2>
            <div className="notice">
              Administrative tools are not enabled yet.
              Access must be protected by verified administrator
              roles and server-side permissions before user
              management can be activated.
            </div>
          </>
        );

      default:
        return (
          <>
            <h2>Account Overview</h2>
            <p>Welcome back, {fullName}.</p>

            <div className="summary-grid">
              <div className="summary-card">
                <span>Account status</span>
                <strong>Registered</strong>
              </div>
              <div className="summary-card">
                <span>Email status</span>
                <strong>
                  {user?.email_confirmed_at ? 'Verified' : 'Pending'}
                </strong>
              </div>
              <div className="summary-card">
                <span>Live assets held</span>
                <strong>None</strong>
              </div>
            </div>

            <div className="notice">
              Your Northstar Digital account interface is active.
              This is a demonstration environment, not a live
              investment or cryptocurrency service.
            </div>
          </>
        );
    }
  }

  if (session) {
    return (
      <main className="app-shell">
        <header className="topbar">
          <div>
            <h1>Northstar Digital</h1>
            <p>Digital Asset Account Portal</p>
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

          <nav className="nav-tabs" aria-label="Dashboard navigation">
            {pages.map((item) => (
              <button
                key={item}
                className={page === item ? 'active' : ''}
                onClick={() => {
                  setPage(item);
                  setMessage('');
                }}
              >
                {item}
              </button>
            ))}
          </nav>

          <article className="panel">
            {renderPage()}
            {message && <p className="notice" role="status">{message}</p>}
          </article>

          <p className="notice">
            Demonstration only. No real financial transactions,
            deposits, withdrawals or investment returns are available.
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <h1>Northstar Digital</h1>
        <span>Digital Asset Account Portal</span>
      </header>

      <div className="hero">
        <span className="eyebrow">DIGITAL ASSET ACCOUNT</span>
        <h2>Manage your digital future.</h2>
        <p>Access your personal account dashboard.</p>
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
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your full name"
                required
              />
            </label>
          )}

          <label>
            Email address
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Your email address"
              required
            />
          </label>

          <label>
            Password
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 8 characters"
              minLength={8}
              required
            />
          </label>

          {message && <p className="notice">{message}</p>}

          <button className="primary" type="submit" disabled={loading}>
            {loading
              ? 'Please wait...'
              : mode === 'login'
                ? 'Sign in'
                : 'Create account'}
          </button>
        </form>

        <p className="notice">
          Demonstration only. Do not send money or cryptocurrency
          to this prototype.
        </p>
      </section>
    </main>
  );
}
