import { getDocPages } from '@/lib/docs';

export const dynamic = 'force-static';

export function GET() {
  const index = getDocPages().map((p) => ({
    slug: p.slug,
    title: p.title,
    section: p.section,
    headings: p.toc.map((h) => h.text),
    text: p.text,
  }));
  return Response.json(index);
}
