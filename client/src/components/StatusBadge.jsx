const STYLES = {
  draft: 'bg-gray-100 text-gray-700',
  published: 'bg-green-100 text-green-700',
  unpublished: 'bg-yellow-100 text-yellow-700',
  closed: 'bg-orange-100 text-orange-700',
  cancelled: 'bg-red-100 text-red-700',
  taken_down: 'bg-red-100 text-red-800',
};

export default function StatusBadge({ status }) {
  return (
    <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${STYLES[status] || ''}`}>
      {(status || '').replace('_', ' ')}
    </span>
  );
}
