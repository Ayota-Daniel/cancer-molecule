import type { ChapterContent } from '../../../course/types.ts';

/* Chapter 1 header and footer note. Text copied verbatim from the prototype's index.html. */
export const chapter1Fr: ChapterContent = {
  brand: 'Molécules du cancer · Chapitre 1',
  title: 'De l’atome à la protéine',
  intro:
    'Huit leçons, chacune découpée en étapes. Avance avec les flèches ou le bouton « Suivant », et manipule chaque scène.',
  footerNote:
    'Contenu pédagogique pour apprendre, pas un avis médical. Les scènes sont simplifiées : tailles, couleurs et vitesses ne sont pas à l’échelle. Les petites molécules en 3D ont des coordonnées calculées avec RDKit.',
};

/* Titles of the lessons not ported yet, so the lesson bar matches the prototype. */
export const pendingLessonTitlesFr = {
  atomes: 'Atomes et liaisons',
  familles: 'L’eau et les quatre familles',
  adn: 'L’ADN',
  code: 'Du gène à la protéine',
  proteines: 'Les protéines',
  mutations: 'Les mutations',
  bilan: 'Bilan et quiz',
};
