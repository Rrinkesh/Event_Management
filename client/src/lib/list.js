// Returns a new array with the item at `index` moved by `direction` (-1 or 1).
// Out-of-range moves return the original array unchanged.
export function moveItem(list, index, direction) {
  const target = index + direction;
  if (target < 0 || target >= list.length) return list;

  const copy = [...list];
  [copy[index], copy[target]] = [copy[target], copy[index]];
  return copy;
}
