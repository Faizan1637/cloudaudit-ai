'use client';
import { useState } from 'react';
import { Zap, Github, ExternalLink } from 'lucide-react';
import ThemeToggle from '@/components/ThemeToggle';
import DropZone from '@/components/DropZone';
import StatusTracker, { Stage } from '@/components/StatusTracker';
import ResultsDashboard from '@/components/ResultsDashboard';
import { getSasToken, uploadToBlobStorage, pollForResult, AuditResult } from '@/lib/azure-storage';

export default function Home() {
  const [stage, setStage] = useState<Stage>('idle');
  const [uploadProgress, setUploadProgress] = useState(0);
  const [fileName, setFileName] = useState<string>('');
  const [result, setResult] = useState<AuditResult | null>(null);
  const [error, setError] = useState<string>('');

  const handleFileSelect = async (file: File) => {
    setFileName(file.name);
    setError('');
    setResult(null);
    setUploadProgress(0);

    try {
      // ── Phase 1: Get a secure SAS token from our Azure Function ──
      setStage('uploading');
      const sasData = await getSasToken(file.name, file.type);

      // ── Phase 2: Upload file directly to Azure Blob Storage ──
      await uploadToBlobStorage(file, sasData, (pct) => setUploadProgress(pct));

      // ── Phase 3: Poll for the AI result ──
      setStage('processing');
      const auditResult = await pollForResult(sasData.blobName);

      // ── Phase 4: Done! ──
      setResult(auditResult);
      setStage('complete');

    } catch (err) {
      const message = err instanceof Error ? err.message : 'An unexpected error occurred.';
      setError(message);
      setStage('error');
    }
  };

  const handleReset = () => {
    setStage('idle');
    setResult(null);
    setError('');
    setFileName('');
    setUploadProgress(0);
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'var(--bg-primary)',
      display: 'flex',
      flexDirection: 'column',
    }}>
      {/* ── Navbar ── */}
      <nav style={{
        position: 'sticky',
        top: 0,
        zIndex: 50,
        borderBottom: '1px solid var(--border-subtle)',
        background: 'var(--bg-primary)',
        backdropFilter: 'blur(8px)',
      }}>
        <div style={{
          maxWidth: '1100px',
          margin: '0 auto',
          padding: '0 24px',
          height: '60px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}>
          {/* Logo */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{
              width: 32, height: 32, borderRadius: '8px',
              background: 'var(--accent-glow)',
              border: '1px solid var(--accent)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <Zap size={15} style={{ color: 'var(--accent)' }} />
            </div>
            <span style={{
              fontFamily: 'var(--font-display)',
              fontSize: '18px',
              color: 'var(--text-primary)',
              letterSpacing: '-0.01em',
            }}>
              CloudAudit <span style={{ color: 'var(--accent)', fontStyle: 'italic' }}>AI</span>
            </span>
          </div>

          {/* Right controls */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: 'flex', alignItems: 'center', gap: '6px',
                fontSize: '12px',
                color: 'var(--text-muted)',
                textDecoration: 'none',
                padding: '6px 10px',
                borderRadius: '7px',
                border: '1px solid var(--border)',
                background: 'var(--bg-secondary)',
                transition: 'all 0.2s ease',
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLAnchorElement).style.borderColor = 'var(--accent)';
                (e.currentTarget as HTMLAnchorElement).style.color = 'var(--accent)';
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLAnchorElement).style.borderColor = 'var(--border)';
                (e.currentTarget as HTMLAnchorElement).style.color = 'var(--text-muted)';
              }}
            >
              <Github size={13} />
              <span>Source</span>
            </a>
            <ThemeToggle />
          </div>
        </div>
      </nav>

      {/* ── Main content ── */}
      <main style={{
        flex: 1,
        maxWidth: '760px',
        width: '100%',
        margin: '0 auto',
        padding: '48px 24px 80px',
      }}>
        {/* Hero */}
        <div style={{ textAlign: 'center', marginBottom: '48px' }}>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            fontSize: '11px',
            fontFamily: 'var(--font-mono)',
            color: 'var(--accent)',
            background: 'var(--accent-dim)',
            border: '1px solid var(--accent)',
            borderRadius: '100px',
            padding: '4px 12px',
            marginBottom: '20px',
            textTransform: 'uppercase',
            letterSpacing: '0.1em',
          }}>
            <Zap size={10} />
            Powered by Gemini 1.5 Flash + Azure
          </div>

          <h1 style={{
            fontFamily: 'var(--font-display)',
            fontSize: 'clamp(32px, 5vw, 52px)',
            lineHeight: 1.1,
            color: 'var(--text-primary)',
            marginBottom: '16px',
            letterSpacing: '-0.02em',
          }}>
            Document Intelligence,{' '}
            <span style={{ color: 'var(--accent)', fontStyle: 'italic' }}>Instant</span>
          </h1>

          <p style={{
            fontSize: '16px',
            lineHeight: 1.65,
            color: 'var(--text-secondary)',
            maxWidth: '520px',
            margin: '0 auto',
          }}>
            Upload any PDF or image. Our AI pipeline extracts a summary, detects
            sensitive data, and classifies your document — in seconds.
          </p>
        </div>

        {/* Feature pills */}
        <div style={{
          display: 'flex',
          justifyContent: 'center',
          gap: '8px',
          flexWrap: 'wrap',
          marginBottom: '40px',
        }}>
          {[
            { icon: '✦', label: 'Executive Summary' },
            { icon: '🛡', label: 'PII Detection' },
            { icon: '🏷', label: 'Auto-Classification' },
            { icon: '☁', label: 'Azure Serverless' },
          ].map((feat) => (
            <div key={feat.label} style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '12px',
              color: 'var(--text-secondary)',
              background: 'var(--bg-card)',
              border: '1px solid var(--border-subtle)',
              borderRadius: '100px',
              padding: '5px 12px',
            }}>
              <span>{feat.icon}</span>
              {feat.label}
            </div>
          ))}
        </div>

        {/* Upload card */}
        {stage !== 'complete' && (
          <div className="card" style={{ padding: '28px', marginBottom: '20px' }}>
            <div style={{ marginBottom: '20px' }}>
              <h2 style={{
                fontSize: '15px',
                fontWeight: 600,
                color: 'var(--text-primary)',
                marginBottom: '4px',
              }}>
                Upload Document
              </h2>
              <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
                Your file is uploaded securely via Azure SAS token — your storage key is never exposed.
              </p>
            </div>

            <DropZone
              onFileSelect={handleFileSelect}
              disabled={stage === 'uploading' || stage === 'processing'}
            />
          </div>
        )}

        {/* Status tracker */}
        {stage !== 'idle' && stage !== 'complete' && (
          <div style={{ marginBottom: '20px' }}>
            <StatusTracker
              stage={stage}
              uploadProgress={uploadProgress}
              fileName={fileName}
              error={error}
            />
          </div>
        )}

        {/* Error retry */}
        {stage === 'error' && (
          <button
            onClick={handleReset}
            style={{
              width: '100%',
              padding: '12px',
              borderRadius: '10px',
              border: '1px solid var(--border)',
              background: 'var(--bg-card)',
              color: 'var(--text-secondary)',
              fontSize: '14px',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              fontFamily: 'var(--font-sans)',
              marginTop: '12px',
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLButtonElement).style.borderColor = 'var(--accent)';
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLButtonElement).style.borderColor = 'var(--border)';
            }}
          >
            Try Again
          </button>
        )}

        {/* Results */}
        {stage === 'complete' && result && (
          <ResultsDashboard result={result} onReset={handleReset} />
        )}
      </main>

      {/* ── Footer ── */}
      <footer style={{
        borderTop: '1px solid var(--border-subtle)',
        padding: '20px 24px',
        textAlign: 'center',
      }}>
        <p style={{ fontSize: '12px', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
          Built with Next.js · Azure Functions · Gemini AI
          <a
            href="https://vercel.com"
            target="_blank"
            rel="noopener noreferrer"
            style={{ color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: '3px', textDecoration: 'none' }}
            onMouseEnter={(e) => (e.currentTarget as HTMLAnchorElement).style.color = 'var(--accent)'}
            onMouseLeave={(e) => (e.currentTarget as HTMLAnchorElement).style.color = 'var(--text-muted)'}
          >
            · Deployed on Vercel <ExternalLink size={10} />
          </a>
        </p>
      </footer>
    </div>
  );
}
