import type { LocalizedText } from '../i18n/locales.ts';

/*
 * Sources registry. Every number shown to the learner must come from one of these.
 * Steps reference sources by id; the footer lists a chapter's sources.
 * The first nine entries come from the prototype's footer list, in the same order.
 * The prototype's tenth (Weizmann Institute, "Cell Replacement by the Numbers") was
 * removed in phase 2: its page no longer loads (expired TLS certificate). It is
 * replaced by the paper it summarised, Sender & Milo 2021.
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

  /*
   * Added in phase 2. Each one was read on its page and confirms the numbers of the
   * steps that cite it (see PROJECT_STATE.md for the claim-by-claim list).
   */
  'sender-fuchs-milo-2016-cell-count': {
    label: { fr: 'Sender, Fuchs & Milo (2016) — 30 000 milliards de cellules humaines' },
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4991899/',
  },
  'sender-milo-2021-turnover': {
    label: { fr: 'Sender & Milo (2021) — 330 milliards de cellules renouvelées par jour (PubMed)' },
    url: 'https://pubmed.ncbi.nlm.nih.gov/33432173/',
  },
  'alberts-chemical-components': {
    label: { fr: 'Alberts et al. — The Chemical Components of a Cell (eau, liaisons)' },
    url: 'https://www.ncbi.nlm.nih.gov/books/NBK26883/',
  },
  'alberts-dna-structure': {
    label: { fr: 'Alberts et al. — The Structure and Function of DNA' },
    url: 'https://www.ncbi.nlm.nih.gov/books/NBK26821/',
  },
  'alberts-dna-packaging': {
    label: { fr: 'Alberts et al. — Chromosomal DNA and Its Packaging (2 m d’ADN, noyau de 6 µm)' },
    url: 'https://www.ncbi.nlm.nih.gov/books/NBK26834/',
  },
  'openstax-dna-structure': {
    label: { fr: 'OpenStax Biology 2e — DNA Structure and Sequencing' },
    url: 'https://openstax.org/books/biology-2e/pages/14-2-dna-structure-and-sequencing',
  },
  'openstax-carbohydrates': {
    label: { fr: 'OpenStax Biology 2e — Carbohydrates (le glucose)' },
    url: 'https://openstax.org/books/biology-2e/pages/3-2-carbohydrates',
  },
  'openstax-atomic-structure': {
    label: { fr: 'OpenStax Chemistry 2e — Atomic Structure (taille d’un atome)' },
    url: 'https://openstax.org/books/chemistry-2e/pages/2-3-atomic-structure-and-symbolism',
  },
  'libretexts-molecular-geometry': {
    label: { fr: 'LibreTexts Chemistry — géométrie des molécules (méthane, eau)' },
    url: 'https://chem.libretexts.org/Bookshelves/General_Chemistry/Concept_Development_Studies_in_Chemistry_(Hutchinson)/7%3A_Molecular_Geometry_and_Electron_Domain_Theory/Section_3%3A_Observation_1%3A_Geometries_of_molecules',
  },
  'sigma-pcr': {
    label: { fr: 'Sigma-Aldrich (Merck) — Polymerase Chain Reaction (dénaturation à 95 °C)' },
    url: 'https://www.sigmaaldrich.com/US/en/technical-documents/technical-article/genomics/pcr/polymerase-chain-reaction',
  },
  'nci-radioactive-glucose': {
    label: { fr: 'National Cancer Institute — radioactive glucose (TEP-scan)' },
    url: 'https://www.cancer.gov/publications/dictionaries/cancer-terms/def/radioactive-glucose',
  },
  'nist-palmitic-acid': {
    label: { fr: 'NIST Chemistry WebBook — acide palmitique (C16H32O2)' },
    url: 'https://webbook.nist.gov/cgi/cbook.cgi?ID=C57103&Mask=1',
  },
  'kcl-photograph-51': {
    label: { fr: 'King’s College London — l’histoire de la Photographie 51 (Rosalind Franklin)' },
    url: 'https://www.kcl.ac.uk/the-story-behind-photograph-51',
  },
  'bionumbers-cell-diameter': {
    label: { fr: 'BioNumbers (Harvard) — diamètre d’une cellule de mammifère' },
    url: 'https://bionumbers.hms.harvard.edu/bionumber.aspx?id=100432',
  },
  'neurohr-amon-2020-cell-composition': {
    label: { fr: 'Neurohr & Amon (2020), Trends in Cell Biology — composition d’une cellule (protéines 60 % de la masse sèche)' },
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8777196/',
  },
  'bionumbers-hair-diameter': {
    label: { fr: 'BioNumbers (Harvard) — diamètre d’un cheveu' },
    url: 'https://bionumbers.hms.harvard.edu/bionumber.aspx?id=114258',
  },

  /* Added in phase 3, for lessons 5 to 8; each one read on its page. */
  'genome-gov-genomes-at-work': {
    label: { fr: 'NHGRI — Genomes at Work (≈ 20 000 gènes, moins de 2 % du génome)' },
    url: 'https://www.genome.gov/dna-day/15-ways/genomes-at-work',
  },
  'medlineplus-kras': {
    label: { fr: 'MedlinePlus Genetics — le gène KRAS (chromosome 12)' },
    url: 'https://medlineplus.gov/genetics/gene/kras/',
  },
  'uniprot-kras': {
    label: { fr: 'UniProt P01116 — protéine KRAS (189 acides aminés, versions 4A et 4B)' },
    url: 'https://www.uniprot.org/uniprotkb/P01116/entry',
  },
  'uniprot-titin': {
    label: { fr: 'UniProt Q8WZ42 — titine (34 350 acides aminés)' },
    url: 'https://www.uniprot.org/uniprotkb/Q8WZ42/entry',
  },
  'openstax-genetic-code': {
    label: { fr: 'OpenStax Biology 2e — The Genetic Code (64 codons)' },
    url: 'https://openstax.org/books/biology-2e/pages/15-1-the-genetic-code',
  },
  'openstax-proteins': {
    label: { fr: 'OpenStax Biology 2e — Proteins (20 acides aminés, hélice alpha, hémoglobine)' },
    url: 'https://openstax.org/books/biology-2e/pages/3-4-proteins',
  },
  'openstax-enzymes': {
    label: { fr: 'OpenStax Organic Chemistry — Enzymes and Coenzymes (accélérations d’un facteur million)' },
    url: 'https://openstax.org/books/organic-chemistry/pages/26-10-enzymes-and-coenzymes',
  },
  'nci-brca': {
    label: { fr: 'National Cancer Institute — BRCA Gene Changes' },
    url: 'https://www.cancer.gov/about-cancer/causes-prevention/genetics/brca-fact-sheet',
  },
  'nci-sotorasib-2021': {
    label: { fr: 'National Cancer Institute (2021) — autorisation du sotorasib pour KRAS G12C' },
    url: 'https://www.cancer.gov/news-events/cancer-currents-blog/2021/fda-sotorasib-lung-cancer-kras',
  },

  /* Added in phase 4, for the real KRAS structures. */
  'rcsb-4obe': {
    label: { fr: 'RCSB PDB 4OBE — KRAS humain avec son GDP (rayons X, 2014)' },
    url: 'https://www.rcsb.org/structure/4OBE',
  },
  'rcsb-6oim': {
    label: { fr: 'RCSB PDB 6OIM — KRAS G12C lié de façon covalente à AMG 510 (sotorasib)' },
    url: 'https://www.rcsb.org/structure/6OIM',
  },
  'canon-2019-amg510': {
    label: { fr: 'Canon et al. (2019), Nature — AMG 510, inhibiteur covalent de KRAS G12C (PubMed)' },
    url: 'https://pubmed.ncbi.nlm.nih.gov/31666701/',
  },
} satisfies Record<string, Source>;

export type SourceId = keyof typeof SOURCES;

export function getSource(id: SourceId): Source {
  return SOURCES[id];
}

export function isSourceId(value: string): value is SourceId {
  return Object.hasOwn(SOURCES, value);
}
