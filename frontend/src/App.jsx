
import { useEffect, useMemo, useState } from 'react';
import JSZip from 'jszip';
import './App.css';

const API_URL = 'https://webgenius-ai.noconfig.online';

function createHtmlDocument(html, css = '', javascript = '') {
  const source = html || '<h1>Your website is ready!</h1>';

  const style = `<style>${css}</style>`;
  const script = `<script>${javascript}<\/script>`;

  if (/<html[\s>]/i.test(source)) {
    let doc = source;

    if (/<\/head>/i.test(doc)) {
      doc = doc.replace(/<\/head>/i, `${style}</head>`);
    } else {
      doc = doc.replace(/<html[^>]*>/i, (match) => `${match}<head>${style}</head>`);
    }

    if (/<\/body>/i.test(doc)) {
      doc = doc.replace(/<\/body>/i, `${script}</body>`);
    } else {
      doc += script;
    }

    return doc;
  }

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
${style}
</head>
<body>
${source}
${script}
</body>
</html>`;
}

function App() {
  const [prompt, setPrompt] = useState('');
  const [editPrompt, setEditPrompt] = useState('');
  const [result, setResult] = useState(null);
  const [websiteCode, setWebsiteCode] = useState(null);
  const [selectedPage, setSelectedPage] = useState('Home');
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState('');

  const pageFiles = websiteCode?.page_files || [];

  const pages = useMemo(() => [
    {
      page_name: 'Home',
      file_name: 'index.html',
      html_code: websiteCode?.html || ''
    },
    ...pageFiles
  ], [websiteCode, pageFiles]);

  const currentPage =
    pages.find((page) => page.page_name === selectedPage) || pages[0];

  const previewDocument = useMemo(() => {
    if (!websiteCode || !currentPage) return '';

    return createHtmlDocument(
      currentPage.html_code,
      websiteCode.css,
      websiteCode.javascript
    );
  }, [websiteCode, currentPage]);

  useEffect(() => {
    if (!pages.some((page) => page.page_name === selectedPage)) {
      setSelectedPage('Home');
    }
  }, [pages, selectedPage]);

  async function generateWebsite() {
    if (prompt.trim().length < 10) {
      setError('Please enter at least 10 characters.');
      return;
    }

    setLoading(true);
    setError('');
    setResult(null);
    setWebsiteCode(null);

    try {
      const response = await fetch(`${API_URL}/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: prompt.trim() })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || 'Website generation failed.');
      }

      if (!data.website_code) {
        throw new Error('No website code received from backend.');
      }

      setResult(data.website_plan || null);
      setWebsiteCode(data.website_code);
      setSelectedPage('Home');
    } catch (err) {
      setError(err.message || 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  }

  async function editWebsite() {
    if (editPrompt.trim().length < 3) {
      setError('Please describe the changes you want.');
      return;
    }

    setEditing(true);
    setError('');

    try {
      const response = await fetch(`${API_URL}/edit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: prompt.trim(),
          edit_prompt: editPrompt.trim()
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || 'Website editing failed.');
      }

      if (!data.website_code) {
        throw new Error('No updated website code received.');
      }

      setResult(data.website_plan || null);
      setWebsiteCode(data.website_code);
      setSelectedPage('Home');
      setEditPrompt('');
    } catch (err) {
      setError(err.message || 'Something went wrong.');
    } finally {
      setEditing(false);
    }
  }

  async function downloadWebsiteZip() {
    if (!websiteCode) return;

    try {
      const zip = new JSZip();

      zip.file('index.html', createHtmlDocument(
        websiteCode.html,
        websiteCode.css,
        websiteCode.javascript
      ));

      pageFiles.forEach((page) => {
        const name = page.file_name ||
          `${page.page_name.toLowerCase()}.html`;

        zip.file(name, createHtmlDocument(
          page.html_code,
          websiteCode.css,
          websiteCode.javascript
        ));
      });

      zip.file('style.css', websiteCode.css || '');
      zip.file('script.js', websiteCode.javascript || '');

      const blob = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');

      link.href = url;
      link.download = 'webgenius-website.zip';
      document.body.appendChild(link);
      link.click();
      link.remove();

      URL.revokeObjectURL(url);
    } catch (err) {
      setError('ZIP download failed: ' + err.message);
    }
  }

  return (
    <div className="app">
      <header className="navbar">
        <div className="brand">
          <span className="brand-icon">✦</span>
          WebGenius <span className="brand-ai">AI</span>
        </div>
        <span className="nav-caption">Your AI Website Builder</span>
      </header>

      <main className="main-container">
        <section className="hero">
          <div className="hero-badge">✦ AI POWERED WEBSITE BUILDER</div>
          <h1>Bring Your Ideas<br /><span>To Life.</span></h1>
          <p>
            Describe your dream website. Let AI turn your idea
            into a beautiful website.
          </p>

          <div className="generator-card">
            <label htmlFor="website-prompt">Describe your website</label>

            <textarea
              id="website-prompt"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Example: Create a modern business website with Home, About, Services and Contact pages..."
              rows={5}
            />

            <div className="generator-footer">
              <span>✦ Powered by AI</span>
              <button
                className="primary-button"
                onClick={generateWebsite}
                disabled={loading}
              >
                {loading ? 'Generating...' : 'Generate Website →'}
              </button>
            </div>
          </div>

          {error && <div className="error-message">{error}</div>}
        </section>

        {result && (
          <section className="result-card">
            <div>
              <span className="success-label">✓ WEBSITE GENERATED</span>
              <h2>{result.website_name || 'Your Website'}</h2>
              <p>{result.seo_description || 'Your website is ready.'}</p>
            </div>

            {result.features?.length > 0 && (
              <div className="features">
                {result.features.map((feature, index) => (
                  <span key={index}>{feature}</span>
                ))}
              </div>
            )}
          </section>
        )}

        {websiteCode && (
          <section className="workspace">
            <div className="workspace-heading">
              <div>
                <span className="section-eyebrow">YOUR CREATION</span>
                <h2>Website Preview</h2>
                <p>Switch between pages to preview your website.</p>
              </div>

              <button className="download-button" onClick={downloadWebsiteZip}>
                ↓ Download ZIP
              </button>
            </div>

            <div className="preview-window">
              <div className="preview-toolbar">
                <div className="window-dots">
                  <i /><i /><i />
                </div>
                <span>Live Preview</span>
                <span className="live-label">● LIVE</span>
              </div>

              <div className="page-tabs">
                {pages.map((page) => (
                  <button
                    key={page.file_name || page.page_name}
                    className={
                      selectedPage === page.page_name
                        ? 'page-tab active'
                        : 'page-tab'
                    }
                    onClick={() => setSelectedPage(page.page_name)}
                  >
                    {page.page_name}
                  </button>
                ))}
              </div>

              <iframe
                title="Generated Website Preview"
                className="website-iframe"
                srcDoc={previewDocument}
                sandbox="allow-scripts"
              />
            </div>

            <div className="edit-card">
              <div>
                <span className="section-eyebrow">MAKE IT YOURS</span>
                <h2>Want to change something?</h2>
                <p>Tell AI what you would like to improve.</p>
              </div>

              <textarea
                value={editPrompt}
                onChange={(e) => setEditPrompt(e.target.value)}
                placeholder="Example: Change the colors to purple and add a pricing section..."
                rows={3}
              />

              <button
                className="primary-button"
                onClick={editWebsite}
                disabled={editing}
              >
                {editing ? 'Updating...' : '✦ Apply Changes'}
              </button>
            </div>
          </section>
        )}

        <footer className="footer">
          <div className="brand">
            <span className="brand-icon">✦</span>
            WebGenius <span className="brand-ai">AI</span>
          </div>
          <p>Turn your imagination into a website.</p>
        </footer>
      </main>
    </div>
  );
}

export default App;
