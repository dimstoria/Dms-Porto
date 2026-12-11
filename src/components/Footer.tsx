export function Footer() {
  return (
    <footer className="border-t border-border-soft/70 bg-surface">
      <div className="mx-auto flex max-w-5xl flex-col items-center gap-2 px-5 py-8 text-center text-sm text-ink-soft sm:flex-row sm:justify-between sm:text-left">
        <p>&copy; {new Date().getFullYear()} Ringkas. Semua hak dilindungi.</p>
        <p>Dibuat untuk mempersingkat tautan Anda dengan cepat dan aman.</p>
      </div>
    </footer>
  );
}
