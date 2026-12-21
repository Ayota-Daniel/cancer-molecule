/*
 * Changes to the prototype's French text that the project owner approved.
 * The verbatim test (content.test.tsx) applies them to the prototype's text before
 * comparing, so any other difference still fails. Each entry says why, with sources.
 *
 * step: the step number in the prototype (counted from 1).
 * field: 'b' = body, 'y' = "À toi de jouer", 'k' = "À retenir" (the prototype's names).
 * from must appear exactly once in that prototype field; the test checks it.
 */

export interface ApprovedTextChange {
  lessonId: string;
  step: number;
  field: 'b' | 'y' | 'k';
  from: string;
  to: string;
  reason: string;
}

/*
 * Steps that do not exist in the prototype, added on purpose. The verbatim test
 * skips them and compares the other steps with the prototype in order.
 * step: their number in the port, counted from 1.
 */
export interface AddedStep {
  lessonId: string;
  step: number;
  reason: string;
}

export const ADDED_STEPS: AddedStep[] = [
  {
    lessonId: 'mutations',
    step: 7,
    reason: 'Phase 4: real KRAS structures from the Protein Data Bank (4OBE, 6OIM), asked by the brief.',
  },
];

export const APPROVED_TEXT_CHANGES: ApprovedTextChange[] = [
  {
    lessonId: 'cancer',
    step: 1,
    field: 'b',
    from: 'la plupart mesurent entre 10 et 30 micromètres',
    to: 'la plupart mesurent entre 10 et 20 micromètres',
    reason: 'BioNumbers (id 100432): mammalian cell diameter 15 µm, range 10–20 µm.',
  },
  {
    lessonId: 'cancer',
    step: 1,
    field: 'b',
    from: 'il en faudrait environ 50 000 côte à côte',
    to: 'il en faudrait plusieurs dizaines de milliers côte à côte',
    reason: 'Hair 60–100 µm (BioNumbers 114258, nano.gov) ÷ DNA 2 nm = 30 000 to 50 000.',
  },
  {
    lessonId: 'adn',
    step: 4,
    field: 'b',
    from: 'un tour complet tous les 10,5 paires de bases environ',
    to: 'un tour complet toutes les 10 paires de bases environ',
    reason:
      'OpenStax Biology 2e 14.2 and Alberts (NBK26821): about 10 base pairs per turn, 0.34 nm apart, 3.4 nm per turn. 10.5 × 0.34 nm would be 3.6 nm. Also fixes the agreement "toutes les … paires".',
  },
  {
    lessonId: 'adn',
    step: 4,
    field: 'k',
    from: 'un tour tous les 10,5 paires environ',
    to: 'un tour toutes les 10 paires environ',
    reason: 'Same as the body of this step.',
  },
  {
    lessonId: 'adn',
    step: 5,
    field: 'b',
    from: 'L’ADN fait environ deux tours autour',
    to: 'L’ADN fait un peu moins de deux tours autour',
    reason: 'Alberts (NBK26834): DNA wraps 1.65 turns around the histone core.',
  },
];
