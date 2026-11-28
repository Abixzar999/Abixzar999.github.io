export default function TypingTestPage() {
  return (
    <iframe
      src="/tes.html"
      title="Tes Mengetik"
      style={{
        position: 'fixed',
        inset: 0,
        width: '100%',
        height: '100%',
        border: '0',
        zIndex: 1,
      }}
    />
  );
}