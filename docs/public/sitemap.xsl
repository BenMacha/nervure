<?xml version="1.0" encoding="UTF-8"?>
<!-- Shows the sitemaps of nervure as a page, in a browser. Robots read the XML and ignore this file. -->
<xsl:stylesheet version="1.0"
  xmlns:xsl="http://www.w3.org/1999/XSL/Transform"
  xmlns:s="http://www.sitemaps.org/schemas/sitemap/0.9"
  xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"
  xmlns:xhtml="http://www.w3.org/1999/xhtml"
  exclude-result-prefixes="s image xhtml">
  <xsl:output method="html" encoding="UTF-8" indent="yes" doctype-system="about:legacy-compat"/>

  <xsl:template match="/">
    <html lang="en">
      <head>
        <meta charset="UTF-8"/>
        <meta name="viewport" content="width=device-width, initial-scale=1"/>
        <meta name="robots" content="noindex"/>
        <title>Sitemap | nervure</title>
        <link rel="icon" type="image/svg+xml" href="/favicon.svg"/>
        <style>
          :root { color-scheme: light dark; --ink: #16211e; --muted: #5b6b66; --line: #dbe7e3; --brand: #0c3b34; --accent: #2a9d8f; --bg: #fff; --soft: #f3f8f6; }
          @media (prefers-color-scheme: dark) { :root { --ink: #e8f1ee; --muted: #9db0aa; --line: #23403a; --brand: #3fb8a8; --accent: #3fb8a8; --bg: #0f1716; --soft: #15211f; } }
          * { box-sizing: border-box; }
          body { margin: 0; font: 15px/1.5 system-ui, -apple-system, "Segoe UI", sans-serif; color: var(--ink); background: var(--bg); }
          header { background: #0c3b34; color: #fff; padding: 28px 32px; }
          header h1 { margin: 0 0 4px; font-size: 26px; }
          header p { margin: 0; color: #d4ebe5; }
          header a { color: #edb73b; }
          main { max-width: 1200px; margin: 0 auto; padding: 24px 32px 48px; }
          .count { color: var(--muted); margin: 0 0 16px; }
          table { width: 100%; border-collapse: collapse; }
          th, td { text-align: left; padding: 8px 10px; border-bottom: 1px solid var(--line); vertical-align: top; }
          th { font-size: 12px; text-transform: uppercase; letter-spacing: .04em; color: var(--muted); background: var(--soft); position: sticky; top: 0; }
          td.num, th.num { text-align: right; white-space: nowrap; }
          a { color: var(--brand); text-decoration: none; }
          a:hover { text-decoration: underline; }
          .title { display: block; color: var(--muted); font-size: 13px; }
          .thumb { width: 96px; height: 50px; object-fit: cover; border-radius: 4px; border: 1px solid var(--line); background: var(--soft); margin-right: 4px; }
          .thumb.svg { width: 50px; object-fit: contain; padding: 6px; background: #fff; }
          .tag { display: inline-block; padding: 0 8px; border-radius: 10px; background: var(--soft); color: var(--accent); font-size: 12px; }
        </style>
      </head>
      <body>
        <header>
          <h1>nervure sitemap</h1>
          <p>The pages of <a href="/">nervurejs.github.io</a>, for search engines and AI assistants. This view is for people; robots read the XML.</p>
        </header>
        <main>
          <xsl:apply-templates select="s:sitemapindex | s:urlset"/>
        </main>
      </body>
    </html>
  </xsl:template>

  <xsl:template match="s:sitemapindex">
    <p class="count"><xsl:value-of select="count(s:sitemap)"/> sitemaps, one by section.</p>
    <table>
      <thead><tr><th>Sitemap</th><th class="num">Last change</th></tr></thead>
      <tbody>
        <xsl:for-each select="s:sitemap">
          <tr>
            <td><a href="{s:loc}"><xsl:value-of select="s:loc"/></a></td>
            <td class="num"><xsl:value-of select="substring(s:lastmod, 1, 10)"/></td>
          </tr>
        </xsl:for-each>
      </tbody>
    </table>
  </xsl:template>

  <xsl:template match="s:urlset">
    <p class="count">
      <xsl:value-of select="count(s:url)"/> pages, <xsl:value-of select="count(s:url/image:image)"/> images.
      <a href="/sitemap.xml">Every section</a>
    </p>
    <table>
      <thead><tr><th>Page</th><th>Images</th><th class="num">Priority</th><th>Changes</th><th class="num">Last change</th></tr></thead>
      <tbody>
        <xsl:for-each select="s:url">
          <tr>
            <td>
              <a href="{s:loc}"><xsl:value-of select="s:loc"/></a>
              <span class="title"><xsl:value-of select="image:image[1]/image:title"/></span>
            </td>
            <td>
              <xsl:for-each select="image:image">
                <a href="{image:loc}" title="{image:title}">
                  <!-- From the host that serves this page, so that a local build shows its own images -->
                  <img loading="lazy" alt="" src="{substring-after(image:loc, 'https://nervurejs.github.io')}">
                    <xsl:attribute name="class">thumb<xsl:if test="substring(image:loc, string-length(image:loc) - 3) = '.svg'"> svg</xsl:if></xsl:attribute>
                  </img>
                </a>
              </xsl:for-each>
            </td>
            <td class="num"><xsl:value-of select="s:priority"/></td>
            <td><span class="tag"><xsl:value-of select="s:changefreq"/></span></td>
            <td class="num"><xsl:value-of select="substring(s:lastmod, 1, 10)"/></td>
          </tr>
        </xsl:for-each>
      </tbody>
    </table>
  </xsl:template>
</xsl:stylesheet>
