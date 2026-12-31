export default function SiteFooter() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-x-8 gap-y-2 px-5 py-8 text-sm text-muted sm:px-8">
        <p>
          © {new Date().getFullYear()} <span translate="no">Recallzy</span>
        </p>
        <p>Questions are written by AI from your own notes. Check anything that looks off.</p>
      </div>
    </footer>
  );
}
