import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Masters of the Path — Global Scholarly Archive | Sufi Science Center USA',
  description:
    'Explore 500 source-verified Sufi masters, mystics, scholars, and poets across 17 civilizational regions, 46 lineages and traditions, 8 historical periods, and 57 doctrinal themes.',
  alternates: {
    canonical: 'https://sufisciencecenter.info/foundations/masters-of-the-path',
  },
  openGraph: {
    title: 'Masters of the Path — Global Scholarly Archive | Sufi Science Center USA',
    description:
      'Interconnected civilizational archive of 500 historically documented figures associated with Sufi intellectual and contemplative heritage.',
    url: 'https://sufisciencecenter.info/foundations/masters-of-the-path',
    type: 'website',
  },
};

const archiveJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'CollectionPage',
  '@id': 'https://sufisciencecenter.info/foundations/masters-of-the-path#collection',
  name: 'Masters of the Path — Global Scholarly Archive',
  description:
    'A structured digital reference encyclopedia of 500 historically documented masters, mystics, spiritual teachers, and intellectual figures of Sufi civilization.',
  url: 'https://sufisciencecenter.info/foundations/masters-of-the-path',
  publisher: {
    '@type': 'ResearchOrganization',
    name: 'Sufi Science Center USA',
    url: 'https://sufisciencecenter.info',
  },
};

export default function MastersOfThePathLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(archiveJsonLd) }}
      />
      {children}
    </>
  );
}
