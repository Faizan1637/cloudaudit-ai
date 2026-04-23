'use client';
import { Check, Loader2, Clock } from 'lucide-react';

export type Stage = 'idle' | 'uploading' | 'processing' | 'complete' | 'error';

interface StatusTrackerProps {
  stage: Stage;
  uploadProgress: number;
  fileName?: string;
  error?: string;
}

const STEPS = [
  { id: 'upload', label: 'Upload', stages: ['uploading', 'processing', 'complete'] as Stage[] },
  { id: 'process', label: 'AI Processing', stages: ['processing', 'complete'] as Stage[] },
  { id: 'complete', label: 'Complete', stages: ['complete'] as Stage[] },
];

export default function StatusTracker({ stage, uploadProgress, fileName, error }: StatusTrackerProps) {
  if (stage === 'idle') return null;

  const getStepState = (stepStages: Stage[]) => {
    if (stage === 'error') return 'error';
    if (stepStages.includes(stage)) return 'active';
    // Check if this step is done (a later stage is active)
    const stageOrder: Stage[] = ['idle', 'uploading', 'processing', 'complete'];
    const currentIdx = stageOrder.indexOf(stage);
    const stepIdx = stageOrder.indexOf(stepStages[stepStages.length - 1]);
    return currentIdx > stepIdx ? 'done' : 'pending';
  };

  const statusMessage = {
    uploading: `Uploading${uploadProgress > 0 ? ` — ${uploadProgress}%` : ''}…`,
    processing: 'Gemini AI is reading your document…',
    complete: 'Analysis complete!',
    error: error || 'Something went wrong.',
    idle: '',
  }[stage];

  const statusColor = {
    uploading: 'var(--info)',
    processing: 'var(--accent)',
    complete: 'var(--success)',
    error: 'var(--danger)',
    idle: 'var(--text-muted)',
  }[stage];

  return (
    <div className="animate-slide-up" style={{
      background: 'var(--bg-card)',
      border: '1px solid var(--border)',
      borderRadius: '12px',
      padding: '20px 24px',
      boxShadow: 'var(--shadow)',
    }}>
      {/* File name */}
      {fileName && (
        <p style={{
          fontSize: '13px',
          fontFamily: 'var(--font-mono)',
          color: 'var(--text-muted)',
          marginBottom: '16px',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
        }}>
          📄 {fileName}
        </p>
      )}

      {/* Step indicators */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0', marginBottom: '16px' }}>
        {STEPS.map((step, i) => {
          const state = getStepState(step.stages);
          return (
            <div key={step.id} style={{ display: 'flex', alignItems: 'center', flex: i < STEPS.length - 1 ? 1 : 'none' }}>
              {/* Circle */}
              <div style={{ position: 'relative', flexShrink: 0 }}>
                <div style={{
                  width: 32,
                  height: 32,
                  borderRadius: '50%',
                  border: `2px solid ${
                    state === 'done' ? 'var(--success)' :
                    state === 'active' ? 'var(--accent)' :
                    state === 'error' ? 'var(--danger)' :
                    'var(--border)'
                  }`,
                  background: state === 'done' ? 'var(--success-bg)' :
                    state === 'active' ? 'var(--accent-dim)' :
                    'var(--bg-secondary)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transition: 'all 0.3s ease',
                }}>
                  {state === 'done' && <Check size={14} style={{ color: 'var(--success)' }} />}
                  {state === 'active' && (
                    <Loader2
                      size={14}
                      style={{
                        color: 'var(--accent)',
                        animation: 'spin 1s linear infinite',
                      }}
                    />
                  )}
                  {(state === 'pending' || state === 'error') && (
                    <Clock size={12} style={{ color: 'var(--text-muted)' }} />
                  )}
                </div>
              </div>

              {/* Connector line */}
              {i < STEPS.length - 1 && (
                <div style={{
                  flex: 1,
                  height: 2,
                  background: state === 'done' ? 'var(--success)' :
                    state === 'active' && step.id === 'upload' ? `linear-gradient(90deg, var(--accent) ${uploadProgress}%, var(--border) ${uploadProgress}%)` :
                    'var(--border)',
                  transition: 'background 0.3s ease',
                  margin: '0 4px',
                }} />
              )}
            </div>
          );
        })}
      </div>

      {/* Step labels */}
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
        {STEPS.map((step) => (
          <span key={step.id} style={{
            fontSize: '11px',
            color: getStepState(step.stages) === 'active' ? 'var(--accent)' :
              getStepState(step.stages) === 'done' ? 'var(--success)' :
              'var(--text-muted)',
            fontFamily: 'var(--font-mono)',
            transition: 'color 0.3s ease',
          }}>
            {step.label}
          </span>
        ))}
      </div>

      {/* Status message */}
      <p style={{
        fontSize: '13px',
        color: statusColor,
        display: 'flex',
        alignItems: 'center',
        gap: '6px',
        transition: 'color 0.3s ease',
      }}>
        {stage === 'processing' && (
          <span style={{ display: 'inline-block', animation: 'spin 1s linear infinite' }}>⚙</span>
        )}
        {statusMessage}
      </p>

      {/* Upload progress bar */}
      {stage === 'uploading' && uploadProgress > 0 && (
        <div style={{
          marginTop: '10px',
          height: 4,
          borderRadius: 2,
          background: 'var(--border)',
          overflow: 'hidden',
        }}>
          <div style={{
            height: '100%',
            width: `${uploadProgress}%`,
            background: 'var(--info)',
            borderRadius: 2,
            transition: 'width 0.2s ease',
          }} />
        </div>
      )}
    </div>
  );
}
