import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-surface-primary px-4 text-center">
      <h1 className="text-[28px] font-semibold text-ink-primary">Page not found</h1>
      <p className="mt-2 text-[14px] text-ink-secondary">
        The page you requested could not be found.
      </p>
      <Link
        href="/"
        className="mt-5 rounded-full bg-saffron px-5 py-2 text-[14px] font-medium text-white hover:bg-saffron-hover"
      >
        Back to Home
      </Link>
    </div>
  );
}

