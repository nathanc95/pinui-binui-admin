/** [[follow, number of people]], most followed first. */
export function mostFollowed(people) {
  const counts = new Map();
  for (const follow of people.flatMap((p) => p.follows)) {
    const [, count] = counts.get(follow.key) ?? [];
    counts.set(follow.key, [follow, (count ?? 0) + 1]);
  }
  return [...counts.values()].sort((a, b) => b[1] - a[1]);
}
