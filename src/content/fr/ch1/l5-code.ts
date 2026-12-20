import type { LessonContent } from '../../../course/types.ts';
import type { GeneLabels } from '../../../scenes/ch1/l5/GeneScene.tsx';
import type { TranscriptionLabels } from '../../../scenes/ch1/l5/TranscriptionScene.tsx';
import type { SplicingLabels } from '../../../scenes/ch1/l5/SplicingScene.tsx';
import type { CodonWheelLabels } from '../../../scenes/ch1/l5/CodonWheelScene.tsx';
import type { TranslationLabels } from '../../../scenes/ch1/l5/TranslationScene.tsx';
import type { ExpressionLabels } from '../../../scenes/ch1/l5/ExpressionScene.tsx';
import { AMINO_ACID_NAMES_FR } from '../aminoAcids.ts';

/* Lesson 5 — From gene to protein. Text copied verbatim from the prototype. */

type Lesson5Labels = {
  gene: GeneLabels;
  tx: TranscriptionLabels;
  splice: SplicingLabels;
  wheel: CodonWheelLabels;
  tl: TranslationLabels;
  expr: ExpressionLabels;
};

export const lesson5Fr: LessonContent<Lesson5Labels> = {
  title: 'Du gène à la protéine',

  steps: [
    {
      title: 'Qu’est-ce qu’un gène ?',
      body: `
Un **gène** est un passage de l’ADN qui contient la recette d’une molécule, le plus souvent d’une protéine. L’être humain possède environ 20 000 gènes qui codent des protéines.

Surprise : ces recettes n’occupent qu’une toute petite partie de l’ADN, moins de 2 %. Le reste sert notamment à régler quand et où les gènes sont lus.

Un gène a une structure précise :

- un **promoteur**, la zone de départ où la machine de lecture s’installe ;
- des **exons**, les morceaux qui seront traduits en protéine ;
- des **introns**, des morceaux intercalés qui seront retirés avant la traduction.

Exemple : le gène **KRAS**, qu’on suivra jusqu’à la fin du chapitre, se trouve sur le chromosome 12.
`,
      tryIt: 'Regarde le zoom du chromosome jusqu’au gène.',
      keep: 'Gène = promoteur + exons (gardés) + introns (retirés). Les recettes de protéines font moins de 2 % de l’ADN.',
    },
    {
      title: 'Transcription : copier le gène en ARN',
      body: `
L’ADN ne quitte jamais le noyau. Pour utiliser une recette, la cellule en fait une copie de travail : l’**ARN messager** (ARNm).

Une enzyme, l’**ARN polymérase**, se fixe sur le promoteur, ouvre localement la double hélice et lit un seul des deux brins, le **brin modèle**. En face de chaque base, elle place la base complémentaire, mais avec **U à la place de T**.

Résultat : l’ARNm a la même séquence que l’autre brin de l’ADN (le brin codant), avec des U au lieu des T. Derrière la polymérase, l’ADN se referme.

Un même gène peut être transcrit de nombreuses fois : plus il y a de copies d’ARNm, plus la cellule fabrique la protéine.
`,
      tryIt: 'Observe la bulle qui s’ouvre et l’ARN qui sort de la polymérase.',
      keep: 'Transcription : ADN → ARN messager, dans le noyau. Les T deviennent des U.',
    },
    {
      title: 'Le montage : retirer les introns',
      body: `
L’ARN fraîchement copié contient encore les introns. Avant de quitter le noyau, il est « monté », comme un film :

- les introns sont découpés et éliminés : c’est l’**épissage** ;
- les exons sont recollés bout à bout ;
- une « coiffe » protectrice est ajoutée au début, et une longue queue de A à la fin.

L’ARNm mûr sort alors du noyau vers le cytoplasme, où l’attendent les ribosomes.

Bonus : en gardant ou en sautant certains exons, une cellule peut fabriquer plusieurs protéines à partir d’un seul gène. KRAS, par exemple, existe en deux versions, KRAS4A et KRAS4B.
`,
      tryIt: 'Regarde les introns se replier en boucle et partir.',
      keep: 'Épissage : introns retirés, exons recollés. Puis l’ARNm quitte le noyau.',
    },
    {
      title: 'Le code génétique',
      body: `
Comment passer de 4 lettres à 20 acides aminés ? En lisant les lettres par groupes de trois : les **codons**.

Avec 4 lettres, il existe 4 × 4 × 4 = **64 codons**. 61 désignent un acide aminé, 3 veulent dire « stop ». Le codon **AUG** a un double rôle : il donne la méthionine et marque le départ de la lecture.

Comme 61 codons se partagent 20 acides aminés, la plupart des acides aminés ont plusieurs codons. La glycine a GGU, GGC, GGA et GGG : seule la 3ᵉ lettre change. Cette **redondance** protège contre certaines erreurs.

Ce code est presque le même chez tous les êtres vivants, de la bactérie à l’humain.
`,
      tryIt: 'Lis la roue du centre vers l’extérieur : 1ʳᵉ lettre, 2ᵉ, 3ᵉ. Touche un codon de l’anneau externe pour le traduire.',
      keep: '3 lettres = 1 codon = 1 acide aminé. 64 codons, 20 acides aminés, 3 stops. AUG = départ.',
    },
    {
      title: 'Traduction : le ribosome assemble la protéine',
      body: `
Dans le cytoplasme, un **ribosome** s’accroche à l’ARNm et avance codon par codon.

De petits adaptateurs, les **ARN de transfert** (ARNt), apportent les acides aminés. Chaque ARNt porte un acide aminé précis d’un côté et, de l’autre, un **anticodon** de 3 lettres. Il ne se fixe que si son anticodon est complémentaire du codon lu.

Le ribosome relie chaque nouvel acide aminé au précédent. La chaîne s’allonge jusqu’à ce qu’un codon stop arrive : la protéine est libérée.

Ici, c’est la traduction réelle du début de KRAS : Met-Thr-Glu-Tyr-Lys-Leu-Val-Val-Val-Gly-Ala-Gly-Gly… La protéine complète compte environ 190 acides aminés.
`,
      tryIt: 'Suis chaque ARNt. Le 12ᵉ acide aminé est marqué en rose : on le retrouvera.',
      keep: 'Traduction : ARNm → protéine, sur le ribosome. Les ARNt font le lien entre codon et acide aminé.',
    },
    {
      title: 'Même ADN, cellules différentes',
      body: `
Un neurone, une cellule de muscle et une cellule de peau ont le même ADN. Pourtant, ils ne se ressemblent pas du tout.

La différence : chaque type de cellule **allume** certains gènes et en **éteint** d’autres. Une cellule de peau lit le gène de la kératine, une cellule de muscle celui de la myosine. Les gènes de l’énergie sont allumés presque partout.

Ce réglage passe par le promoteur, par des protéines qui s’y fixent, et par l’enroulement de l’ADN vu à la leçon précédente.

Lien avec le cancer : un cancer peut naître d’un gène d’accélération allumé trop fort, ou d’un gène de freinage éteint. On en reparle dans les leçons suivantes.
`,
      tryIt: 'Touche chaque cellule pour voir quels gènes elle allume.',
      keep: 'Toutes les cellules ont le même ADN, mais elles n’allument pas les mêmes gènes.',
    },
  ],

  scenes: {
    gene: {
      ariaLabel: 'Structure d’un gène',
      chromosome: 'chromosome 12',
      promoter: 'promoteur',
      exon: 'exon',
      intron: 'intron',
      geneTitle: 'Le gène KRAS (schéma)',
      figures: [
        { value: '≈ 20 000', label: 'gènes codant des protéines' },
        { value: '< 2 %', label: 'de l’ADN sert de recettes de protéines' },
        { value: '12', label: 'chromosome de KRAS' },
      ],
    },
    tx: {
      ariaLabel: 'Transcription de l’ADN en ARN',
      templateStrand: 'brin modèle (lu)',
      codingStrand: 'brin codant',
      polymerase: 'ARN polymérase',
      messengerRna: 'ARN messager',
      caption: 'L’ARN polymérase (bleue) ouvre l’ADN, lit le brin du bas et fabrique l’ARN messager (en haut à gauche).',
    },
    splice: {
      ariaLabel: 'Épissage de l’ARN',
      exon: (number) => `exon ${number}`,
      preMessenger: 'ARN pré-messager : exons et introns.',
      intronsLoop: 'Les introns se replient en boucle…',
      intronsCut: '…sont coupés, et les exons se recollent.',
      ready: 'Coiffe au début, queue de A à la fin : l’ARNm est prêt à sortir du noyau.',
      replay: 'Rejouer',
    },
    wheel: {
      ariaLabel: 'Roue du code génétique',
      aminoAcidNames: AMINO_ACID_NAMES_FR,
      stopShort: 'stop',
      stopTitle: 'Stop',
      stopNote: (codons) => `Codon stop : la traduction s’arrête. Les 3 codons stop : ${codons.join(', ')}.`,
      codonsNote: (codons, isStart) => {
        const plural = codons.length > 1 ? 's' : '';
        const start = isStart ? ' AUG est aussi le signal de départ.' : '';
        return `${codons.length} codon${plural} pour cet acide aminé : ${codons.join(', ')}.${start}`;
      },
    },
    tl: {
      ariaLabel: 'Traduction sur le ribosome',
      ribosome: 'ribosome',
      pause: 'Pause',
      resume: 'Reprendre',
      restart: 'Recommencer',
      codonLine: (number, codon, anticodon, aminoAcid) =>
        `Codon ${number} : ${codon} → anticodon ${anticodon} → ${aminoAcid}`,
      end: '… et ainsi de suite jusqu’au codon stop (≈ 190 acides aminés). Le 12ᵉ, en rose, est une glycine.',
      aminoAcidNames: AMINO_ACID_NAMES_FR,
    },
    expr: {
      genes: ['Kératine', 'Myosine', 'Canaux du neurone', 'Énergie', 'KRAS', 'Hémoglobine'],
      cells: ['Peau', 'Muscle', 'Neurone'],
      summary: (cell, genes) =>
        `${cell} : ${genes.join(', ')} allumés. L’hémoglobine reste éteinte : elle ne sert que dans les globules rouges.`,
    },
  },
};
