import { Component, type ReactNode } from 'react';

interface State {
  error: Error | null;
}

// Beklenmeyen bir hata olduğunda beyaz ekran yerine okunur bir mesaj gösterir.
export class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;
    return (
      <div role="alert" style={{ padding: 24, color: '#111111', background: '#FFFFFF' }}>
        <h1>Sayfa açılamadı</h1>
        <p>Sayfayı yenileyin. Sorun sürerse başka bir tarayıcı deneyin.</p>
        <p style={{ color: '#D8291C', overflowWrap: 'anywhere' }}>{error.message}</p>
      </div>
    );
  }
}
