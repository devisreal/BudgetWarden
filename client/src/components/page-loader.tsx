// A simple full-screen spinner, shown while the code for a page is downloading.
export default function PageLoader() {
  return (
    <div className="flex h-screen items-center justify-center" role="status">
      <div className="size-8 animate-spin rounded-full border-4 border-emerald-100 border-t-emerald-700"></div>
      <span className="sr-only">Loading...</span>
    </div>
  );
}
