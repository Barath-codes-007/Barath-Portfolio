import { Check } from 'lucide-react';
import './Toast.css';

interface ToastProps {
  message: string | null;
}

export function Toast({ message }: ToastProps) {
  return (
    <div
      id="toast"
      className={`toast-notification ${message ? 'show' : ''}`}
      role="status"
      aria-live="polite"
      aria-atomic="true"
    >
      <Check size={15} strokeWidth={2.5} className="toast-icon" aria-hidden="true" />
      <span>{message ?? ''}</span>
    </div>
  );
}
