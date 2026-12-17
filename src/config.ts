/**
 * Central site configuration.
 * This is the single file to edit for group name, tagline, and contact info.
 */
export const siteConfig = {
  name: 'Schueler Research Group',
  tagline:
    'Computational condensed-matter physics — first-principles modeling, ultrafast dynamics, and spectroscopy of quantum materials.',
  department: 'Department of Physics',
  institution: 'University of Fribourg & Paul Scherrer Institute',
  email: 'michael.schueler@unifr.ch',
  address: 'Chemin du Musée 3, CH-1700 Fribourg, Switzerland',
  // Optional links shown in the footer (set to '' to hide)
  links: {
    scholar: 'https://scholar.google.com/citations?hl=en&user=01vFzRUAAAAJ',
    github: '',
    orcid: 'https://orcid.org/0000-0001-7322-6367',
    twitter: '',
  },
  // How many featured highlights and recent papers to show on the home page
  home: {
    featuredHighlights: 3,
    latestNews: 3,
    recentPublications: 5,
  },
};
