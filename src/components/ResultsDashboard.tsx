'use client';
import { Shield, Tag, FileSearch, AlertTriangle, CheckCircle, RotateCcw } from 'lucide-react';
import type { AuditResult } from '@/lib/azure-storage';

const CATEGORY_COLORS: Record<string, { bg: string; border: string; text: string; emoji: string }> = {
  Invoice: { bg: 'var(--info-bg)', border: 'var(--info)', text: 'var(--info)', emoji: '🧾' },
  Legal: { bg: 'var(--danger-bg)', border: 'var(--danger)', text: 'var(--danger)', emoji: '⚖️' },
  Resume: { bg: 'var(--success-bg)', border: 'var(--success)', text: 'var(--success)', emoji: '📋' },
  Report: { bg: 'var(--accent-glow)', border: 'var(--accent)', text: 'var(--accent)', emoji: '📊' },
  Contract: { bg: 'var(--danger-bg)', border: 'var(--danger)', text: 'var(--danger)', emoji: '📝' },
  Medical: { bg: 'var(--success-bg)', border: 'var(--success)', text: 'var(--success)', emoji: '🏥' },
  Financial: { bg: 'var(--info-bg)', border: 'var(--info)', text: 'var(--info)', emoji: '💰' },
  Other: { bg: 'var(--bg-secondary)', border: 'var(--border)', text: 'var(--text-muted)', emoji: '📄' },
};

interface ResultsDashboardProps {
  result: AuditResult;
  onReset: () => void;
}

export default function ResultsDashboard({ result, onReset }: ResultsDashboardProps) {
  const category = CATEGORY_COLORS[result.category] ?? CATEGORY_COLORS.Other;
  const hasPii = result.sensitive_data?.found;
  const allPii = [
    ...(result.sensitive_data?.emails || []),
    ...(result.sensitive_data?.phones || []),
  ];

  const confidence = result.confidence ?? 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      {/* Header */}
      <div className="animate-slide-up" style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '16px 20px',
        background: 'var(--success-bg)',
        border: '1px solid var(--success)',
        borderRadius: '12px',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <CheckCircle size={18} style={{ color: 'var(--success)' }} />
          <span style={{ fontSize: '14px', fontWeight: 600, color: 'var(--success)' }}>
            Analysis Complete
          </span>
          {result.file_name && (
            <span style={{
              fontSize: '12px',
              fontFamily: 'var(--font-mono)',
              color: 'var(--text-muted)',
              marginLeft: '4px',
            }}>
              — {result.file_name}
            </span>
          )}
        </div>
        <button
          onClick={onReset}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            fontSize: '12px',
            color: 'var(--text-muted)',
            background: 'var(--bg-card)',
            border: '1px solid var(--border)',
            borderRadius: '8px',
            padding: '6px 12px',
            cursor: 'pointer',
            transition: 'all 0.2s ease',
            fontFamily: 'var(--font-sans)',
          }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLButtonElement).style.borderColor = 'var(--accent)';
            (e.currentTarget as HTMLButtonElement).style.color = 'var(--accent)';
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLButtonElement).style.borderColor = 'var(--border)';
            (e.currentTarget as HTMLButtonElement).style.color = 'var(--text-muted)';
          }}
        >
          <RotateCcw size={12} />
          New Upload
        </button>
      </div>

      {/* Top row: Category + Confidence */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
        {/* Category Badge */}
        <div className="animate-slide-up animate-slide-up-delay-1 card" style={{ padding: '16px 20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
            <Tag size={14} style={{ color: 'var(--text-muted)' }} />
            <span style={{ fontSize: '11px', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              Category
            </span>
          </div>
          <span style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            fontSize: '15px',
            fontWeight: 600,
            color: category.text,
            background: category.bg,
            border: `1px solid ${category.border}`,
            borderRadius: '8px',
            padding: '6px 12px',
          }}>
            {category.emoji} {result.category}
          </span>
        </div>

        {/* Confidence */}
        <div className="animate-slide-up animate-slide-up-delay-1 card" style={{ padding: '16px 20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
            <FileSearch size={14} style={{ color: 'var(--text-muted)' }} />
            <span style={{ fontSize: '11px', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              Confidence
            </span>
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '4px', marginBottom: '8px' }}>
              <span style={{ fontSize: '24px', fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'var(--font-display)' }}>
                {confidence}
              </span>
              <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>/ 100</span>
            </div>
            <div style={{ height: 4, borderRadius: 2, background: 'var(--border)', overflow: 'hidden' }}>
              <div style={{
                height: '100%',
                width: `${confidence}%`,
                background: confidence > 80 ? 'var(--success)' : confidence > 60 ? 'var(--accent)' : 'var(--danger)',
                borderRadius: 2,
                transition: 'width 0.8s cubic-bezier(0.22, 1, 0.36, 1)',
              }} />
            </div>
          </div>
        </div>
      </div>

      {/* Executive Summary */}
      <div className="animate-slide-up animate-slide-up-delay-2 card" style={{ padding: '20px 24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
          <div style={{
            width: 28, height: 28, borderRadius: '7px',
            background: 'var(--accent-dim)',
            border: '1px solid var(--accent)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <span style={{ fontSize: '13px' }}>✦</span>
          </div>
          <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)' }}>
            Executive Summary
          </span>
        </div>
        <p style={{
          fontSize: '14px',
          lineHeight: 1.75,
          color: 'var(--text-secondary)',
          fontFamily: 'var(--font-sans)',
        }}>
          {result.summary}
        </p>
      </div>

      {/* PII Detector */}
      <div className="animate-slide-up animate-slide-up-delay-3 card" style={{ padding: '20px 24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
          <div style={{
            width: 28, height: 28, borderRadius: '7px',
            background: hasPii ? 'var(--danger-bg)' : 'var(--success-bg)',
            border: `1px solid ${hasPii ? 'var(--danger)' : 'var(--success)'}`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <Shield size={13} style={{ color: hasPii ? 'var(--danger)' : 'var(--success)' }} />
          </div>
          <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)' }}>
            PII Detector
          </span>
          <span style={{
            marginLeft: 'auto',
            fontSize: '11px',
            fontFamily: 'var(--font-mono)',
            color: hasPii ? 'var(--danger)' : 'var(--success)',
            background: hasPii ? 'var(--danger-bg)' : 'var(--success-bg)',
            border: `1px solid ${hasPii ? 'var(--danger)' : 'var(--success)'}`,
            borderRadius: '4px',
            padding: '2px 8px',
          }}>
            {hasPii ? `${allPii.length} FOUND` : 'CLEAN'}
          </span>
        </div>

        {hasPii ? (
          <div>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              marginBottom: '12px',
              fontSize: '13px',
              color: 'var(--danger)',
            }}>
              <AlertTriangle size={13} />
              Sensitive data detected. Review before sharing.
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {result.sensitive_data.emails.map((email, i) => (
                <div key={i} style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '8px 12px',
                  borderRadius: '6px',
                  background: 'var(--bg-secondary)',
                  border: '1px solid var(--border-subtle)',
                }}>
                  <span style={{ fontSize: '11px', fontFamily: 'var(--font-mono)', color: 'var(--info)', flexShrink: 0 }}>
                    EMAIL
                  </span>
                  <span style={{ fontSize: '13px', fontFamily: 'var(--font-mono)', color: 'var(--text-primary)' }}>
                    {email}
                  </span>
                </div>
              ))}
              {result.sensitive_data.phones.map((phone, i) => (
                <div key={i} style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '8px 12px',
                  borderRadius: '6px',
                  background: 'var(--bg-secondary)',
                  border: '1px solid var(--border-subtle)',
                }}>
                  <span style={{ fontSize: '11px', fontFamily: 'var(--font-mono)', color: 'var(--accent)', flexShrink: 0 }}>
                    PHONE
                  </span>
                  <span style={{ fontSize: '13px', fontFamily: 'var(--font-mono)', color: 'var(--text-primary)' }}>
                    {phone}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--success)', fontSize: '13px' }}>
            <CheckCircle size={14} />
            No emails, phone numbers, or sensitive identifiers found.
          </div>
        )}
      </div>

      {/* Timestamp */}
      {result.processed_at && (
        <p className="animate-slide-up animate-slide-up-delay-4" style={{
          fontSize: '11px',
          fontFamily: 'var(--font-mono)',
          color: 'var(--text-muted)',
          textAlign: 'right',
        }}>
          Processed {new Date(result.processed_at).toLocaleString()}
        </p>
      )}
    </div>
  );
}
