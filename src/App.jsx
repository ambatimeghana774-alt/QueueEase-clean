import React, { useEffect, useMemo, useState } from 'react';

const COUNTERS = ['Canteen', 'Computer Lab', 'College Office'];
const STORAGE_KEY = 'queueease-campus-data-v1';

function createInitialQueues() {
  return Object.fromEntries(
    COUNTERS.map((counter) => [counter, { nextNumber: 1, tokens: [] }])
  );
}

function loadQueues() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (COUNTERS.every((counter) => parsed[counter]?.tokens && Number.isInteger(parsed[counter]?.nextNumber))) {
        return parsed;
      }
    }
  } catch (error) {
    console.warn('QueueEase could not read saved data:', error);
  }
  return createInitialQueues();
}

function counterPrefix(counter) {
  if (counter === 'Canteen') return 'C';
  if (counter === 'Computer Lab') return 'L';
  return 'O';
}

function formatToken(counter, number) {
  return `${counterPrefix(counter)}-${String(number).padStart(3, '0')}`;
}

function App() {
  const [queues, setQueues] = useState(loadQueues);
  const [selectedCounter, setSelectedCounter] = useState(COUNTERS[0]);
  const [studentName, setStudentName] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(queues));
    } catch (error) {
      console.warn('QueueEase could not save data:', error);
    }
  }, [queues]);

  const currentQueue = queues[selectedCounter];
  const waitingTokens = currentQueue.tokens.filter((token) => token.status === 'Waiting');
  const servingToken = currentQueue.tokens.find((token) => token.status === 'Serving');
  const completedCount = currentQueue.tokens.filter((token) => token.status === 'Completed').length;
  const campusWaiting = useMemo(
    () => COUNTERS.reduce((total, counter) => total + queues[counter].tokens.filter((token) => token.status === 'Waiting').length, 0),
    [queues]
  );
  const estimatedMinutes = waitingTokens.length * 3;

  function handleGenerate(event) {
    event.preventDefault();
    const name = studentName.trim() || 'Student';
    const number = currentQueue.nextNumber;
    const newToken = {
      id: `${selectedCounter}-${number}-${Date.now()}`,
      number,
      name,
      counter: selectedCounter,
      status: 'Waiting',
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setQueues((previous) => ({
      ...previous,
      [selectedCounter]: {
        nextNumber: number + 1,
        tokens: [...previous[selectedCounter].tokens, newToken]
      }
    }));
    setStudentName('');
    setNotice(`Token ${formatToken(selectedCounter, number)} generated for ${name}.`);
  }

  function handleCallNext() {
    if (servingToken) {
      setNotice(`Please complete ${formatToken(selectedCounter, servingToken.number)} before calling the next token.`);
      return;
    }
    const nextToken = waitingTokens[0];
    if (!nextToken) {
      setNotice('There are no waiting students at this counter.');
      return;
    }
    setQueues((previous) => ({
      ...previous,
      [selectedCounter]: {
        ...previous[selectedCounter],
        tokens: previous[selectedCounter].tokens.map((token) =>
          token.id === nextToken.id ? { ...token, status: 'Serving' } : token
        )
      }
    }));
    setNotice(`Now serving ${formatToken(selectedCounter, nextToken.number)}.`);
  }

  function handleComplete() {
    if (!servingToken) {
      setNotice('There is no active token to complete.');
      return;
    }
    setQueues((previous) => ({
      ...previous,
      [selectedCounter]: {
        ...previous[selectedCounter],
        tokens: previous[selectedCounter].tokens.map((token) =>
          token.id === servingToken.id ? { ...token, status: 'Completed' } : token
        )
      }
    }));
    setNotice(`${formatToken(selectedCounter, servingToken.number)} completed.`);
  }

  function handleReset() {
    const confirmed = window.confirm(`Reset the ${selectedCounter} queue? This removes its tokens.`);
    if (!confirmed) return;
    setQueues((previous) => ({
      ...previous,
      [selectedCounter]: { nextNumber: 1, tokens: [] }
    }));
    setNotice(`${selectedCounter} queue reset.`);
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand-row">
          <div className="brand-logo">Q</div>
          <div><strong>QueueEase</strong><span>SMART CAMPUS</span></div>
        </div>
        <p className="side-caption">WORKSPACE</p>
        <div className="sidebar-link selected-link">▦ <span>Queue dashboard</span></div>
        <p className="side-caption">SERVICE COUNTERS</p>
        <div className="counter-list">
          {COUNTERS.map((counter, index) => {
            const count = queues[counter].tokens.filter((token) => token.status === 'Waiting').length;
            return (
              <button
                type="button"
                key={counter}
                className={`counter-button ${selectedCounter === counter ? 'active-counter' : ''}`}
                onClick={() => { setSelectedCounter(counter); setNotice(''); }}
              >
                <span className="counter-emoji">{['☕', '⌘', '▤'][index]}</span>
                <span>{counter}</span>
                <b>{count}</b>
              </button>
            );
          })}
        </div>
        <div className="sidebar-bottom"><span className="online-dot" /> Demo mode · Saved in this browser</div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="breadcrumb">Campus services <span>/</span> <strong>Queue dashboard</strong></div>
          <div className="user-chip"><div className="user-avatar">ST</div><div><strong>Student / Staff</strong><small>Campus user</small></div></div>
        </header>

        <section className="page-heading">
          <div><p className="eyebrow">FRICTIONLESS CAMPUS SERVICES</p><h1>Queue dashboard</h1><p className="subtitle">Skip the line. Track your turn. Make campus time count.</p></div>
          <div className="date-chip">◷ &nbsp; {new Date().toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}</div>
        </section>

        <section className="stats-grid">
          <article className="stat-card"><div className="stat-heading">People waiting <span className="stat-symbol purple">♧</span></div><div className="stat-value">{waitingTokens.length}<small> students</small></div><p>At {selectedCounter.toLowerCase()}</p></article>
          <article className="stat-card"><div className="stat-heading">Now serving <span className="stat-symbol green">↗</span></div><div className="stat-value token-stat">{servingToken ? formatToken(selectedCounter, servingToken.number) : '—'}</div><p>Current active token</p></article>
          <article className="stat-card"><div className="stat-heading">Estimated wait <span className="stat-symbol orange">◷</span></div><div className="stat-value">{estimatedMinutes}<small> min</small></div><p>Approx. 3 min per person</p></article>
          <article className="stat-card"><div className="stat-heading">Campus queue <span className="stat-symbol blue">♙</span></div><div className="stat-value">{campusWaiting}<small> total</small></div><p>Across all service counters</p></article>
        </section>

        <section className="feature-grid">
          <article className="panel generate-panel">
            <div className="panel-heading"><div><h2>Get your token</h2><p>Join the queue in just a few seconds.</p></div><span className="live-label"><i /> LIVE</span></div>
            <form className="token-form" onSubmit={handleGenerate}>
              <label htmlFor="service-counter">Choose a service counter</label>
              <select id="service-counter" value={selectedCounter} onChange={(event) => { setSelectedCounter(event.target.value); setNotice(''); }}>
                {COUNTERS.map((counter) => <option key={counter} value={counter}>{counter}</option>)}
              </select>
              <label htmlFor="student-name">Your name <span>(optional)</span></label>
              <input id="student-name" value={studentName} onChange={(event) => setStudentName(event.target.value)} placeholder="Enter your name" maxLength={40} />
              <button className="primary-button" type="submit">Generate my token <span>→</span></button>
            </form>
            <div className="tip-card"><span>✦</span><div><strong>Quick tip</strong><p>Keep your token number handy. Watch the dashboard to know when it is your turn.</p></div></div>
          </article>

          <article className="panel status-panel">
            <div className="panel-heading"><div><h2>Current status</h2><p>{selectedCounter} counter</p></div><span className="active-label"><i /> Active</span></div>
            <div className="serving-card"><span>NOW SERVING</span><strong>{servingToken ? formatToken(selectedCounter, servingToken.number) : '— — —'}</strong><p>{servingToken ? servingToken.name : 'No active token'}</p></div>
            <div className="progress-section"><div className="progress-heading"><span>Queue progress</span><b>{completedCount} completed</b></div><div className="progress-track"><div style={{ width: `${currentQueue.tokens.length ? (completedCount / currentQueue.tokens.length) * 100 : 0}%` }} /></div><small>{waitingTokens.length} people waiting</small></div>
          </article>
        </section>

        <section className="panel queue-panel">
          <div className="panel-heading queue-panel-heading"><div><h2>Queue management</h2><p>Manage tokens for the selected counter.</p></div><div className="action-buttons"><button className="secondary-button" type="button" onClick={handleReset}>Reset queue</button><button className="primary-button compact-button" type="button" onClick={handleCallNext}>Call next token <span>→</span></button><button className="secondary-button" type="button" onClick={handleComplete} disabled={!servingToken}>Complete</button></div></div>
          <div className="table-scroll"><table><thead><tr><th>TOKEN</th><th>STUDENT</th><th>ISSUED AT</th><th>STATUS</th></tr></thead><tbody>
            {currentQueue.tokens.length === 0 ? (
              <tr><td colSpan={4} className="empty-cell"><div className="empty-symbol">⌁</div><strong>No tokens yet</strong><span>Generate the first token to start this queue.</span></td></tr>
            ) : [...currentQueue.tokens].reverse().map((token) => (
              <tr key={token.id}><td><strong className="token-code">{formatToken(selectedCounter, token.number)}</strong></td><td>{token.name}</td><td>{token.createdAt}</td><td><span className={`status-badge status-${token.status.toLowerCase()}`}>{token.status}</span></td></tr>
            ))}
          </tbody></table></div>
        </section>

        {notice && <div className="notice" role="status"><span>✓</span><p>{notice}</p><button type="button" aria-label="Dismiss notice" onClick={() => setNotice('')}>×</button></div>}
        <footer className="page-footer">QueueEase <span>·</span> Smart Campus Token Management <span>·</span> React JS mini project</footer>
      </main>
    </div>
  );
}
export default App;