import { CONTACT, PERSONAL, SKILLS } from '../../../site.config';
import { SITE } from '@/lib/constants';

/** Structured data for search engines. */
export function JsonLd({ type }: { type: 'WebSite' | 'ProfilePage' }) {
  const person = {
    '@type': 'Person',
    name: PERSONAL.name,
    jobTitle: PERSONAL.title,
    url: SITE.url,
  };
  const data =
    type === 'WebSite'
      ? {
          '@type': 'WebSite',
          name: PERSONAL.name,
          description: SITE.description,
          url: SITE.url,
          author: person,
        }
      : {
          '@type': 'ProfilePage',
          mainEntity: {
            ...person,
            description: PERSONAL.bio,
            email: CONTACT.email,
            affiliation: {
              '@type': 'CollegeOrUniversity',
              name: 'University of Cyprus',
            },
            sameAs: [CONTACT.github, CONTACT.linkedin],
            knowsAbout: SKILLS.flatMap((group) => group.skills),
          },
        };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify({ '@context': 'https://schema.org', ...data }),
      }}
    />
  );
}
