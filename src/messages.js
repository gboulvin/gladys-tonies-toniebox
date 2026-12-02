// -----------------------------------------------------------------------------
// User-facing messages shown by the code (action results, toasts, connection
// status): multi-language objects, English is mandatory.
// -----------------------------------------------------------------------------

import { ToniesError } from './tonies.js';

export const MESSAGES = {
  noCredentials: {
    en: 'Enter your Tonies e-mail and password in the configuration.',
    fr: 'Saisissez votre e-mail et votre mot de passe Tonies dans la configuration.',
    de: 'Gib in der Konfiguration deine Tonies-E-Mail und dein Passwort ein.',
    es: 'Introduce tu correo y tu contraseña de Tonies en la configuración.',
  },
  authFailed: {
    en: 'The Tonies account refused the e-mail or password.',
    fr: "Le compte Tonies a refusé l'e-mail ou le mot de passe.",
    de: 'Das Tonies-Konto hat E-Mail oder Passwort abgelehnt.',
    es: 'La cuenta de Tonies rechazó el correo o la contraseña.',
  },
  network: {
    en: 'The Tonies cloud cannot be reached, retrying later.',
    fr: 'Le cloud Tonies est injoignable, nouvel essai plus tard.',
    de: 'Die Tonies-Cloud ist nicht erreichbar, neuer Versuch später.',
    es: 'No se puede acceder a la nube de Tonies, se reintentará más tarde.',
  },
  apiError: {
    en: 'The Tonies cloud answered with an error, check the integration logs.',
    fr: "Le cloud Tonies a répondu par une erreur, consultez les logs de l'intégration.",
    de: 'Die Tonies-Cloud hat mit einem Fehler geantwortet, prüfe die Logs.',
    es: 'La nube de Tonies respondió con un error, revisa los registros.',
  },
};

/** The message that explains a failure to the user. */
export function describeError(err) {
  if (err instanceof ToniesError) {
    if (err.code === 'config') return MESSAGES.noCredentials;
    if (err.code === 'auth') return MESSAGES.authFailed;
    if (err.code === 'network') return MESSAGES.network;
  }
  return MESSAGES.apiError;
}

/** "N Tonieboxes and M Creative-Tonies found", in the four languages. */
export function foundMessage(boxes, tonies) {
  return {
    en: `Connected: ${boxes} Toniebox(es) and ${tonies} Creative-Tonie(s) found.`,
    fr: `Connecté : ${boxes} Toniebox et ${tonies} Creative-Tonie trouvés.`,
    de: `Verbunden: ${boxes} Toniebox(en) und ${tonies} Creative-Tonie(s) gefunden.`,
    es: `Conectado: ${boxes} Toniebox y ${tonies} Creative-Tonie encontrados.`,
  };
}
