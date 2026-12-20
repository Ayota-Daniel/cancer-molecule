import type { LessonContent } from '../../../course/types.ts';
import type { MoleculeLabels } from '../../../scenes/shared/MoleculeScene.tsx';
import type { PairingLabels } from '../../../scenes/ch1/l4/PairingScene.tsx';
import type { HelixLabels } from '../../../scenes/ch1/l4/HelixScene.tsx';
import type { PackingLabels } from '../../../scenes/ch1/l4/PackingScene.tsx';
import type { ReplicationLabels } from '../../../scenes/ch1/l4/ReplicationScene.tsx';
import { MOLECULE_CAPTION_FR } from './shared.ts';

/*
 * Lesson 4 — DNA. Text copied verbatim from the prototype, except the owner-approved
 * changes listed in src/content/approvedTextChanges.ts. Labels changed with them:
 * helix figure ≈ 10 (was ≈ 10,5), replication caption says errors are exaggerated.
 */

type Lesson4Labels = {
  mol3d: MoleculeLabels;
  pairing: PairingLabels;
  helix: HelixLabels;
  pack: PackingLabels;
  repl: ReplicationLabels;
};

const NUCLEOTIDE_NOTE = 'Un nucléotide entier : la désoxyadénosine monophosphate.';

export const lesson4Fr: LessonContent<Lesson4Labels> = {
  title: 'L’ADN',

  steps: [
    {
      title: 'La brique de l’ADN : le nucléotide',
      body: `
L’ADN est un polymère. Sa brique, le **nucléotide**, a trois parties reliées par des liaisons covalentes :

- un **phosphate**, avec l’atome de phosphore en orange ;
- un **sucre** à 5 carbones, le désoxyribose (le « D » de ADN) ;
- une **base** riche en azote (bleu) : c’est elle qui porte l’information.

Les nucléotides s’enchaînent en accrochant le phosphate de l’un au sucre du suivant. On obtient une longue rampe sucre-phosphate, avec une base qui dépasse à chaque marche.

Les carbones du sucre sont numérotés de 1′ à 5′ (« un prime » à « cinq prime »). Un brin a donc un sens : il va de son extrémité 5′ à son extrémité 3′.
`,
      tryIt: 'Isole le phosphate, le sucre, puis la base.',
      keep: 'Nucléotide = phosphate + sucre + base. La rampe est faite de sucres et de phosphates ; l’information est dans les bases.',
    },
    {
      title: 'Quatre bases, deux familles',
      body: `
Il existe quatre bases dans l’ADN : **adénine (A)**, **guanine (G)**, **thymine (T)** et **cytosine (C)**.

Elles forment deux familles :

- les **purines**, A et G : grandes, avec deux anneaux soudés ;
- les **pyrimidines**, T et C : plus petites, avec un seul anneau.

Une grande est toujours en face d’une petite : chaque paire a donc presque la même largeur. C’est pour ça que la double hélice garde un diamètre constant d’environ 2 nanomètres.

Dans l’ARN, la thymine est remplacée par l’**uracile (U)**, presque identique.
`,
      tryIt: 'Compare A et G (deux anneaux) avec T et C (un anneau).',
      keep: 'Purines (A, G) : 2 anneaux. Pyrimidines (T, C) : 1 anneau. Toujours une purine en face d’une pyrimidine.',
    },
    {
      title: 'A avec T, G avec C',
      body: `
Dans la double hélice, les bases des deux brins se font face et s’apparient toujours de la même façon : **A avec T** (2 liaisons hydrogène), **G avec C** (3 liaisons hydrogène). C’est la règle de **complémentarité**.

Ce n’est pas une convention : les atomes δ+ et δ− ne s’alignent que pour ces deux paires. A en face de C, par exemple, ne colle pas.

Les deux brins vont aussi en sens inverse : l’un de 5′ vers 3′, l’autre de 3′ vers 5′. On dit qu’ils sont **antiparallèles**.

Conséquence géniale : un brin suffit pour reconstruire l’autre. C’est le principe de la copie de l’ADN.
`,
      tryIt: 'Complète le brin du bas. Remarque la taille des pièces : une grande en face d’une petite.',
      keep: 'A–T (2 liaisons), G–C (3 liaisons). Les deux brins sont complémentaires et antiparallèles.',
    },
    {
      title: 'La double hélice en 3D',
      body: `
Les deux brins s’enroulent l’un autour de l’autre en une **double hélice**. Sa structure a été décrite en 1953 par James Watson et Francis Crick, en s’appuyant notamment sur les images de diffraction aux rayons X obtenues par Rosalind Franklin.

Quelques mesures : environ 2 nanomètres de diamètre et un tour complet toutes les 10 paires de bases environ, soit à peu près 3,4 nanomètres.

La rampe sucre-phosphate est à l’extérieur, au contact de l’eau. Les bases sont à l’intérieur, empilées comme les marches d’un escalier en colimaçon. Les deux sillons de l’hélice, un grand et un petit, permettent à certaines protéines de « lire » les bases sans ouvrir l’ADN.
`,
      tryIt: 'Fais tourner l’hélice. Passe en vue de dessus pour voir l’escalier en colimaçon.',
      keep: 'Rampe sucre-phosphate dehors, bases dedans. 2 nm de large, un tour toutes les 10 paires environ.',
    },
    {
      title: '2 mètres d’ADN dans un noyau',
      body: `
Mis bout à bout, les 46 chromosomes d’une cellule font environ 2 mètres d’ADN. Et tout ça tient dans un noyau de quelques micromètres.

Le secret : l’enroulement. L’ADN fait un peu moins de deux tours autour de petites bobines de protéines, les **histones**. Chaque bobine enroulée forme un **nucléosome** : on dirait un collier de perles. Les perles se resserrent en une fibre, qui se replie encore.

Juste avant la division, chaque chromosome est condensé au maximum : c’est la forme en X qu’on voit au microscope, deux copies identiques collées au centre.

Ce rangement n’est pas qu’une question de place. Un gène très enroulé est difficile à lire : la cellule ouvre ou ferme ces zones pour allumer ou éteindre des gènes.
`,
      tryIt: 'Fais défiler les niveaux d’enroulement.',
      keep: 'ADN → nucléosomes → fibre → chromosome. L’enroulement range l’ADN et contrôle quels gènes sont lisibles.',
    },
    {
      title: 'Copier l’ADN avant chaque division',
      body: `
Avant de se diviser, une cellule doit copier tout son ADN : environ 6 milliards de bases, puisqu’elle a deux exemplaires de 3 milliards.

Une enzyme, l’**hélicase**, ouvre la double hélice comme une fermeture éclair. Des **ADN polymérases** lisent chaque brin et ajoutent en face la base complémentaire. On obtient deux doubles hélices identiques, chacune avec un brin ancien et un brin neuf.

La polymérase se relit au fur et à mesure et corrige ses erreurs, puis d’autres systèmes repassent derrière. Résultat : moins d’une erreur par milliard de bases copiées.

Moins d’une sur un milliard, mais sur 6 milliards de bases, il peut quand même rester quelques erreurs à chaque division. Multiplie par le nombre énorme de divisions au cours d’une vie : c’est l’une des sources des mutations, donc du cancer.
`,
      tryIt: 'Observe la fourche avancer. Les erreurs en rouge sont repérées puis corrigées.',
      keep: 'L’hélicase ouvre, la polymérase copie et se relit. Très fiable, mais pas parfait.',
    },
  ],

  scenes: {
    mol3d: {
      caption: MOLECULE_CAPTION_FR,
      molecules: {
        dAMP: { button: 'Nucléotide', note: NUCLEOTIDE_NOTE },
        adenine: { button: 'A', note: 'Adénine (A) : une purine, deux anneaux soudés. S’apparie avec T.' },
        guanine: { button: 'G', note: 'Guanine (G) : une purine, deux anneaux. S’apparie avec C.' },
        thymine: { button: 'T', note: 'Thymine (T) : une pyrimidine, un seul anneau, avec un groupe CH₃.' },
        cytosine: { button: 'C', note: 'Cytosine (C) : une pyrimidine, un seul anneau.' },
      },
      groups: {
        all: { button: 'Tout', note: NUCLEOTIDE_NOTE },
        phosphate: {
          button: 'Phosphate',
          note: 'Le phosphate porte des charges négatives : l’ADN est une molécule chargée négativement.',
        },
        sucre: {
          button: 'Sucre',
          note: 'Le désoxyribose : un anneau de 4 carbones et 1 oxygène, plus un 5ᵉ carbone qui le relie au phosphate.',
        },
        base: {
          button: 'Base',
          note: 'Ici l’adénine (A). Ses azotes et ses oxygènes forment les liaisons hydrogène avec la base d’en face.',
        },
      },
    },
    pairing: {
      ariaLabel: 'Appariement des bases',
      undo: 'Annuler',
      solution: 'Solution',
      intro: 'Le brin du haut est le début du gène KRAS. Construis celui du bas.',
      correct: (top, bottom, bonds) => `Oui : ${top} s’apparie avec ${bottom} par ${bonds} liaisons hydrogène.`,
      complete:
        'Brin complet ! Chaque paire a la même longueur totale : une grande pièce (purine) en face d’une petite (pyrimidine).',
      twoPurines: (tried, top) => `${tried} et ${top} sont deux grandes purines : elles ne tiennent pas en face.`,
      twoPyrimidines: (tried, top) => `${tried} et ${top} sont deux petites pyrimidines : elles ne se touchent pas.`,
      misaligned: (tried, top) => `les liaisons hydrogène de ${tried} ne s’alignent pas avec celles de ${top}.`,
      wrong: (why, top, wanted) => `Ça ne colle pas : ${why} En face de ${top}, il faut ${wanted}.`,
      solutionShown: 'Voici le brin complémentaire, lu de 3′ vers 5′.',
    },
    helix: {
      sideView: 'Vue de côté',
      topView: 'Vue de dessus',
      pause: 'Pause',
      figures: [
        { value: '2 nm', label: 'de diamètre' },
        { value: '≈ 10', label: 'paires de bases par tour' },
        { value: '≈ 3,4 nm', label: 'par tour' },
      ],
      caption:
        'Modèle simplifié dessiné à l’échelle : rampe sucre-phosphate en bleu, phosphates en orange, bases colorées. Fais glisser pour tourner.',
    },
    pack: {
      ariaLabel: 'Niveaux d’enroulement de l’ADN',
      levels: ['ADN nu', 'Nucléosomes', 'Fibre', 'Chromosome'],
      nakedThickness: '2 nm d’épaisseur',
      beads: 'L’ADN enroulé autour des histones : un collier de perles',
      fibre: 'Les perles se serrent en une fibre épaisse',
      twoCopies: '2 copies identiques',
      chromatids: '(chromatides)',
      centromere: 'centromère',
      figures: [
        { value: '≈ 2 m', label: 'd’ADN par cellule' },
        { value: '46', label: 'chromosomes' },
        { value: '≈ 6 µm', label: 'de noyau' },
      ],
    },
    repl: {
      ariaLabel: 'Fourche de réplication',
      copied: 'copié',
      notCopied: 'pas encore copié',
      helicase: 'hélicase',
      polymerase: 'polymérase',
      basesCopied: 'bases copiées',
      errorsFixed: 'erreurs corrigées',
      errorRate: { value: '< 1', label: 'erreur par milliard après relecture' },
      caption:
        'Brins anciens en noir, brins neufs en bleu. Une erreur apparaît en rouge, puis elle est corrigée. Les erreurs sont très exagérées : une base sur dix ici, moins d’une sur un milliard en réalité.',
    },
  },
};
