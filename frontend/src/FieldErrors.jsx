// Shows the API's field errors: { field: ["message", ...] }
export default function FieldErrors({ error }) {
  if (!error) return null;

  const entries = Object.entries(error.errors || {});
  if (entries.length === 0) {
    return <p className="error">Something went wrong. Check that the API is running and try again.</p>;
  }

  return (
    <ul className="error">
      {entries.map(([field, messages]) => (
        <li key={field}>
          <strong>{field}</strong> {messages.join(", ")}
        </li>
      ))}
    </ul>
  );
}
