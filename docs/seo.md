# SEO Guidance

This project is primarily an authenticated dashboard; by default, private pages should not be indexed. The repo provides minimal SEO guidance for the public parts (login/register) and a placeholder sitemap.

## Current status in repo
- `frontend/index.html` contains a basic `<title>` and `<meta name="viewport">`.
- `frontend/public/robots.txt` disallows dashboard and webhook paths:
  - Disallow: /dashboard
  - Disallow: /webhooks
- `frontend/public/sitemap.xml` exists with example placeholders and references `https://example.com/` (update before production).

## Recommendations
- Public marketing pages (if added) should have unique titles and meta descriptions.
- Keep dashboard and other authenticated pages disallowed in `robots.txt` — they should not be indexed.
- Update sitemap.xml with actual production hostnames and add canonical links to pages served publicly.
- Consider server-side rendering for public marketing pages if SEO-critical content is added.

## Frontend meta checklist
- index.html: set a meaningful title and meta description for public pages
- Ensure `viewport` meta tag exists (it does)
- favicon included in index.html (frontend uses `favicon.svg`) — keep as-is

## Example
Before deploying to production, update `frontend/public/sitemap.xml` to use your real domain. For example:
```xml
<url>
  <loc>https://yourdomain.com/</loc>
  <changefreq>monthly</changefreq>
  <priority>1.0</priority>
</url>
```

