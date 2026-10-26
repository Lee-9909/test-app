import { GIFTS, formatPrice } from "../data/gifts";
import { SITE_DESCRIPTION, SITE_TITLE, SITE_URL } from "../site";

export const dynamic = "force-static";

function escapeXml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export function GET() {
  const items = [...GIFTS]
    .sort((a, b) => b.popularity - a.popularity)
    .map((gift) => {
      const product = gift.products[0];
      const title = product ? `${gift.name} - ${product.brand} ${product.model}` : gift.name;
      const description = `${gift.reason} (${gift.category} · ${formatPrice(gift)})`;
      return `    <item>
      <title>${escapeXml(title)}</title>
      <description>${escapeXml(description)}</description>
      <link>${SITE_URL}/#popular</link>
      <guid isPermaLink="false">${gift.id}</guid>
      <category>${escapeXml(gift.category)}</category>
    </item>`;
    })
    .join("\n");

  const feed = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(SITE_TITLE)}</title>
    <link>${SITE_URL}</link>
    <description>${escapeXml(SITE_DESCRIPTION)}</description>
    <language>ko</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    <atom:link href="${SITE_URL}/rss.xml" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>`;

  return new Response(feed, {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8" },
  });
}
