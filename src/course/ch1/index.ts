import type { ChapterDefinition } from '../types.ts';
import { chapter1Fr } from '../../content/fr/ch1/chapter.ts';
import { lesson1 } from './l1-cancer.ts';
import { lesson2 } from './l2-atomes.ts';
import { lesson3 } from './l3-familles.ts';
import { lesson4 } from './l4-adn.ts';
import { lesson5 } from './l5-code.ts';
import { lesson6 } from './l6-proteines.ts';
import { lesson7 } from './l7-mutations.ts';
import { lesson8 } from './l8-bilan.ts';

export const chapter1: ChapterDefinition = {
  id: 'ch1',
  number: 1,
  lessons: [
    lesson1,
    lesson2,
    lesson3,
    lesson4,
    lesson5,
    lesson6,
    lesson7,
    lesson8,
  ],
  sources: [
    'nci-what-is-cancer',
    'acs-genes-and-cancer',
    'nhgri-genomics-guide',
    'alberts-cell-chemistry',
    'bianconi-2013-cell-count',
    'ganai-johansson-dna-fidelity',
    'clinvar-kras-g12v',
    'frontiers-2019-ras-codons',
    'pdb101',
    'sender-fuchs-milo-2016-cell-count',
    'sender-milo-2021-turnover',
    'alberts-chemical-components',
    'alberts-dna-structure',
    'alberts-dna-packaging',
    'openstax-dna-structure',
    'openstax-carbohydrates',
    'openstax-atomic-structure',
    'libretexts-molecular-geometry',
    'sigma-pcr',
    'nci-radioactive-glucose',
    'nist-palmitic-acid',
    'kcl-photograph-51',
    'bionumbers-cell-diameter',
    'bionumbers-hair-diameter',
    'neurohr-amon-2020-cell-composition',
    'genome-gov-genomes-at-work',
    'medlineplus-kras',
    'uniprot-kras',
    'uniprot-titin',
    'openstax-genetic-code',
    'openstax-proteins',
    'openstax-enzymes',
    'nci-brca',
    'nci-sotorasib-2021',
    'rcsb-4obe',
    'rcsb-6oim',
    'canon-2019-amg510',
  ],
  content: {
    fr: chapter1Fr,
  },
};
