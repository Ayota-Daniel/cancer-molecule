import type { LessonContent } from '../../../course/types.ts';
import type { MoleculeLabels } from '../../../scenes/shared/MoleculeScene.tsx';
import type { PeptideLabels } from '../../../scenes/ch1/l6/PeptideScene.tsx';
import type { FoldLabels } from '../../../scenes/ch1/l6/FoldScene.tsx';
import type { EnzymeLabels } from '../../../scenes/ch1/l6/EnzymeScene.tsx';
import type { SignalingRelayLabels } from '../../../scenes/ch1/shared/SignalingRelayScene.tsx';
import { MOLECULE_CAPTION_FR, SIGNALING_RELAY_LABELS_FR } from './shared.ts';

/* Lesson 6 — Proteins: shape makes function. Text copied verbatim from the prototype. */

type Lesson6Labels = {
  mol3d: MoleculeLabels;
  peptide: PeptideLabels;
  fold: FoldLabels;
  enzyme: EnzymeLabels;
  cascade: SignalingRelayLabels;
};

export const lesson6Fr: LessonContent<Lesson6Labels> = {
  title: 'Les protéines',

  steps: [
    {
      title: 'Les acides aminés : une charpente commune, une partie variable',
      body: `
Les protéines sont des chaînes d’**acides aminés**. Il en existe 20 sortes dans les protéines humaines, et tous partagent la même charpente :

- un groupe **amine**, avec un azote, d’un côté ;
- un groupe **acide**, avec deux oxygènes, de l’autre ;
- au centre, un carbone qui porte la **chaîne latérale**, notée R.

C’est la chaîne latérale qui fait la différence : petite ou grande, hydrophile ou hydrophobe, chargée ou non. Ces 20 « lettres » chimiques donnent aux protéines une immense variété.

Compare la **glycine**, dont la chaîne latérale n’est qu’un atome d’hydrogène, et la **valine**, avec un groupe ramifié plus volumineux. Retiens ce duo : c’est exactement la différence entre KRAS normal et KRAS G12V.
`,
      tryIt: 'Isole la chaîne latérale de la glycine, puis celle de la valine.',
      keep: 'Acide aminé = charpente commune + chaîne latérale (R) qui change. 20 sortes.',
    },
    {
      title: 'La liaison peptidique',
      body: `
Les acides aminés s’accrochent par une **liaison peptidique** : le groupe acide de l’un se lie au groupe amine du suivant, en libérant une molécule d’eau. C’est la condensation de la leçon 3.

La chaîne a donc un sens : un début avec une amine libre, l’extrémité **N-terminale**, et une fin avec un acide libre, la **C-terminale**. Le ribosome la fabrique toujours de N vers C.

Une protéine typique compte quelques centaines d’acides aminés. KRAS en a environ 190 ; la titine, une protéine du muscle, plus de 30 000.
`,
      tryIt: 'Relie les acides aminés et regarde les chaînes latérales dépasser de la charpente.',
      keep: 'Liaison peptidique : acide + amine, avec perte d’une molécule d’eau. La chaîne va de N vers C.',
    },
    {
      title: 'Premier repliement : hélices et feuillets',
      body: `
Une chaîne d’acides aminés ne reste pas étirée. Des liaisons hydrogène se forment entre des atomes de la charpente, quelques acides aminés plus loin.

Elles créent deux motifs très fréquents, les **structures secondaires** :

- l’**hélice alpha**, un ressort d’environ 3,6 acides aminés par tour ;
- le **feuillet bêta**, des segments étirés posés côte à côte comme une feuille plissée.

On nomme les niveaux : la séquence des acides aminés est la structure **primaire** ; les hélices et feuillets, la structure **secondaire**.
`,
      tryIt: 'Passe de la chaîne étirée à l’hélice. Fais tourner pour voir le ressort.',
      keep: 'Structure primaire = la séquence. Secondaire = hélices et feuillets, tenus par des liaisons hydrogène.',
    },
    {
      title: 'Le repliement final : une forme unique',
      body: `
Ensuite, toute la chaîne se replie en une forme compacte : la structure **tertiaire**. Le moteur principal est l’effet hydrophobe de la leçon 3 : les acides aminés hydrophobes (orange) se cachent au cœur, les hydrophiles (bleus) restent en surface, au contact de l’eau.

Ce repliement est dicté par la séquence : même séquence, même forme. Certaines protéines s’assemblent ensuite à plusieurs, c’est la structure **quaternaire** (l’hémoglobine compte 4 chaînes).

Conséquence directe : changer un seul acide aminé peut modifier la forme, donc le travail de la protéine. C’est le cœur de la leçon suivante.
`,
      tryIt: 'Replie la chaîne et observe où vont les billes orange.',
      keep: 'Hydrophobes au centre, hydrophiles dehors. La séquence décide de la forme.',
    },
    {
      title: 'La forme fait la fonction : les enzymes',
      body: `
Beaucoup de protéines sont des **enzymes** : elles accélèrent des réactions chimiques, souvent des millions de fois. Sans elles, la plupart des réactions de la cellule seraient beaucoup trop lentes.

Chaque enzyme a un **site actif**, une poche dont la forme correspond à sa molécule cible, le **substrat**. Le substrat s’y loge, la réaction a lieu, les produits repartent, et l’enzyme recommence.

Si une mutation déforme la poche, le substrat ne rentre plus : l’enzyme ne fonctionne plus. À l’inverse, beaucoup de médicaments anticancer sont conçus pour boucher la poche d’une protéine précise.
`,
      tryIt: 'Regarde l’enzyme travailler, puis déforme sa poche.',
      keep: 'Site actif = poche à la forme du substrat. Forme changée → fonction perdue.',
    },
    {
      title: 'Des protéines qui se passent le message',
      body: `
Une cellule normale ne se divise pas d’elle-même : elle attend un **facteur de croissance** venu de l’extérieur. Le message traverse la cellule comme un relais :

1. le facteur se fixe sur un **récepteur** planté dans la membrane ;
2. le récepteur active **KRAS**, qui échange son GDP contre un GTP et passe sur ON ;
3. KRAS active **RAF**, qui active **MEK**, qui active **ERK** ;
4. ERK agit dans le noyau et allume les gènes de la division.

Puis KRAS s’éteint : il coupe son GTP en GDP, aidé par une protéine partenaire, **GAP**. Le relais s’arrête jusqu’au prochain signal.

C’est l’une des voies de signalisation les plus étudiées en cancérologie.
`,
      tryIt: 'Envoie plusieurs facteurs de croissance : un signal = un ordre de division, pas plus.',
      keep: 'Facteur → récepteur → KRAS → RAF → MEK → ERK → noyau. KRAS s’éteint après chaque signal : c’est le frein.',
    },
  ],

  scenes: {
    mol3d: {
      caption: MOLECULE_CAPTION_FR,
      molecules: {
        glycine: {
          button: 'Glycine',
          note: 'Glycine (Gly, G) : la plus petite. Sa chaîne latérale est un simple hydrogène.',
        },
        alanine: { button: 'Alanine', note: 'Alanine (Ala, A) : chaîne latérale CH₃.' },
        valine: {
          button: 'Valine',
          note: 'Valine (Val, V) : chaîne latérale ramifiée, plus grosse et hydrophobe.',
        },
      },
      groups: {
        all: { button: 'Tout', note: '' },
        chaine: {
          button: 'Charpente',
          note: 'La charpente commune : amine (N), carbone central, acide (C et deux O).',
        },
        laterale: {
          button: 'Chaîne latérale',
          note: 'La chaîne latérale : la seule partie qui change d’un acide aminé à l’autre.',
        },
      },
    },
    peptide: {
      ariaLabel: 'Acides aminés reliés par des liaisons peptidiques',
      link: 'Relier',
      nTerminal: 'N-terminal',
      cTerminal: 'C-terminal',
      done: 'Une chaîne de 6 acides aminés : 5 liaisons peptidiques, 5 molécules d’eau libérées.',
    },
    fold: {
      shapes: { line: 'Étirée', helix: 'Hélice', globule: 'Repliée' },
      hydrophobic: 'acide aminé hydrophobe',
      hydrophilic: 'hydrophile',
      caption: 'Modèle simplifié, une bille par acide aminé.',
    },
    enzyme: {
      ariaLabel: 'Enzyme et substrat',
      enzyme: 'enzyme',
      reactions: 'réactions :',
      deformPocket: 'Déformer la poche (mutation)',
      substrateFits: 'Le substrat se loge dans le site actif…',
      substrateCut: '…il est coupé en deux produits, qui repartent.',
      pocketDeformed: 'La poche est déformée : le substrat ne rentre plus.',
    },
    cascade: SIGNALING_RELAY_LABELS_FR,
  },
};
