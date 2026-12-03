# MediaWiki remote iframe template

This directory contains a MediaWiki template and its companion widget for
embedding a remote page. The template requires the
[Widgets extension](https://www.mediawiki.org/wiki/Extension:Widgets).

1. Install and enable the Widgets extension on your MediaWiki server.
2. Copy `Template:Remote iframe.wikitext` to `Template:Remote iframe`.
3. Copy `Widget:Remote iframe.wikitext` to `Widget:Remote iframe`.
4. Call the template with an HTTPS URL:

   ```wikitext
   {{Remote iframe
    |url=https://example.com/embed
    |width=100%
    |height=600
    |title=Example content
   }}
   ```

`url` is required. `width`, `height`, and `title` are optional; their defaults
are `100%`, `450`, and `Embedded content`.

The widget escapes all attributes and only accepts URLs beginning with
`https://`. Editing the `Widget:` page is restricted by the extension to users
with the `editwidgets` right. The remote host must permit embedding by the
wiki's origin, and the wiki's Content Security Policy must allow the remote
host in `frame-src`.
