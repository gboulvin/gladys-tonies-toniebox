// -----------------------------------------------------------------------------
// Dashboard widget: the state of the Tonies account at a glance. Contents are
// DECLARATIVE (no HTML): the core renders them with its theme and translations.
// -----------------------------------------------------------------------------

import { WIDGET_COLORS } from '@gladysassistant/integration-sdk';
import { toniebox } from './devices/toniebox.js';

export const TONIES_STATUS_WIDGET = 'tonies_status';
export const REFRESH_ACTION = 'refresh';

// Content budget of a widget: keep the lists short.
const MAX_BOXES = 4;
const MAX_TONIES = 6;

const minutes = (seconds) => Math.round(seconds / 60);

function chaptersText(tonie) {
  const left = minutes(tonie.secondsRemaining);
  return {
    en: `${tonie.chapters} chapter(s), ${left} min left`,
    fr: `${tonie.chapters} chapitre(s), ${left} min restantes`,
    de: `${tonie.chapters} Kapitel, ${left} Min. frei`,
    es: `${tonie.chapters} capítulo(s), ${left} min libres`,
  };
}

export const WIDGETS = {
  [TONIES_STATUS_WIDGET]: {
    async get(gladys, { store }) {
      const { tonieboxes, creativeTonies } = store.snapshot();
      const components = [];
      if (!store.isLoaded()) {
        components.push({
          type: 'text',
          variant: 'body',
          text: {
            en: 'No data yet: check the account in the integration configuration.',
            fr: "Pas encore de données : vérifiez le compte dans la configuration de l'intégration.",
            de: 'Noch keine Daten: prüfe das Konto in der Konfiguration der Integration.',
            es: 'Aún no hay datos: revisa la cuenta en la configuración de la integración.',
          },
        });
      }
      // Live tiles: they follow the published battery states in real time.
      for (const box of tonieboxes.filter((b) => b.battery !== null).slice(0, MAX_BOXES)) {
        components.push({
          type: 'value',
          label: box.name,
          icon: 'battery',
          device_feature: toniebox.batteryFeatureId(gladys, box),
        });
      }
      if (creativeTonies.length > 0) {
        components.push({
          type: 'status',
          items: creativeTonies.slice(0, MAX_TONIES).map((tonie) => ({
            label: tonie.name,
            icon: 'music',
            value: chaptersText(tonie),
            color: tonie.secondsRemaining < 300 ? WIDGET_COLORS.WARNING : WIDGET_COLORS.NEUTRAL,
          })),
        });
      }
      components.push({
        type: 'button',
        label: { en: 'Refresh', fr: 'Rafraîchir', de: 'Aktualisieren', es: 'Actualizar' },
        icon: 'refresh-cw',
        style: 'secondary',
        action: { key: REFRESH_ACTION },
      });
      return { ttl_seconds: 300, components };
    },

    async action(_gladys, { actionKey, store, config }) {
      if (actionKey !== REFRESH_ACTION) {
        throw new Error(`Unknown widget action: ${actionKey}`);
      }
      await store.refresh(config, { force: true });
      return {
        en: 'Tonies refreshed.',
        fr: 'Tonies rafraîchis.',
        de: 'Tonies aktualisiert.',
        es: 'Tonies actualizados.',
      };
    },
  },
};

/** Ask the core to re-pull every widget now instead of waiting for the TTL. */
export function refreshWidgets(gladys) {
  for (const key of Object.keys(WIDGETS)) {
    gladys.requestWidgetRefresh(key);
  }
}
