import { useState } from 'react';
import './App.css';

const SERVICES = [
  { label: 'Node.js API',    slug: 'vanitum-test-node',   color: '#68a063' },
  { label: 'Spring Boot API', slug: 'vanitum-test-spring', color: '#6db33f' },
  { label: 'Python API',     slug: 'vanitum-test-python',  color: '#3776ab' },
];

function ServiceCard({ svc }) {
  const [url, setUrl]       = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError]   = useState(null);

  async function probe(path) {
    if (!url) return;
    setLoading(true); setError(null); setResult(null);
    try {
      const r = await fetch(url.replace(/\/$/, '') + path);
      const data = await r.json();
      setResult(data);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  const [callSlug, setCallSlug] = useState('');

  return (
    <div className="card">
      <div className="card-header" style={{ borderColor: svc.color }}>
        <span className="dot" style={{ background: svc.color }}></span>
        <strong>{svc.label}</strong>
        <code className="slug">{svc.slug}</code>
      </div>

      <div className="card-body">
        <div className="row">
          <input
            className="url-input"
            placeholder={`https://${svc.slug}.yourdomain.com`}
            value={url}
            onChange={e => setUrl(e.target.value)}
          />
        </div>

        <div className="btn-row">
          <button onClick={() => probe('/health')} disabled={!url || loading}>
            /health
          </button>
          <button onClick={() => probe('/env')} disabled={!url || loading}>
            /env
          </button>
          <div className="call-row">
            <input
              className="slug-input"
              placeholder="target-slug"
              value={callSlug}
              onChange={e => setCallSlug(e.target.value)}
            />
            <button
              onClick={() => probe(`/call/${callSlug}`)}
              disabled={!url || !callSlug || loading}>
              /call
            </button>
          </div>
        </div>

        {loading && <p className="status loading">Fetching...</p>}
        {error   && <p className="status error">{error}</p>}
        {result  && (
          <pre className="result">{JSON.stringify(result, null, 2)}</pre>
        )}
      </div>
    </div>
  );
}

export default function App() {
  return (
    <div className="shell">
      <header className="top-bar">
        <h1>Vanitum Test Suite</h1>
        <p>Enter each service's public URL and probe its endpoints to verify the platform.</p>
      </header>

      <main className="grid">
        {SERVICES.map(s => <ServiceCard key={s.slug} svc={s} />)}
      </main>

      <section className="guide">
        <h2>How to test inter-service communication</h2>
        <ol>
          <li>Deploy all three API services on Vanitum.</li>
          <li>On each app's Manage page, link the other two services.</li>
          <li>Redeploy after linking so the <code>*_INTERNAL_URL</code> env vars are injected.</li>
          <li>Use <strong>/call/[slug]</strong> — e.g. <code>/call/vanitum-test-python</code> — to
            make one service call another internally and return the result.</li>
          <li>Use <strong>/chain/[slug1]/[slug2]</strong> to test a two-hop chain:
            this service calls slug1, which calls slug2.</li>
        </ol>
      </section>
    </div>
  );
}
