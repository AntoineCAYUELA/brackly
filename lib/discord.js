// Appels directs à Discord (avec le token du bot) pour mettre à jour le message de l'arbre
// quand le clic a lieu sur un autre message (confirmation de score, litige).
const API = 'https://discord.com/api/v10';

export function clientDiscord({ token = process.env.DISCORD_BOT_TOKEN, delaiMs = 1500 } = {}) {
  async function appel(methode, chemin, corps) {
    if (!token) throw new Error('DISCORD_BOT_TOKEN manquant');
    const controle = new AbortController();
    const minuteur = setTimeout(() => controle.abort(), delaiMs);
    try {
      const r = await fetch(API + chemin, {
        method: methode,
        headers: { Authorization: `Bot ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(corps),
        signal: controle.signal,
      });
      if (!r.ok) throw new Error(`Discord ${r.status} : ${await r.text()}`);
      return r.json();
    } finally {
      clearTimeout(minuteur);
    }
  }
  return {
    modifierMessage: (salonId, messageId, contenu) => appel('PATCH', `/channels/${salonId}/messages/${messageId}`, contenu),
    envoyerMessage: (salonId, contenu) => appel('POST', `/channels/${salonId}/messages`, contenu),
  };
}

// Version factice pour les tests : garde la trace des appels.
export function discordFactice() {
  const appels = [];
  return {
    appels,
    async modifierMessage(salonId, messageId, contenu) {
      appels.push({ type: 'modifier', salonId, messageId, contenu });
      return { id: messageId };
    },
    async envoyerMessage(salonId, contenu) {
      appels.push({ type: 'envoyer', salonId, contenu });
      return { id: `nouveau${appels.length}` };
    },
  };
}
