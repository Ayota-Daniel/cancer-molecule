import type { LessonContent } from '../../../course/types.ts';
import type { RecapLabels } from '../../../scenes/ch1/l8/RecapScene.tsx';
import type { QuizLabels } from '../../../scenes/ch1/l8/QuizScene.tsx';

/*
 * Lesson 8 — Recap and quiz. Text copied verbatim from the prototype.
 * In each question, the first option is the right one; the quiz shuffles them.
 */

type Lesson8Labels = {
  recap: RecapLabels;
  quiz: QuizLabels;
};

export const lesson8Fr: LessonContent<Lesson8Labels> = {
  title: 'Bilan et quiz',

  steps: [
    {
      title: 'Toute la chaîne, en une image',
      body: `
Tu as remonté toute la chaîne, du plus petit au plus grand :

1. Six atomes et deux types de liaisons : covalentes (la charpente) et hydrogène (le velcro).
2. L’eau et l’effet hydrophobe, qui assemblent les membranes et replient les protéines.
3. L’ADN : un texte de quatre lettres, A–T et G–C, copié avant chaque division.
4. Gène → ARN → protéine : transcription, épissage, traduction, trois lettres par acide aminé.
5. La forme d’une protéine fait sa fonction, et les protéines se passent des signaux.
6. Une mutation peut bloquer un interrupteur comme KRAS, mais il en faut plusieurs pour un cancer.

**Chapitre 2 : la cellule et son cycle.** Comment une cellule décide de se diviser, ses points de contrôle, et p53, « la gardienne du génome ».
`,
      keep: 'Le cancer, c’est d’abord des molécules qui ne font plus leur travail.',
    },
    {
      title: 'Quiz : 12 questions',
      body: `
Teste ce que tu as retenu. Chaque réponse est expliquée. Si tu rates une question, retourne à la leçon correspondante : les points numérotés sous chaque titre te ramènent à l’étape voulue.

Visé : au moins 10 sur 12 avant d’attaquer le chapitre 2.
`,
      tryIt: 'Réponds aux 12 questions. Les choix sont mélangés à chaque essai.',
    },
  ],

  scenes: {
    recap: {
      ariaLabel: 'Résumé du chapitre',
      stages: [
        { name: 'Atomes', detail: 'C, H, O, N, P, S' },
        { name: 'Molécules', detail: 'liaisons covalentes et hydrogène' },
        { name: 'ADN', detail: 'A–T, G–C' },
        { name: 'ARN', detail: 'transcription' },
        { name: 'Protéine', detail: 'traduction, repliement' },
        { name: 'Cellule', detail: 'signaux, division' },
      ],
      replay: 'Rejouer',
    },
    quiz: {
      restart: 'Recommencer',
      score: (right, total) => `Score : ${right} / ${total}`,
      finalScore: (right, total, passed) =>
        `Score final : ${right} / ${total}${passed ? ' — prêt pour le chapitre 2 !' : ' — relis les leçons des questions manquées.'}`,
      rightPrefix: 'Exact. ',
      wrongPrefix: 'Pas tout à fait. ',
      questions: [
        {
          question: 'Combien de liaisons covalentes forme un atome de carbone ?',
          options: ['4', '2', '1', '3'],
          explanation: 'Il lui manque 4 électrons sur sa couche externe.',
        },
        {
          question: 'Une liaison hydrogène, c’est…',
          options: ['une attraction faible entre δ+ et δ−', 'un partage solide d’électrons', 'un lien entre deux noyaux'],
          explanation: 'Faible et réversible : parfaite pour coller les deux brins de l’ADN.',
        },
        {
          question: 'Pourquoi les membranes se forment-elles toutes seules dans l’eau ?',
          options: [
            'Les queues hydrophobes fuient l’eau et se regroupent',
            'Une enzyme les assemble',
            'Les têtes se repoussent',
          ],
          explanation: 'C’est l’effet hydrophobe.',
        },
        {
          question: 'Dans l’ADN, G s’apparie avec…',
          options: ['C', 'T', 'A', 'U'],
          explanation: 'G–C, avec 3 liaisons hydrogène.',
        },
        {
          question: 'Pourquoi la double hélice garde-t-elle une largeur constante ?',
          options: [
            'Une purine fait toujours face à une pyrimidine',
            'Les histones la serrent',
            'Toutes les bases ont la même taille',
          ],
          explanation: 'Grande + petite = toujours la même longueur.',
        },
        {
          question: 'Que fait l’ARN polymérase ?',
          options: ['Elle copie un gène en ARN messager', 'Elle assemble les acides aminés', 'Elle répare l’ADN'],
          explanation: 'C’est la transcription. Le ribosome, lui, assemble les acides aminés.',
        },
        {
          question: 'Combien de codons différents existe-t-il ?',
          options: ['64', '20', '61', '3'],
          explanation: '4 × 4 × 4 = 64 : 61 pour des acides aminés, 3 stops.',
        },
        {
          question: 'Qu’est-ce qui pousse surtout une protéine à se replier ?',
          options: ['L’effet hydrophobe', 'La chaleur du corps', 'Le ribosome qui la plie'],
          explanation: 'Les acides aminés hydrophobes se cachent au cœur.',
        },
        {
          question: 'Une mutation non-sens…',
          options: ['crée un codon stop', 'ne change pas l’acide aminé', 'ajoute une lettre'],
          explanation: 'La protéine est coupée court.',
        },
        {
          question: 'Que veut dire KRAS G12V ?',
          options: [
            'Position 12 : la glycine devient valine',
            'La valine 12 devient glycine',
            '12 copies de KRAS sont perdues',
          ],
          explanation: 'Lettre de départ, position, lettre d’arrivée.',
        },
        {
          question: 'Pourquoi KRAS G12V reste-t-il sur ON ?',
          options: [
            'La valine gêne GAP, qui l’aide à couper son GTP',
            'Il ne peut plus fixer de GTP',
            'Il est détruit par la cellule',
          ],
          explanation: 'Sans frein, le relais tourne en boucle.',
        },
        {
          question: 'Une seule mutation suffit-elle en général à causer un cancer ?',
          options: ['Non, plusieurs s’accumulent', 'Oui, toujours'],
          explanation: 'Il faut plusieurs mutations conductrices dans une même lignée.',
        },
      ],
    },
  },
};
