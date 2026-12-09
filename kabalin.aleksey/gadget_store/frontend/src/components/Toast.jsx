import {useEffect} from 'react';

export default function Toast({toast, onDismiss}) {
  useEffect(() => {
    if (!toast) {
      return undefined;
    }
    const timer = window.setTimeout(onDismiss, 3200);
    return () => window.clearTimeout(timer);
  }, [toast, onDismiss]);

  if (!toast) {
    return <div id="toast-root" aria-live="polite" />;
  }
  return (
    <div id="toast-root" aria-live="polite">
      <div className={`toast ${toast.error ? 'error' : ''}`} role="status">
        {toast.message}
      </div>
    </div>
  );
}
