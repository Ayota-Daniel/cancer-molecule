import type { LessonContent } from '../../../course/types.ts';
import type { BohrLabels } from '../../../scenes/ch1/l2/BohrScene.tsx';
import type { BondLabels } from '../../../scenes/ch1/l2/BondScene.tsx';
import type { MoleculeLabels } from '../../../scenes/shared/MoleculeScene.tsx';
import type { PolarLabels } from '../../../scenes/ch1/l2/PolarScene.tsx';
import type { HydrogenBondLabels } from '../../../scenes/ch1/l2/HydrogenBondScene.tsx';
import type { MeltLabels } from '../../../scenes/ch1/l2/MeltScene.tsx';
import { MOLECULE_CAPTION_FR } from './shared.ts';

/* Lesson 2 — Atoms and bonds. Text copied verbatim from the prototype. */

type Lesson2Labels = {
  bohr: BohrLabels;
  bond: BondLabels;
  mol3d: MoleculeLabels;
  polar: PolarLabels;
  hbond: HydrogenBondLabels;
  melt: MeltLabels;
};

function plural(count: number): string {
  return count > 1 ? 's' : '';
}

export const lesson2Fr: LessonContent<Lesson2Labels> = {
  title: 'Atomes et liaisons',

  steps: [
    {
      title: 'Qu’est-ce qu’un atome ?',
      body: `
Tout ce qui t’entoure, toi compris, est fait d’**atomes**. Un atome mesure environ un dixième de milliardième de mètre.

Il a deux parties :

- un **noyau** minuscule au centre, fait de **protons** (charge +) et de **neutrons** (sans charge) ;
- des **électrons** (charge −) qui se déplacent autour, rangés en **couches**.

Le nombre de protons définit l’élément : 1 pour l’hydrogène, 6 pour le carbone, 7 pour l’azote, 8 pour l’oxygène. Un atome neutre a autant d’électrons que de protons.

La règle qui va tout expliquer : la première couche est pleine avec 2 électrons, la suivante avec 8. Un atome dont la couche externe n’est pas pleine cherche à la compléter en **partageant** des électrons avec d’autres atomes.
`,
      tryIt: 'Change d’atome et compte les places vides sur la couche externe.',
      keep: 'Électrons manquants sur la couche externe = nombre de liaisons : H 1, O 2, N 3, C 4.',
    },
    {
      title: 'La liaison covalente : partager pour compléter',
      body: `
Deux atomes d’hydrogène ont chacun 1 électron, alors qu’il leur en faudrait 2. Solution : ils mettent leurs électrons en commun. Les deux électrons tournent désormais autour des deux noyaux à la fois. C’est une **liaison covalente** : une paire d’électrons partagée.

Le carbone a 4 électrons externes et il lui en manque 4. Il forme donc 4 liaisons, par exemple avec 4 hydrogènes : c’est le méthane, CH₄.

Deux atomes peuvent aussi partager deux paires : c’est une **liaison double**, fréquente dans l’ADN et les protéines.

Ces liaisons sont **solides**. À la température du corps, elles ne cassent pas toutes seules : il faut une réaction chimique, souvent aidée par une enzyme. Elles forment la charpente de toutes les molécules du vivant.
`,
      tryIt: 'Lance l’animation H + H, puis celle du carbone.',
      keep: 'Liaison covalente = paire d’électrons partagée. Solide : c’est la charpente des molécules.',
    },
    {
      title: 'Les molécules ont une forme en 3D',
      body: `
Les liaisons ne partent pas dans n’importe quelle direction. Les paires d’électrons se repoussent et s’écartent au maximum. Autour d’un carbone à 4 liaisons, elles pointent vers les coins d’un **tétraèdre**, avec des angles d’environ 109°.

Conséquence capitale : chaque molécule a une **forme 3D** précise. En biologie, la forme compte autant que la composition. Deux molécules se reconnaissent parce que leurs formes s’emboîtent, comme une clé dans une serrure.

Code couleur : carbone gris foncé, hydrogène blanc, oxygène rouge, azote bleu, phosphore orange.
`,
      tryIt: 'Fais tourner le méthane, l’eau et le glucose. Compare leurs formes.',
      keep: 'Les liaisons ont des directions fixes : chaque molécule a une forme, et la forme décide de ce qu’elle peut faire.',
    },
    {
      title: 'La polarité : l’oxygène tire les électrons',
      body: `
Dans une liaison, les électrons ne sont pas toujours partagés équitablement. L’oxygène les attire beaucoup plus fort que l’hydrogène. Dans l’eau, les électrons passent donc plus de temps près de l’oxygène.

Résultat : l’oxygène porte une petite charge négative (notée δ−) et les hydrogènes une petite charge positive (δ+). On dit que la molécule est **polaire**, comme un minuscule aimant à deux pôles.

L’azote fait la même chose. Or l’oxygène et l’azote sont partout dans l’ADN et les protéines : ces petites charges vont servir de « velcro » moléculaire.
`,
      tryIt: 'Regarde le nuage d’électrons glisser vers l’oxygène.',
      keep: 'O et N attirent les électrons : ils deviennent légèrement négatifs, les H voisins légèrement positifs.',
    },
    {
      title: 'La liaison hydrogène : un aimant faible',
      body: `
Un hydrogène δ+ d’une molécule est attiré par un oxygène ou un azote δ− d’une autre molécule. Cette attraction s’appelle une **liaison hydrogène** (les pointillés).

Elle est plus de 20 fois plus faible qu’une liaison covalente. Dans l’eau liquide, les molécules bougent sans arrêt : ces liaisons se font et se défont en permanence.

Leur faiblesse est leur force. Une seule ne tient presque rien, mais des milliers ensemble tiennent solidement, et on peut quand même les ouvrir sans rien casser. C’est exactement ce dont l’ADN a besoin : ses deux brins sont collés par des liaisons hydrogène.
`,
      tryIt: 'Observe les pointillés apparaître et disparaître quand les molécules d’eau se croisent.',
      keep: 'Liaison hydrogène = attraction entre δ+ et δ−. Faible et réversible, elle colle les deux brins de l’ADN.',
    },
    {
      title: 'Expérience : chauffer l’ADN',
      body: `
Voici un petit morceau d’ADN. Chaque brin est une chaîne d’atomes reliés par des liaisons covalentes. Entre les deux brins, les bases se tiennent par des liaisons hydrogène : 2 entre A et T, 3 entre G et C.

Quand on chauffe, les molécules s’agitent de plus en plus. Vers 90 à 95 °C, l’agitation suffit à rompre les liaisons hydrogène : les brins se séparent. Les liaisons covalentes, elles, tiennent.

Ce n’est pas qu’une expérience d’école : les tests PCR commencent exactement ainsi, vers 95 °C. Et dans la cellule, des enzymes ouvrent l’ADN localement, sans chaleur, pour le lire ou le copier.
`,
      tryIt: 'Monte doucement la température et regarde à quel moment les brins lâchent.',
      keep: 'Chaleur → agitation → les liaisons hydrogène cèdent en premier, les liaisons covalentes restent.',
    },
  ],

  scenes: {
    bohr: {
      ariaLabel: 'Modèle d’un atome',
      elementNames: { H: 'Hydrogène', C: 'Carbone', N: 'Azote', O: 'Oxygène' },
      particles: (protons, neutrons) => `${protons} proton${plural(protons)} · ${neutrons} neutron${plural(neutrons)}`,
      electrons: (count) => `${count} électron${plural(count)}`,
      outerShell: (outer, capacity) => `Couche externe : ${outer} sur ${capacity}`,
      missing: (count) => `Il en manque ${count} → ${count} liaison${plural(count)}`,
      caption: 'Modèle simplifié : en réalité, les électrons forment des nuages plutôt que des orbites nettes.',
    },
    bond: {
      ariaLabel: 'Formation d’une liaison covalente',
      hydrogenButton: 'H + H → H₂',
      carbonButton: 'Le carbone : CH₄',
      hydrogenStart: 'Chaque hydrogène a 1 électron. Il lui en faudrait 2.',
      hydrogenDone: 'Ils partagent leur paire d’électrons : liaison covalente, H₂.',
      carbonDone: 'Le carbone partage 4 paires : 4 liaisons. Sa couche externe est pleine (8).',
    },
    mol3d: {
      caption: MOLECULE_CAPTION_FR,
      molecules: {
        methane: { button: 'Méthane', note: 'CH₄ : 4 liaisons qui pointent vers les coins d’un tétraèdre.' },
        eau: {
          button: 'Eau',
          note: 'H₂O : la molécule est coudée (environ 104°), pas droite. Ça compte pour l’étape suivante.',
        },
        glucose: {
          button: 'Glucose',
          note: 'C₆H₁₂O₆ : un anneau de 5 carbones et 1 oxygène. Le sucre principal de tes cellules.',
        },
      },
    },
    polar: {
      ariaLabel: 'Molécule d’eau polaire',
      electronsMove: 'Les électrons de liaison…',
      electronsNearOxygen: '…passent plus de temps près de l’oxygène.',
      replay: 'Rejouer',
    },
    hbond: {
      ariaLabel: 'Molécules d’eau et liaisons hydrogène',
      strengthTitle: 'Solidité d’une liaison (ordre de grandeur)',
      covalent: 'Covalente',
      hydrogen: 'Hydrogène',
    },
    melt: {
      ariaLabel: 'Deux brins d’ADN reliés par des liaisons hydrogène',
      covalentLegend: 'covalentes',
      hydrogenLegend: 'hydrogène',
      temperatureLabel: 'Température :',
      temperatureValue: (celsius) => `${celsius} °C${celsius === 37 ? ' (ton corps)' : ''}`,
      strandsHold:
        'Les brins restent collés : les molécules s’agitent, mais des milliers de liaisons hydrogène tiennent ensemble.',
      bondsLoosen: 'L’agitation devient forte : les liaisons hydrogène commencent à lâcher…',
      strandsSeparate: 'Brins séparés ! Les liaisons covalentes de chaque brin n’ont pas bougé.',
    },
  },
};
