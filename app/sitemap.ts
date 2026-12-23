import type { MetadataRoute } from 'next';
import { SITE_ORIGIN } from '@/ui/about';
import { withBase } from '@/ui/basePath';
import { COURSE_IDS, TOPIC_IDS } from '@/ui/buildOutlineIds';
import { routes } from '@/ui/routes';

export const dynamic = 'force-static';

/** The pages worth finding from a search: the landing page, the journey, what changed this term, the papers and every written topic. */
export default function sitemap(): MetadataRoute.Sitemap {
  const pages = [routes.welcome, routes.journey, routes.whichCma, routes.updates, ...COURSE_IDS.map((id) => routes.course(id)), ...TOPIC_IDS.map((id) => routes.topic(id))];
  return pages.map((page) => ({ url: `${SITE_ORIGIN}${withBase(page)}` }));
}
