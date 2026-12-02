// À lancer une fois (et après chaque changement de commande) : npm run commandes
// Déclare la commande /tournoi auprès de Discord pour tous les serveurs où Brackly est ajouté.
import { COMMANDES } from '../lib/commandes.js';

const { DISCORD_APPLICATION_ID: appId, DISCORD_BOT_TOKEN: token } = process.env;
if (!appId || !token) {
  console.error('Il manque DISCORD_APPLICATION_ID ou DISCORD_BOT_TOKEN dans le fichier .env');
  process.exit(1);
}

const reponse = await fetch(`https://discord.com/api/v10/applications/${appId}/commands`, {
  method: 'PUT',
  headers: { Authorization: `Bot ${token}`, 'Content-Type': 'application/json' },
  body: JSON.stringify(COMMANDES),
});
const texte = await reponse.text();
if (!reponse.ok) {
  console.error(`Échec (${reponse.status}) :`, texte);
  process.exit(1);
}
console.log(`OK : ${JSON.parse(texte).map((c) => '/' + c.name).join(', ')} enregistrée(s).`);
