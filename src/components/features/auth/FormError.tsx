export function FormError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p role="alert" className="rounded-lg bg-mist-soft px-4 py-3 text-due-text">
      {message}
    </p>
  );
}
