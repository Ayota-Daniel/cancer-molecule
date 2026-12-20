import type { LocalizedText } from '../i18n/locales.ts';

/*
 * Sources registry. Every number shown to the learner must come from one of these.
 * Steps reference sources by id; the footer lists a chapter's sources.
 * The first ten entries are the prototype's footer list, in the same order.
 */

export interface Source {
  label: LocalizedText;
  url: string;
}

export const SOURCES = {
  'nci-what-is-cancer': {
    label: { fr: 'National Cancer Institute — What Is Cancer?' },
    url: 'https://www.cancer.gov/about-cancer/understanding/what-is-cancer',
  },
  'acs-genes-and-cancer': {
    label: { fr: 'American Cancer Society — Genes and Cancer' },
    url: 'https://www.cancer.org/cancer/understanding-cancer/genes-and-cancer.html',
  },
  'nhgri-genomics-guide': {
    label: { fr: 'NHGRI — A Brief Guide to Genomics' },
    url: 'https://www.genome.gov/about-genomics/fact-sheets/A-Brief-Guide-to-Genomics',
  },
  'alberts-cell-chemistry': {
    label: { fr: 'Alberts et al., Molecular Biology of the Cell — Cell Chemistry' },
    url: 'https://www.ncbi.nlm.nih.gov/books/NBK21068/',
  },
  'sender-milo-2021-cell-replacement': {
    label: { fr: 'Weizmann Institute — Cell Replacement by the Numbers (Sender & Milo, 2021)' },
    url: 'https://wis-wander.weizmann.ac.il/node/11205',
  },
  'bianconi-2013-cell-count': {
    label: { fr: 'Smithsonian — 37,2 trillions de cellules (Bianconi et al., 2013)' },
    url: 'https://www.smithsonianmag.com/smart-news/there-are-372-trillion-cells-in-your-body-4941473/',
  },
  'ganai-johansson-dna-fidelity': {
    label: { fr: 'Ganai & Johansson — fidélité de la copie de l’ADN' },
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3639319/',
  },
  'clinvar-kras-g12v': {
    label: { fr: 'NCBI ClinVar — KRAS c.35G>T (p.Gly12Val)' },
    url: 'https://www.ncbi.nlm.nih.gov/clinvar/variation/12583/',
  },
  'frontiers-2019-ras-codons': {
    label: { fr: 'Frontiers in Oncology (2019) — mutations des codons 12, 13, 61 de RAS' },
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6813200/',
  },
  'pdb101': {
    label: { fr: 'PDB-101 — pour explorer les vraies structures 3D' },
    url: 'https://pdb101.rcsb.org/',
  },
} satisfies Record<string, Source>;

export type SourceId = keyof typeof SOURCES;

export function getSource(id: SourceId): Source {
  return SOURCES[id];
}

export function isSourceId(value: string): value is SourceId {
  return Object.hasOwn(SOURCES, value);
}
