// src/components/LoadingSpinner.tsx
export default function LoadingSpinner({ size = '2.5rem' }: { size?: string }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '3rem' }}>
      <div
        className="spinner"
        style={{ width: size, height: size }}
        role="status"
        aria-label="Chargement..."
      />
    </div>
  );
}
