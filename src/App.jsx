
import React, { useEffect, useState } from 'react';
import { supabase } from './supabase';

const COIN_IDS = [
  'bitcoin',
  'ethereum',
  'solana',
  'binancecoin',
  'ripple',
  'dogecoin',
  'cardano',
  'litecoin'
];

const money = (value) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: value < 1 ? 6 : 2
  }).format(value || 0);

const compactMoney = (value) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    notation: 'compact',
    maximumFractionDigits: 2
  }).format(value || 0);

export default function App() {
  const [session, setSession] = useState(null);
  const [page, setPage] = useState('Overview');
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const [coins, setCoins] = useState([]);
  const [marketLoading, setMarketLoading] = useState(true);
  const [marketError, setMarketError] = useState('');
  const [lastUpdated, setLastUpdated] = useState(null);

  useEffect(() => {
    if (!supabase) return;

    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
    });

    const { data: listener } =
      supabase.auth.onAuthStateChange((_event, newSession) => {
        setSession(newSession);
      });

    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    let active = true;

    async function loadMarket() {
      try {
        const response = await fetch(
          `https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&ids=${COIN_IDS.join(',')}&order=market_cap_desc&per_page=8&page=1&sparkline=false&price_change_percentage=24h`
        );

        if (!response.ok) {
          throw new Error(
            response.status === 429
              ? 'Market data is temporarily busy. Please try again shortly.'
              : 'Market data is temporarily unavailable.'
          );
        }

        const data = await response.json();

        if (active) {
          setCoins(data);
          setMarketError('');
          setLastUpdated(new Date());
        }
      } catch (error) {
        if (active) setMarketError(error.message);
      } finally {
        if (active) setMarketLoading(false);
      }
    }

    loadMarket();

    const interval = setInterval(loadMarket, 60000);

    return () => {
      active = false;
      clearInterval(interval);
    };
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
          options: {
            data: { full_name: name }
          }
        });

        if (error) throw error;

        setMessage(
          data.session
            ? 'Your account has been created successfully.'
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

    setMessage(
      error ? error.message : 'Your profile has been updated.'
    );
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
    'Market',
    'Transactions',
    'Notifications',
    'Account Settings',
    'Security Centre',
    'Admin Management'
  ];

  function renderMarket() {
    return (
      <>
        <div className="market-heading">
          <div>
            <h2>Cryptocurrency Market</h2>
            <p>Live digital asset market information</p>
          </div>

          <button
            className="secondary"
            onClick={() => {
              setMarketLoading(true);
              setMarketError('');
              fetchMarketAgain();
            }}
          >
            Refresh prices
          </button>
        </div>

        <div className="notice">
          Market prices are supplied by CoinGecko and may be delayed.
          They are informational only, not investment advice.
        </div>

        {marketLoading && <p>Loading cryptocurrency prices...</p>}

        {marketError && (
          <div className="notice" role="status">
            {marketError}
            <p>Please try refreshing the market later.</p>
          </div>
        )}

        {!marketLoading && coins.length > 0 && (
          <>
            <div className="market-grid">
              {coins.map((coin) => {
                const change = coin.price_change_percentage_24h || 0;
                const positive = change >= 0;

                return (
                  <div className="summary-card" key={coin.id}>
                    <div className="coin-heading">
                      <img
                        src={coin.image}
                        alt=""
                        width="34"
                        height="34"
                      />
                      <div>
                        <strong>{coin.name}</strong>
                        <span>{coin.symbol.toUpperCase()}</span>
                      </div>
                    </div>

                    <h3>{money(coin.current_price)}</h3>

                    <strong
                      className={positive ? 'market-up' : 'market-down'}
                    >
                      {positive ? '+' : ''}
                      {change.toFixed(2)}% (24h)
                    </strong>

                    <div className="coin-details">
                      <span>Market cap</span>
                      <strong>{compactMoney(coin.market_cap)}</strong>
                    </div>

                    <div className="coin-details">
                      <span>24h volume</span>
                      <strong>
                        {compactMoney(coin.total_volume)}
                      </strong>
                    </div>
                  </div>
                );
              })}
            </div>

            {lastUpdated && (
              <p className="notice">
                Last updated: {lastUpdated.toLocaleTimeString()}
                {' '}· Refreshes automatically every 60 seconds.
              </p>
            )}
          </>
        )}

        {!marketLoading && !marketError && coins.length === 0 && (
          <p>No market information is available right now.</p>
        )}
      </>
    );
  }

  async function fetchMarketAgain() {
    try {
      const response = await fetch(
        `https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&ids=${COIN_IDS.join(',')}&order=market_cap_desc&per_page=8&page=1&sparkline=false&price_change_percentage=24h`
      );

      if (!response.ok) {
        throw new Error('Unable to refresh market prices right now.');
      }

      const data = await response.json();
      setCoins(data);
      setMarketError('');
      setLastUpdated(new Date());
    } catch (error) {
      setMarketError(error.message);
    } finally {
      setMarketLoading(false);
    }
  }

  function renderPage() {
    switch (page) {
      case 'Market':
        return renderMarket();

      case 'Transactions':
        return (
          <>
            <h2>Transaction History</h2>
            <p>Review account activity here.</p>
            <div className="notice">
              No transactions have been recorded.
              This demonstration does not process real deposits
              or withdrawals.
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
            <p>You have no other notifications.</p>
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
                  onChange={(event) => setName(event.target.value)}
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
              <strong>Email address</strong>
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
              Administrator tools are not enabled yet.
              They must be protected by server-side administrator
              permissions before user-management actions can be used.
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
              Northstar Digital demonstration account.
              No real cryptocurrency or customer funds are held.
            </div>

            <h3>Market snapshot</h3>
            {coins.length > 0 ? (
              <div className="market-grid">
                {coins.slice(0, 4).map((coin) => (
                  <div className="summary-card" key={coin.id}>
                    <strong>
                      {coin.name} ({coin.symbol.toUpperCase()})
                    </strong>
                    <h3>{money(coin.current_price)}</h3>
                    <span
                      className={
                        (coin.price_change_percentage_24h || 0) >= 0
                          ? 'market-up'
                          : 'market-down'
                      }
                    >
                      {(coin.price_change_percentage_24h || 0) >= 0
                        ? '+'
                        : ''}
                      {(coin.price_change_percentage_24h || 0).toFixed(2)}%
                      {' '}in 24h
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p>Market information is loading. Open the Market tab for details.</p>
            )}

            <button
              className="secondary"
              onClick={() => setPage('Market')}
            >
              View full market
            </button>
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

            {message && (
              <p className="notice" role="status">{message}</p>
            )}
          </article>

          <p className="notice">
            Demonstration only. Market information is informational.
            No real financial transactions or investment services
            are enabled.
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

        <h2>
          {mode === 'login' ? 'Welcome back' : 'Create your account'}
        </h2>

        <form onSubmit={authenticate}>
          {mode === 'register' && (
            <label>
              Full name
              <input
                value={name}
                onChange={(event) => setName(event.target.value)}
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
              onChange={(event) => setEmail(event.target.value)}
              placeholder="Your email address"
              required
            />
          </label>

          <label>
            Password
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="At least 8 characters"
              minLength={8}
              required
            />
          </label>

          {message && (
            <p className="notice" role="status">{message}</p>
          )}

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
