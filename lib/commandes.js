// La liste des commandes slash de Brackly, telle que Discord l'affiche.
export const COMMANDES = [
  {
    name: 'tournoi',
    description: 'Créer un tournoi dans ce salon (inscription en un clic)',
    // Visible par défaut pour « Gérer le serveur ». L'admin peut l'ouvrir à un rôle :
    // Paramètres du serveur > Intégrations > Brackly.
    default_member_permissions: '32',
    contexts: [0], // seulement dans un serveur
    options: [
      { type: 3, name: 'nom', description: 'Nom du tournoi, ex. Coupe du vendredi', required: true, max_length: 80 },
      { type: 3, name: 'jeu', description: 'Le jeu, ex. Rocket League', required: false, max_length: 40 },
      {
        type: 3,
        name: 'format',
        description: 'Nombre de manches par match',
        required: false,
        choices: [
          { name: 'BO1 (une manche)', value: 'BO1' },
          { name: 'BO3 (2 manches gagnantes)', value: 'BO3' },
          { name: 'BO5 (3 manches gagnantes)', value: 'BO5' },
        ],
      },
    ],
  },
];
