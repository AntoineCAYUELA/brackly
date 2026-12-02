// Vérifie que la requête vient bien de Discord (signature Ed25519).
// Discord refuse un bot dont l'adresse accepte des requêtes non signées.
import { createPublicKey, verify } from 'node:crypto';

// Préfixe DER d'une clé publique Ed25519 (SPKI) : on y colle les 32 octets fournis par Discord.
const PREFIXE_SPKI = Buffer.from('302a300506032b6570032100', 'hex');

export function verifierSignature(corps, signatureHex, horodatage, clePubliqueHex) {
  if (!corps && corps !== '') return false;
  if (!signatureHex || !horodatage || !clePubliqueHex) return false;
  try {
    const cle = createPublicKey({
      key: Buffer.concat([PREFIXE_SPKI, Buffer.from(clePubliqueHex, 'hex')]),
      format: 'der',
      type: 'spki',
    });
    const signature = Buffer.from(signatureHex, 'hex');
    if (signature.length !== 64) return false;
    return verify(null, Buffer.from(horodatage + corps), cle, signature);
  } catch {
    return false;
  }
}
