// src/components/Footer.tsx
export default function Footer() {
  return (
    <footer className="border-t border-[#E4E9EC] px-6 py-4 flex items-center justify-between text-xs text-[#7A8B90] bg-white">
      <span>© {new Date().getFullYear()} GymeFit — Gestion de salles de sport (Mali &amp; Sahel)</span>
      <span className="font-mono">v1.0 · XOF</span>
    </footer>
  );
}
