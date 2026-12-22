import type { LessonContent } from '../../../course/types.ts';
import type { SentenceLabels } from '../../../scenes/ch1/l7/SentenceScene.tsx';
import type { EffectsLabels } from '../../../scenes/ch1/l7/EffectsScene.tsx';
import type { CausesLabels } from '../../../scenes/ch1/l7/CausesScene.tsx';
import type { RepairLabels } from '../../../scenes/ch1/l7/RepairScene.tsx';
import type { KrasLabLabels } from '../../../scenes/ch1/l7/KrasLabScene.tsx';
import type { SignalingRelayLabels } from '../../../scenes/ch1/shared/SignalingRelayScene.tsx';
import type { HitsLabels } from '../../../scenes/ch1/l7/HitsScene.tsx';
import type { KrasStructureLabels } from '../../../scenes/ch1/l7/KrasStructureScene.tsx';
import { AMINO_ACID_NAMES_FR } from '../aminoAcids.ts';
import { SIGNALING_RELAY_LABELS_FR } from './shared.ts';

/* Lesson 7 — Mutations. Text copied verbatim from the prototype. */

type Lesson7Labels = {
  sentence: SentenceLabels;
  effects: EffectsLabels;
  causes: CausesLabels;
  repair: RepairLabels;
  lab: KrasLabLabels;
  cascade: SignalingRelayLabels;
  structure: KrasStructureLabels;
  hits: HitsLabels;
};

export const lesson7Fr: LessonContent<Lesson7Labels> = {
  title: 'Les mutations',

  steps: [
    {
      title: 'Trois façons de changer une lettre',
      body: `
Une **mutation** est un changement dans la séquence de l’ADN. Pour en voir l’effet, lis la phrase par mots de trois lettres, comme le ribosome lit les codons.

- **Substitution** : une lettre est remplacée par une autre. Un seul mot change.
- **Insertion** : une lettre est ajoutée.
- **Délétion** : une lettre est supprimée.

Avec une insertion ou une délétion, tout le découpage en groupes de trois est décalé : les mots suivants deviennent du charabia. C’est un **décalage du cadre de lecture**, souvent désastreux pour la protéine.

Il existe aussi de bien plus grandes mutations : des morceaux de chromosome perdus, dupliqués ou déplacés. Elles sont fréquentes dans les cellules cancéreuses.
`,
      tryIt: 'Essaie les trois types de mutation et lis le résultat.',
      keep: 'Substitution : un codon change. Insertion ou délétion : tout ce qui suit est décalé.',
    },
    {
      title: 'Quel effet sur la protéine ?',
      body: `
Une substitution peut avoir trois effets, selon le codon obtenu :

- **silencieuse** : le nouveau codon donne le même acide aminé, grâce à la redondance du code ;
- **faux-sens** : un acide aminé est remplacé par un autre. L’effet va de nul à catastrophique, selon l’endroit ;
- **non-sens** : le codon devient un codon stop. La protéine est coupée court et, le plus souvent, ne fonctionne plus.

Pour le cancer, les deux derniers comptent : un faux-sens peut **suractiver** une protéine d’accélération, un non-sens peut **détruire** une protéine de freinage.
`,
      tryIt: 'Touche n’importe quelle lettre pour la changer, ou essaie les trois exemples.',
      keep: 'Silencieuse : rien ne change. Faux-sens : un acide aminé change. Non-sens : la protéine est tronquée.',
    },
    {
      title: 'D’où viennent les mutations ?',
      body: `
Les changements génétiques qui mènent au cancer ont trois grandes origines :

- **des erreurs de copie** lors des divisions cellulaires. C’est la cause la plus banale : elle touche tout le monde ;
- **l’environnement** : les rayons UV du soleil soudent deux bases voisines, des substances de la fumée de tabac se collent à l’ADN et le déforment ;
- **l’hérédité** : certaines mutations sont transmises par un parent et présentes dans toutes les cellules dès la naissance.

Le cancer lui-même ne se transmet pas des parents aux enfants. Ce qui peut l’être, c’est une mutation qui augmente le risque. La grande majorité des cancers viennent de mutations acquises au cours de la vie.
`,
      tryIt: 'Déclenche chaque cause et regarde ce qu’elle fait à l’ADN.',
      keep: 'Erreurs de copie, environnement (UV, tabac…), hérédité. La plupart des mutations sont acquises au cours de la vie.',
    },
    {
      title: 'La cellule répare (presque) tout',
      body: `
L’ADN est abîmé en permanence, mais la cellule a des équipes de réparation. Elles patrouillent, repèrent les bases endommagées ou mal appariées et les remplacent, en se servant de l’autre brin comme modèle.

Si les dégâts sont trop importants, la protéine **p53** stoppe la division pour laisser le temps de réparer, ou déclenche l’apoptose. On la surnomme « la gardienne du génome » : elle sera la vedette du chapitre 2.

Problème : les gènes de réparation peuvent eux-mêmes être mutés. Les mutations héritées des gènes **BRCA1** et **BRCA2**, qui servent à réparer l’ADN, augmentent fortement le risque de cancer du sein et de l’ovaire. Sans réparation, les mutations s’accumulent beaucoup plus vite.
`,
      tryIt: 'Regarde les enzymes réparer, puis mets la réparation en panne.',
      keep: 'La réparation corrige l’immense majorité des dégâts. Si elle tombe en panne, les mutations s’accumulent.',
    },
    {
      title: 'KRAS G12 : une lettre, un interrupteur bloqué',
      body: `
Retour au codon 12 de KRAS : normalement **GGT**, qui donne une glycine. Une seule lettre changée, GGT → GTT, et c’est une valine. Cette mutation s’appelle **G12V** : glycine (G), position 12, devenue valine (V). Il existe aussi G12D, G12C et d’autres.

La glycine est minuscule. Une chaîne latérale plus grosse à cette place gêne GAP, la protéine qui aide KRAS à couper son GTP. KRAS reste alors bloqué sur **ON**.

Les mutations des codons 12, 13 et 61 de KRAS sont fréquentes dans les cancers du pancréas, du côlon et du poumon. Un gène comme KRAS, qui pousse à la croissance quand il est suractivé, s’appelle un **oncogène**.
`,
      tryIt: 'Change les lettres du codon 12 ou essaie les mutations connues, puis regarde les cellules.',
      keep: 'Faux-sens au codon 12 → KRAS bloqué sur ON. Un gène d’accélération suractivé est un oncogène.',
    },
    {
      title: 'Le relais qui ne s’arrête plus',
      body: `
Voici le même relais qu’à la leçon 6, mais avec KRAS G12V. Plus besoin de facteur de croissance : KRAS est allumé en permanence, et GAP n’arrive plus à l’éteindre.

RAF, MEK et ERK reçoivent le signal sans arrêt. Le noyau reçoit l’ordre « divise-toi » encore et encore.

C’est le premier trait des cellules cancéreuses vu à la leçon 1 : se diviser sans attendre de signal. Tu sais maintenant pourquoi, au niveau des molécules.

Longtemps, KRAS a été jugé « impossible à cibler ». Depuis 2021, des médicaments visant précisément KRAS G12C, comme le sotorasib, sont autorisés pour certains cancers du poumon.
`,
      tryIt: 'Compare avec la leçon 6 : ici, personne n’envoie de signal, et le compteur grimpe quand même.',
      keep: 'KRAS bloqué sur ON = ordre de division permanent.',
    },
    {
      // Added in phase 4, not in the prototype: new text, approved as is by the owner (2026-12-21).
      title: 'KRAS en vrai : la protéine en 3D',
      body: `
Jusqu’ici, KRAS était un rond sur un schéma. Voici sa vraie forme, mesurée atome par atome par **cristallographie aux rayons X** et rendue publique dans la **Protein Data Bank** (PDB), la grande base de données des structures de protéines.

Le ruban suit la chaîne des acides aminés : les spirales sont des hélices alpha, les flèches des feuillets bêta. La **glycine 12**, en rose, touche presque le GDP que tient KRAS : moins d’un demi-nanomètre les sépare. C’est pour ça qu’une chaîne latérale plus grosse à cet endroit peut gêner GAP, comme on l’a vu.

Dans la structure 6OIM, la position 12 porte une **cystéine** : c’est KRAS G12C. Le sotorasib s’accroche directement à cette cystéine, par une liaison covalente. Dans cette structure, KRAS tient un GDP : il est sur OFF, avec le médicament installé juste à côté.
`,
      tryIt: 'Fais tourner KRAS et trouve la position 12 en rose. Puis passe à KRAS G12C avec le sotorasib.',
      keep: 'La vraie forme de KRAS est connue atome par atome. La position 12 touche la poche du GDP ; le sotorasib s’accroche à la cystéine de KRAS G12C.',
    },
    {
      title: 'Un cancer, c’est plusieurs erreurs',
      body: `
Une seule mutation, même sur KRAS, ne suffit généralement pas. Le corps a d’autres freins : p53, l’apoptose, le système immunitaire… Un cancer apparaît quand plusieurs changements s’accumulent dans la même lignée de cellules, souvent sur de nombreuses années.

Chaque mutation utile à la cellule lui donne un petit avantage. Ses filles en héritent, se multiplient un peu plus, et l’une d’elles finit par acquérir la mutation suivante.

- Les mutations qui font avancer le cancer sont dites **conductrices** (en anglais, *drivers*) ;
- la plupart des autres sont des **passagères**, sans effet.

C’est pour ça que le risque augmente avec l’âge, et qu’une mutation héritée, qui donne une étape d’avance, fait souvent apparaître le cancer plus tôt.
`,
      tryIt: 'Lance la chronologie, puis recommence avec une mutation héritée.',
      keep: 'Cancer = accumulation de plusieurs mutations conductrices dans une même lignée de cellules, au fil des années.',
    },
  ],

  scenes: {
    sentence: {
      ariaLabel: 'Phrase lue par groupes de trois lettres',
      sentence: 'TONAMIVITICI',
      words: ['TON', 'AMI', 'VIT', 'ICI'],
      substitution: { index: 4, letter: 'E' },
      insertion: { index: 3, letter: 'X' },
      deletionIndex: 3,
      substitutionButton: 'Substitution',
      insertionButton: 'Insertion',
      deletionButton: 'Délétion',
      originalButton: 'Phrase d’origine',
      originalMessage: 'Lue par groupes de 3 : TON AMI VIT ICI.',
      substitutionMessage: 'Substitution : un seul groupe est touché (AMI → AEI). Le reste se lit toujours.',
      insertionMessage: 'Insertion : un X s’ajoute, tout le découpage glisse d’un cran. Tout ce qui suit devient du charabia.',
      deletionMessage: 'Délétion : le A disparaît, le cadre de lecture est décalé jusqu’au bout.',
    },
    effects: {
      aminoAcidNames: AMINO_ACID_NAMES_FR,
      stop: 'STOP',
      letterLabel: (codonNumber, letterNumber, base) => `Codon ${codonNumber}, lettre ${letterNumber} : ${base}`,
      silentExample: 'Silencieuse (codon 12)',
      missenseExample: 'Faux-sens (codon 12)',
      nonsenseExample: 'Non-sens (codon 4)',
      normalSequence: 'Séquence normale',
      names: { none: 'Normal', silent: 'Silencieuse', missense: 'Faux-sens', nonsense: 'Non-sens' },
      normalMessage: 'Le début réel de KRAS. Touche une lettre pour la muter.',
      silentMessage: (before, after, aminoAcid) => `${before} → ${after} : toujours ${aminoAcid}. La protéine ne change pas.`,
      nonsenseMessage: (before, after, length) =>
        `${before} → ${after} : codon stop. La protéine s’arrête après ${length} acides aminés au lieu de ≈ 190.`,
      missenseMessage: (before, after, oldAminoAcid, newAminoAcid, name) =>
        `${before} → ${after} : ${oldAminoAcid} remplacée par ${newAminoAcid} (${name}).`,
    },
    causes: {
      ariaLabel: 'Causes de mutations',
      copyButton: 'Erreur de copie',
      uvButton: 'UV du soleil',
      smokeButton: 'Fumée de tabac',
      inheritedButton: 'Héritée',
      choose: 'Choisis une cause de mutation.',
      copyMessage: 'La polymérase place une mauvaise base et la relecture la rate : la nouvelle copie porte une mutation.',
      uvMessage:
        'Les UV soudent deux T voisins entre eux (un « dimère »). L’ADN se tord, et la copie suivante risque de se tromper à cet endroit.',
      smokeMessage:
        'Certaines substances de la fumée se collent à une base (souvent un G) et la déforment : la polymérase se trompe en la copiant.',
      inheritedMessage:
        'Une mutation héritée d’un parent est présente dès la naissance, dans toutes les cellules du corps. Elle donne une étape d’avance, pas un cancer certain.',
    },
    repair: {
      ariaLabel: 'Réparation de l’ADN',
      breakRepair: 'Réparation en panne',
      damages: 'dégâts apparus',
      repaired: 'réparés',
      mutations: 'devenus des mutations',
    },
    lab: {
      aminoAcidNames: AMINO_ACID_NAMES_FR,
      caption: 'Touche une lettre du codon 12 pour la changer (G → A → T → C).',
      letterLabel: (letterNumber, base) => `Lettre ${letterNumber} : ${base}`,
      presets: { GGT: 'Normal', GTT: 'G12V', GAT: 'G12D', TGT: 'G12C', GGC: 'Silencieuse' },
      normal: 'Séquence normale : GGT donne une glycine.',
      silent: (codon) => `Mutation silencieuse : ${codon} donne toujours une glycine.`,
      stop: 'Codon stop : KRAS est tronqué, donc détruit plutôt que suractivé. Ce n’est pas ce qu’on observe dans ces cancers.',
      observedInCancers: (aminoAcid) =>
        `La glycine devient ${aminoAcid}. Mutation retrouvée dans des cancers : la chaîne latérale gêne GAP, KRAS reste sur ON.`,
      otherSubstitution: (aminoAcid) =>
        `La glycine devient ${aminoAcid}. Pas parmi les plus fréquentes, mais toute chaîne latérale à cette place gêne le frein.`,
      switchStuck: 'Interrupteur KRAS : bloqué sur ON',
      switchNormal: 'Interrupteur KRAS : s’allume puis s’éteint',
    },
    cascade: SIGNALING_RELAY_LABELS_FR,
    structure: {
      buttons: { normal: 'KRAS normal (4OBE)', g12c: 'KRAS G12C + sotorasib (6OIM)' },
      notes: {
        normal: 'KRAS normal tenant son GDP. La glycine 12 est la sphère rose, au bord de la poche du GDP.',
        g12c: 'KRAS G12C : la cystéine 12 (rose) est accrochée au sotorasib (jaune), juste à côté du GDP.',
      },
      legend: { position12: 'position 12', nucleotide: 'GDP', drug: 'sotorasib' },
      caption:
        'Vraies structures mesurées aux rayons X (Protein Data Bank). Fais glisser pour tourner. La protéine de 6OIM porte aussi trois petites modifications faites pour la cristallisation.',
    },
    hits: {
      ariaLabel: 'Accumulation de mutations au fil des années',
      birth: 'naissance',
      yearsLater: 'des années plus tard',
      play: 'Lancer',
      withInherited: 'Avec une mutation héritée',
      stages: [
        'Une cellule normale.',
        '1ʳᵉ mutation conductrice (par exemple KRAS) : la cellule se divise un peu plus.',
        '2ᵉ mutation (par exemple p53 perdue) : les freins lâchent, le petit clone grossit.',
        '3ᵉ mutation : le clone échappe aux contrôles restants.',
        'Une tumeur : des milliards de cellules, toutes issues de la même cellule de départ.',
      ],
      inheritedStart:
        'Mutation héritée : dès la naissance, chaque cellule porte déjà une mutation. Une étape d’avance.',
      inheritedEnd: 'Avec une étape d’avance, la tumeur arrive plus tôt sur la ligne du temps.',
    },
  },
};
