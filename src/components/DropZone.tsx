'use client';
import { useRef, useState, useCallback } from 'react';
import { Upload, FileText, Image as ImageIcon, AlertCircle } from 'lucide-react';

interface DropZoneProps {
  onFileSelect: (file: File) => void;
  disabled?: boolean;
}

const ACCEPTED_TYPES = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'];
const MAX_SIZE_MB = 10;

export default function DropZone({ onFileSelect, disabled }: DropZoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const validate = (file: File): string | null => {
    if (!ACCEPTED_TYPES.includes(file.type)) {
      return 'Only PDF, JPEG, PNG, and WebP files are accepted.';
    }
    if (file.size > MAX_SIZE_MB * 1024 * 1024) {
      return `File exceeds the ${MAX_SIZE_MB}MB limit.`;
    }
    return null;
  };

  const handleFile = useCallback((file: File) => {
    setError(null);
    const err = validate(file);
    if (err) { setError(err); return; }
    onFileSelect(file);
  }, [onFileSelect]);

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  const onDragOver = (e: React.DragEvent) => { e.preventDefault(); setIsDragging(true); };
  const onDragLeave = () => setIsDragging(false);
  const onInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
    e.target.value = ''; // reset so same file can be re-selected
  };

  return (
    <div style={{ width: '100%' }}>
      <div
        onClick={() => !disabled && inputRef.current?.click()}
        onDrop={onDrop}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        style={{
          border: `2px dashed ${isDragging ? 'var(--accent)' : 'var(--border)'}`,
          borderRadius: '16px',
          padding: '48px 32px',
          textAlign: 'center',
          cursor: disabled ? 'not-allowed' : 'pointer',
          background: isDragging ? 'var(--accent-dim)' : 'var(--bg-secondary)',
          transition: 'all 0.25s ease',
          position: 'relative',
          opacity: disabled ? 0.5 : 1,
        }}
      >
        {/* Animated background glow when dragging */}
        {isDragging && (
          <div style={{
            position: 'absolute',
            inset: 0,
            borderRadius: '14px',
            background: 'radial-gradient(ellipse at center, var(--accent-glow) 0%, transparent 70%)',
            pointerEvents: 'none',
          }} />
        )}

        {/* Icon cluster */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginBottom: '20px' }}>
          <div style={{
            width: 52, height: 52,
            borderRadius: '12px',
            background: isDragging ? 'var(--accent-glow)' : 'var(--bg-card)',
            border: `1px solid ${isDragging ? 'var(--accent)' : 'var(--border)'}`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            transition: 'all 0.25s ease',
          }}>
            <FileText size={22} style={{ color: isDragging ? 'var(--accent)' : 'var(--text-muted)' }} />
          </div>
          <div style={{
            width: 52, height: 52,
            borderRadius: '12px',
            background: isDragging ? 'var(--accent-glow)' : 'var(--bg-card)',
            border: `1px solid ${isDragging ? 'var(--accent)' : 'var(--border)'}`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            transition: 'all 0.25s ease',
            transform: isDragging ? 'scale(1.1)' : 'scale(1)',
          }}>
            <Upload size={22} style={{ color: isDragging ? 'var(--accent)' : 'var(--text-muted)' }} />
          </div>
          <div style={{
            width: 52, height: 52,
            borderRadius: '12px',
            background: isDragging ? 'var(--accent-glow)' : 'var(--bg-card)',
            border: `1px solid ${isDragging ? 'var(--accent)' : 'var(--border)'}`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            transition: 'all 0.25s ease',
          }}>
            <ImageIcon size={22} style={{ color: isDragging ? 'var(--accent)' : 'var(--text-muted)' }} />
          </div>
        </div>

        <p style={{
          fontSize: '17px',
          fontWeight: 500,
          color: 'var(--text-primary)',
          marginBottom: '6px',
          fontFamily: 'var(--font-sans)',
        }}>
          {isDragging ? 'Release to upload' : 'Drop your document here'}
        </p>
        <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '16px' }}>
          or click to browse files
        </p>
        <div style={{ display: 'flex', justifyContent: 'center', gap: '6px', flexWrap: 'wrap' }}>
          {['PDF', 'JPEG', 'PNG', 'WebP'].map((type) => (
            <span key={type} style={{
              fontSize: '11px',
              fontFamily: 'var(--font-mono)',
              color: 'var(--text-muted)',
              background: 'var(--bg-card)',
              border: '1px solid var(--border-subtle)',
              borderRadius: '4px',
              padding: '2px 7px',
            }}>
              {type}
            </span>
          ))}
          <span style={{
            fontSize: '11px',
            fontFamily: 'var(--font-mono)',
            color: 'var(--text-muted)',
            background: 'var(--bg-card)',
            border: '1px solid var(--border-subtle)',
            borderRadius: '4px',
            padding: '2px 7px',
          }}>
            max 10MB
          </span>
        </div>
      </div>

      {error && (
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          marginTop: '12px',
          padding: '10px 14px',
          borderRadius: '8px',
          background: 'var(--danger-bg)',
          border: '1px solid var(--danger)',
          color: 'var(--danger)',
          fontSize: '13px',
        }}>
          <AlertCircle size={14} />
          {error}
        </div>
      )}

      <input
        ref={inputRef}
        type="file"
        accept=".pdf,.jpg,.jpeg,.png,.webp"
        onChange={onInputChange}
        style={{ display: 'none' }}
      />
    </div>
  );
}
