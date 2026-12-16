export function Footer() {
  return (
    <footer className="bg-white border-t border-slate-200 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 flex items-center justify-center text-xs text-slate-500">
        <p>
          © {new Date().getFullYear()} JobPortal
        </p>
      </div>
    </footer>
  );
}