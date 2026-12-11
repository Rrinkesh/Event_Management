export default function EmptyState({ message, action }) {
  return (
    <div className="rounded-xl border-2 border-dashed border-gray-300 p-8 text-center">
      <p className="text-gray-500">{message}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
