import type { LessonContent } from '../../../course/types.ts';
import type { CellWaterLabels } from '../../../scenes/ch1/l3/CellWaterScene.tsx';
import type { OilWaterLabels } from '../../../scenes/ch1/l3/OilWaterScene.tsx';
import type { PolymerLabels } from '../../../scenes/ch1/l3/PolymerScene.tsx';
import type { MoleculeLabels } from '../../../scenes/shared/MoleculeScene.tsx';
import type { MembraneLabels } from '../../../scenes/ch1/l3/MembraneScene.tsx';
import type { FamiliesLabels } from '../../../scenes/ch1/l3/FamiliesScene.tsx';
import { MOLECULE_CAPTION_FR } from './shared.ts';

/* Lesson 3 — Water and the four families of molecules. Text copied verbatim from the prototype. */

type Lesson3Labels = {
  cell: CellWaterLabels;
  oil: OilWaterLabels;
  polymer: PolymerLabels;
  mol3d: MoleculeLabels;
  membrane: MembraneLabels;
  fam: FamiliesLabels;
};

export const lesson3Fr: LessonContent<Lesson3Labels> = {
  title: 'L’eau et les quatre familles',

  steps: [
    {
      title: 'Une cellule, c’est surtout de l’eau',
      body: `
Avant les grandes molécules, il y a l’eau. Elle représente environ 70 % de la masse d’une cellule, et toute la chimie de la vie se passe dans l’eau.

Le reste, environ 30 %, est fait surtout de quatre familles de grandes molécules : les **protéines** (la part la plus importante), les **acides nucléiques** (ADN et ARN), les **lipides** et les **glucides**. S’y ajoutent des ions, comme le sodium ou le potassium, et de petites molécules.

Ces familles sont presque toutes construites sur une charpente de carbone, avec les atomes de la leçon précédente.
`,
      tryIt: 'Regarde la cellule se remplir.',
      keep: 'Une cellule : environ 70 % d’eau. Le reste : quatre familles de molécules, bâties sur le carbone.',
    },
    {
      title: 'Ce qui aime l’eau, et ce qui la fuit',
      body: `
Grâce à sa polarité, l’eau attire tout ce qui est chargé ou polaire : sel, sucre, ions… Ces molécules se dissolvent. On les dit **hydrophiles**, « qui aiment l’eau ».

Les molécules sans charge, faites surtout de carbone et d’hydrogène comme l’huile, ne peuvent pas former de liaisons hydrogène avec l’eau. Elles sont **hydrophobes**, « qui craignent l’eau ». Les molécules d’eau préfèrent rester entre elles et les poussent à se regrouper.

C’est l’**effet hydrophobe**. Il paraît anodin, mais il explique deux choses essentielles : pourquoi les membranes se forment toutes seules, et pourquoi les protéines se replient.
`,
      tryIt: 'Appuie sur « Mélanger » et regarde les gouttes orange se regrouper.',
      keep: 'Hydrophile : se mélange à l’eau. Hydrophobe : fuit l’eau et se regroupe. Ce tri spontané construit les membranes et replie les protéines.',
    },
    {
      title: 'Petites briques, longues chaînes',
      body: `
Les grandes molécules du vivant sont des **polymères** : de longues chaînes faites de petites briques répétées, les **monomères**.

Pour accrocher deux briques, la cellule retire une molécule d’eau à la jonction : c’est une **condensation**. Pour les séparer, elle en remet une : c’est une **hydrolyse**. La digestion, par exemple, est une longue série d’hydrolyses.

- sucres simples → glucides complexes (amidon, glycogène) ;
- acides aminés → protéines ;
- nucléotides → ADN et ARN.

Les lipides font exception : ce ne sont pas de vraies chaînes répétées, mais des assemblages plus petits.
`,
      tryIt: 'Assemble la chaîne et regarde partir les molécules d’eau. Puis découpe-la.',
      keep: 'Monomère + monomère → polymère + eau. Le vivant fabrique ses grandes molécules avec quelques types de briques.',
    },
    {
      title: 'Glucides et lipides : énergie et frontières',
      body: `
Le **glucose** est le carburant principal des cellules. En le décomposant, elles fabriquent de l’ATP, la molécule qui sert de « monnaie d’énergie ». Le corps stocke le glucose en longues chaînes : le glycogène.

Beaucoup de cellules cancéreuses consomment énormément de glucose. Les médecins s’en servent : le **TEP-scan** injecte un sucre légèrement radioactif, qui s’accumule là où les cellules en consomment le plus, et révèle ainsi certaines tumeurs.

Un **acide gras** est une longue chaîne de carbones et d’hydrogènes : hydrophobe sur presque toute sa longueur, avec une petite tête polaire au bout. C’est la base des lipides.
`,
      tryIt: 'Compare le glucose, couvert d’oxygènes rouges, et l’acide gras, presque uniquement fait de C et de H.',
      keep: 'Glucose = carburant, très hydrophile. Acide gras = longue queue hydrophobe.',
    },
    {
      title: 'La membrane se construit toute seule',
      body: `
Les lipides des membranes, les **phospholipides**, ont une tête hydrophile et deux queues hydrophobes. Dans l’eau, ils s’arrangent spontanément : têtes vers l’eau, queues cachées au milieu. Ils forment une **bicouche**, qui se referme sur elle-même.

C’est la membrane, l’enveloppe de chaque cellule. Elle laisse passer certaines molécules et en bloque d’autres. Des protéines plantées dedans servent de portes et d’antennes pour recevoir des signaux.

Lien avec le cancer : pour se diviser sans arrêt, une cellule cancéreuse doit fabriquer en permanence de la membrane neuve, donc beaucoup de lipides.
`,
      tryIt: 'Forme la bicouche, puis referme-la en cellule. Disperse et recommence.',
      keep: 'Têtes dehors, queues dedans : la membrane s’assemble seule grâce à l’effet hydrophobe.',
    },
    {
      title: 'Les quatre familles face au cancer',
      body: `
Récapitulons. Les glucides fournissent l’énergie, les lipides forment les membranes. Mais pour le cancer, deux familles jouent les premiers rôles :

- les **acides nucléiques** portent les instructions : c’est là qu’apparaissent les erreurs ;
- les **protéines** exécutent ces instructions : ce sont elles qui, déréglées, font proliférer la cellule. La plupart des médicaments ciblés visent une protéine précise.

Les prochaines leçons leur sont consacrées.
`,
      tryIt: 'Touche chaque famille pour voir son rôle et son lien avec le cancer.',
      keep: 'Acides nucléiques = instructions. Protéines = ouvrières. Le cancer naît d’erreurs dans les premières et agit à travers les secondes.',
    },
  ],

  scenes: {
    cell: {
      ariaLabel: 'Composition d’une cellule',
      percent: (value) => `${value} %`,
      ofWater: 'd’eau',
      remainderTitle: 'Les 30 % restants',
      families: ['Protéines', 'Acides nucléiques', 'Lipides', 'Glucides', 'Ions et petites molécules'],
      replay: 'Rejouer',
    },
    oil: {
      ariaLabel: 'Particules hydrophiles et hydrophobes dans l’eau',
      mix: 'Mélanger',
      hydrophilic: 'hydrophile',
      hydrophobic: 'hydrophobe',
    },
    polymer: {
      ariaLabel: 'Monomères qui s’assemblent en polymère',
      join: 'Assembler',
      split: 'Découper',
      condensation: 'Condensation : chaque jonction libère une molécule d’eau.',
      polymerDone: 'Un polymère : 6 briques, 5 molécules d’eau libérées.',
      hydrolysis: 'Hydrolyse : une molécule d’eau entre à chaque jonction et coupe la chaîne.',
    },
    mol3d: {
      caption: MOLECULE_CAPTION_FR,
      molecules: {
        glucose: {
          button: 'Glucose',
          note: 'Ses nombreux groupes OH le rendent très hydrophile : il se dissout dans le sang.',
        },
        palmitique: {
          button: 'Acide gras',
          note: 'Acide palmitique : 16 carbones. Une petite tête polaire (les oxygènes rouges), une longue queue qui fuit l’eau.',
        },
      },
    },
    membrane: {
      ariaLabel: 'Phospholipides qui forment une membrane',
      scatter: 'Disperser',
      bilayer: 'Former une bicouche',
      closeCell: 'Refermer en cellule',
      head: 'tête hydrophile',
      tails: 'queues hydrophobes',
    },
    fam: {
      cancerLinkTitle: 'Lien avec le cancer :',
      families: [
        {
          name: 'Glucides',
          units: 'sucres simples → amidon, glycogène',
          role: 'Le carburant de la cellule, et une réserve d’énergie.',
          cancerLink:
            'Beaucoup de cellules cancéreuses consomment énormément de glucose : c’est ce que révèle le TEP-scan.',
        },
        {
          name: 'Lipides',
          units: 'acides gras → membranes',
          role: 'Ils forment la membrane de chaque cellule et stockent de l’énergie.',
          cancerLink:
            'Pour se diviser sans arrêt, une cellule cancéreuse doit fabriquer sans cesse de la membrane neuve.',
        },
        {
          name: 'Protéines',
          units: '20 acides aminés → protéine',
          role: 'Les ouvrières : elles construisent, transportent, transmettent des signaux et accélèrent les réactions.',
          cancerLink:
            'Une protéine déréglée exécute les mauvais ordres. La plupart des médicaments ciblés visent une protéine précise.',
        },
        {
          name: 'Acides nucléiques',
          units: 'nucléotides → ADN, ARN',
          role: 'Le manuel d’instructions (ADN) et ses copies de travail (ARN).',
          cancerLink: 'C’est là que le cancer prend racine : des erreurs, les mutations, s’accumulent dans l’ADN.',
        },
      ],
    },
  },
};
