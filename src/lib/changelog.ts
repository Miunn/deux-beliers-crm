export type CHANGELOG_ENTRY = {
  version: string;
  date: string;
  description: string;
  lines: { type: "added" | "changed" | "removed" | "fixed" | "security"; description: string }[];
};

export const CHANGELOG: CHANGELOG_ENTRY[] = [
	{
		version: "v1.4.0",
		date: "23/12/2026",
		description: "Tableau de bord recentré sur les rappels et les bons de visite",
		lines: [
			{
				type: "added", description: "Bons de visite sur le tableau de bord : prochaines visites, bons créés, à utiliser et bientôt périmés"
			},
			{
				type: "added", description: "Création d'un bon de visite ou d'un contact depuis l'en-tête du tableau de bord"
			},
			{
				type: "changed", description: "Rappels du tableau de bord séparés entre aujourd'hui, les 7 prochains jours et en retard"
			},
			{
				type: "changed", description: "Répartition des contacts par libellé plutôt que par activité"
			},
			{
				type: "removed", description: "Graphique des événements par nature et pipeline Kanban sur le tableau de bord"
			},
			{
				type: "changed", description: "Dates et calendriers toujours affichés en français, avec des semaines commençant le lundi"
			},
			{
				type: "changed", description: "Modifier un événement conserve le rappel à venir du contact au lieu de le remettre au lendemain"
			}
		]
	},
	{
		version: "v1.3.2",
		date: "23/12/2026",
		description: "Impression des bons de visite",
		lines: [
			{
				type: "added", description: "Option d'impression des bons de visite"
			},
			{
				type: "added", description: "Champ 'de la part de' dans les bons de visite"
			},
			{
				type: "added", description: "Bouton 'Créer et imprimer' à la création d'un bon de visite"
			},
			{
				type: "changed", description: "Rangement des actions sur les bons de visite dans un menu déroulant"
			},
			{
				type: "changed", description: "Ouverture de la modification d'un bon au clic sur une ligne du tableau"
			},
			{
				type: "changed", description: "Champ 'Nom à utiliser' renommé 'Pour' et champ Code placé à côté du produit"
			},
			{
				type: "changed", description: "Sans expéditeur, le bon n'affiche plus de mention 'de la part de'"
			},
			{
				type: "removed", description: "Textes d'exemple dans les champs du formulaire des bons"
			}
		]
	},
	{
		version: "v1.3.1",
		date: "30/11/2026",
		description: "Date de réservation",
		lines: [
			{
				type: "added", description: "Date de réservation dans les bons de visite"
			},
			{
				type: "removed", description: "Suppression de l'action Renvoyer l'email"
			}
		]
	},
	{
		version: "v1.3.0",
		date: "30/11/2026",
		description: "Commentaires sur les bons de visite",
		lines: [
			{
				type: "added", description: "Commentaires sur les bons de visite"
			}
		]
	},
	{
		version: "v1.2.3",
		date: "30/11/2026",
		description: "Ajout du nom de l'acheteur dans les bons de visite",
		lines: [
			{ type: "added", description: "Nom de l'acheteur dans la colonne Acheteur des bons" },
			{ type: "removed", description: "Numéro de téléphone dans la colonne Acheteur des bons, pour laisser place au nom" },
			{ type: "added", description: "Effacement de la plage de date sur les filtres des bons" },
			{ type: "added", description: "Bouton de réinitialisation des filtres sur les bons" }
		]
	},
	{
    version: "v1.2.2",
    date: "29/10/2026",
    description: "Ajustement du formulaire des bons",
    lines: [{ type: "changed", description: "Ajustement visuel du formulaire des bons cadeaux et ajout des nouveaux champs" }],
  },
	{
    version: "v1.2.1",
    date: "04/10/2026",
    description: "Ajout de filtres sur les bon cadeaux",
    lines: [{ type: "added", description: "Filtre de produit, status et date d'expiration" }],
  },
  {
    version: "v1.2.0",
    date: "11/09/2026",
    description: "Ajout des bons cadeaux, amélioration de l'interface et mise à jour des dépendances",
    lines: [
      { type: "added", description: "Ajout de la page de gestion des bons cadeaux" },
      { type: "security", description: "Mise à jour des versions de dépendances. Utilisation de Next16 et Prisma7" },
    ],
  },
  {
    version: "v1.1.0",
    date: "01/07/2026",
    description: "Liaison des rappels aux nouveaux évènements, ajustement de la date de rappel par défaut",
    lines: [
      {
        type: "changed",
        description: "Affichage en rouge des rappels expirés uniquement (au lieu de ceux dans moins de 7 jours)",
      },
      { type: "changed", description: "Enregistrer avec rappel propose désormais une date à 45 jours par défaut" },
      { type: "added", description: "Création ou mise à jour du rappel associé au contact lors de l'ajout d'un évènement" },
      { type: "added", description: "Bannière d'annonce nouvelle interface" },
    ],
  },
  {
    version: "v1.0.0",
    date: "21/06/2026",
    description:
      "Cette version introduit la nouvelle interface, plus moderne, stable et performante ainsi que différentes fonctionnalités.",
    lines: [
      { type: "added", description: "Interface modernisé accessible depuis /new" },
      { type: "added", description: "Barre de navigation remplaçant la navigation par icones dans le header" },
      { type: "added", description: "Système de sauvegarde in-app" },
      { type: "added", description: "Vue tableau" },
      { type: "added", description: "Page de gestion des libellés" },
      { type: "added", description: "Page de gestion des natures d'évènements" },
      { type: "added", description: "Page d'importation" },
      { type: "added", description: "Page d'exportation" },
      { type: "added", description: "Page des changements" },
      { type: "added", description: "Page de paramètres" },
      { type: "added", description: "Icone de navigation entre la modification et les évènements clients au sein des dialogs" },
      { type: "changed", description: "Style des filtres des vues cartes et kanban" },
    ],
  },
];
