// -----------------------------------------------------------------------------
// Scene actions: operations a scene author places in a scene. Declared in the
// manifest `scene_actions`, handled here by key, registered by index.js.
//
// Scene TRIGGERS are the other direction: fired by the store when a refresh
// shows a transition (see src/store.js).
//
// Throwing fails THIS action only. Never fire a scene event as a consequence of
// a received action: a scene bound to that event would loop.
// -----------------------------------------------------------------------------

export const SCENE_ACTIONS = {
  // Re-read the Tonies cloud now, outside the refresh interval.
  async refresh_tonies(_gladys, { store, config }) {
    const { tonieboxes, creativeTonies } = await store.refresh(config, { force: true });
    return { tonieboxes: tonieboxes.length, creative_tonies: creativeTonies.length };
  },
};
