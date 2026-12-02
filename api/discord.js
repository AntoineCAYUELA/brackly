// L'adresse que Discord appelle à chaque commande ou clic : https://<site>/api/discord
import { verifierSignature } from '../lib/signature.js';
import { creerGestionnaire } from '../lib/gestionnaire.js';
import { stockageUpstash } from '../lib/stockage.js';
import { clientDiscord } from '../lib/discord.js';

let traiter;

export function creerRoute({ clePublique, obtenirTraitement }) {
  return async function POST(requete) {
    const corps = await requete.text();
    const ok = verifierSignature(
      corps,
      requete.headers.get('x-signature-ed25519'),
      requete.headers.get('x-signature-timestamp'),
      clePublique(),
    );
    if (!ok) return new Response('Signature invalide', { status: 401 });

    let interaction;
    try {
      interaction = JSON.parse(corps);
    } catch {
      return new Response('Requête illisible', { status: 400 });
    }
    try {
      const reponse = await obtenirTraitement()(interaction);
      return Response.json(reponse);
    } catch (erreur) {
      console.error('Erreur Brackly :', erreur);
      return Response.json({
        type: 4,
        data: { content: 'Oups, Brackly a eu un souci. Réessaie dans un instant.', flags: 64 },
      });
    }
  };
}

export const POST = creerRoute({
  clePublique: () => process.env.DISCORD_PUBLIC_KEY,
  obtenirTraitement: () => (traiter ??= creerGestionnaire({ stockage: stockageUpstash(), discord: clientDiscord() })),
});

export function GET() {
  return new Response('Brackly est en ligne. Cette adresse est réservée à Discord.', {
    headers: { 'content-type': 'text/plain; charset=utf-8' },
  });
}
