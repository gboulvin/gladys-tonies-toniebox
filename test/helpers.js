// Shared fixtures: a fake Tonies client serving canned snapshots.
export const makeSnapshot = ({ battery = 80, chapters = 3 } = {}) => ({
  tonieboxes: [{ id: 'box1', householdId: 'h1', name: 'Kids room', battery }],
  creativeTonies: [
    {
      id: 'ct1',
      householdId: 'h1',
      name: 'Bedtime',
      chapters,
      secondsRemaining: 3600,
      secondsPresent: 1800,
      transcoding: false,
    },
  ],
  fetchedAt: Date.now(),
});

export function fakeClient(snapshots) {
  const queue = [...snapshots];
  const client = {
    calls: 0,
    async fetchSnapshot() {
      client.calls += 1;
      const next = queue.length > 1 ? queue.shift() : queue[0];
      if (next instanceof Error) throw next;
      return { ...next, fetchedAt: Date.now() };
    },
  };
  return client;
}
