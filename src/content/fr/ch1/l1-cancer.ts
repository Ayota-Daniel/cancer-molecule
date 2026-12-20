import type { LessonContent } from '../../../course/types.ts';
import type { ZoomLabels } from '../../../scenes/ch1/l1/ZoomScene.tsx';
import type { TissueLabels } from '../../../scenes/ch1/l1/TissueScene.tsx';
import type { ChainLabels } from '../../../scenes/ch1/l1/ChainScene.tsx';
import type { MapLabels } from '../../../scenes/ch1/l1/MapScene.tsx';

/*
 * Lesson 1 — Cancer is a disease of molecules. Text copied verbatim from the prototype,
 * except the owner-approved changes listed in src/content/approvedTextChanges.ts.
 * The zoom label "Tissu" also changed from ≈ 1 mm to ≈ 0,2 mm: the drawing shows
 * about 11 cells of ≈ 20 µm across.
 */

type Lesson1Labels = {
  zoom: ZoomLabels;
  tissue: TissueLabels;
  chain: ChainLabels;
  map: MapLabels;
};

export const lesson1Fr: LessonContent<Lesson1Labels> = {
  title: 'Le cancer, une maladie des molécules',

  steps: [
    {
      title: 'Ton corps, vu de très près',
      body: `
Ton corps est fait de cellules : environ 30 000 à 37 000 milliards selon les estimations. Chacune est invisible à l’œil nu : la plupart mesurent entre 10 et 20 micromètres, soit quelques centièmes de millimètre.

Au centre de presque chaque cellule se trouve un **noyau**. Il contient 46 **chromosomes**, qui sont de très longues molécules d’**ADN** enroulées sur elles-mêmes. L’ADN ne mesure que 2 nanomètres de large : il en faudrait plusieurs dizaines de milliers côte à côte pour couvrir l’épaisseur d’un cheveu.

Le cancer se joue à cette dernière échelle, celle des molécules. C’est pour ça qu’on commence ici.
`,
      tryIt: 'Regarde le zoom, puis touche une étiquette pour revenir à une échelle.',
      keep: 'Corps → tissu → cellule → noyau → chromosome → ADN. Le cancer commence à l’échelle de l’ADN.',
    },
    {
      title: 'Un équilibre permanent',
      body: `
Tes cellules ne vivent pas éternellement. Chaque jour, environ 330 milliards d’entre elles meurent et sont remplacées, surtout des cellules du sang et de l’intestin. Ça fait près de 4 millions par seconde.

Ce renouvellement est strictement contrôlé. Une cellule ne se divise que lorsqu’elle reçoit un **signal** de ses voisines ou du reste du corps. Et une cellule vieille ou abîmée déclenche sa propre destruction : c’est l’**apoptose**, une mort programmée, propre et sans dégât pour les voisines.

Résultat : le nombre de cellules d’un tissu reste à peu près stable. Une meurt, une autre naît.
`,
      tryIt: 'Observe le tissu : chaque cellule qui disparaît est remplacée par la division d’une voisine. Les compteurs restent à égalité.',
      keep: 'Division et mort cellulaire s’équilibrent. Le cancer, c’est la rupture de cet équilibre.',
    },
    {
      title: 'Quand une cellule n’écoute plus',
      body: `
Le cancer est une maladie dans laquelle certaines cellules se multiplient sans contrôle et peuvent se répandre à d’autres parties du corps.

Une cellule cancéreuse a perdu plusieurs freins à la fois. Elle :

- se divise **sans attendre de signal** ;
- ignore les ordres d’arrêt envoyés par ses voisines ;
- échappe à l’apoptose, même quand elle est abîmée ;
- transmet ses défauts à toutes ses cellules filles.

Ses descendantes forment un **clone** qui grossit et repousse les cellules normales : c’est une **tumeur**.
`,
      tryIt: 'Regarde le clone rouge grandir. Aucune cellule rouge ne meurt, et le total ne cesse de monter.',
      keep: 'Une cellule cancéreuse se divise sans permission et ne meurt plus. Ses filles héritent de ses défauts.',
    },
    {
      title: 'Pourquoi ? Tout part de l’ADN',
      body: `
Pourquoi une cellule perd-elle ses freins ? Parce que ses instructions ont changé. Le cancer est une maladie **génétique** : il vient de changements dans les gènes qui contrôlent la croissance et la division des cellules.

La chaîne est toujours la même. L’**ADN** porte les recettes. Une copie de travail, l’**ARN**, sert à fabriquer des **protéines**. Les protéines font fonctionner la **cellule**, et les cellules forment les **tissus**.

Une erreur au tout début de la chaîne, une seule lettre changée dans l’ADN, peut donc se propager jusqu’au tissu entier.
`,
      tryIt: 'Introduis une erreur et suis-la de gauche à droite.',
      keep: 'ADN → ARN → protéine → cellule → tissu. Pour comprendre le cancer, il faut comprendre chaque maillon.',
    },
    {
      title: 'Le plan du chapitre',
      body: `
Ce chapitre remonte toute la chaîne, en partant du plus petit :

1. **Atomes et liaisons** : de quoi est faite une molécule.
2. **L’eau et les quatre familles** de molécules du vivant.
3. **L’ADN** : sa structure et sa copie.
4. **Du gène à la protéine** : lire et traduire une recette.
5. **Les protéines** : comment leur forme fait leur travail.
6. **Les mutations** : comment une lettre peut tout changer, avec l’exemple du gène KRAS.

À la fin de chaque leçon, tu dois pouvoir expliquer un maillon de la chaîne avec tes propres mots.
`,
      tryIt: 'Touche une étape de la carte pour y aller directement.',
    },
  ],

  scenes: {
    zoom: {
      ariaLabel: 'Zoom du corps jusqu’à l’ADN',
      levels: [
        { name: 'Corps', scale: '≈ 1,7 m' },
        { name: 'Tissu', scale: '≈ 0,2 mm' },
        { name: 'Cellule', scale: '≈ 20 µm' },
        { name: 'Noyau', scale: '≈ 6 µm' },
        { name: 'ADN', scale: '2 nm de large' },
      ],
      nucleus: 'noyau',
      replay: 'Rejouer le zoom',
    },
    tissue: {
      ariaLabel: 'Tissu de cellules',
      divisions: 'divisions',
      deaths: 'morts programmées',
      total: 'cellules au total',
      restart: 'Recommencer',
    },
    chain: {
      ariaLabel: 'Chaîne ADN, ARN, protéine, cellule, tissu',
      stages: ['ADN', 'ARN', 'Protéine', 'Cellule', 'Tissu'],
      introduceError: 'Introduire une erreur',
      repair: 'Réparer',
      normalMessage: 'Tout fonctionne : la cellule se divise seulement quand le corps en a besoin.',
      errorMessages: {
        dnaLetterChanges: 'Une lettre de l’ADN change…',
        rnaCopiesError: '…l’ARN recopie l’erreur…',
        proteinMisbuilt: '…la protéine est fabriquée de travers…',
        cellMissesMessage: '…la cellule ne reçoit plus le bon message…',
        tissueInvaded: '…et elle se divise sans s’arrêter : le tissu est envahi.',
      },
    },
    map: {
      ariaLabel: 'Carte du chapitre',
      stops: ['Atomes', 'Eau et familles', 'ADN', 'Gène → protéine', 'Protéines', 'Mutations', 'Bilan'],
    },
  },
};
