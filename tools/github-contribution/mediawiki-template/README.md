# GitHub Contributions MediaWiki template

This package renders the contribution calendar for `kangwuyi`. It uses the public `github-contributions-api.jogruber.de` endpoint and does not require a GitHub token.

## Install

1. Install and enable the [TemplateStyles extension](https://www.mediawiki.org/wiki/Extension:TemplateStyles).
2. Create `Template:GitHubContributions` from `Template-GitHubContributions.wikitext`.
3. Create `Template:GitHubContributions/styles.css` from `Template-GitHubContributions.styles.css`.
4. As a wiki administrator, create `MediaWiki:Gadget-GitHubContributions.js` from `Gadget-GitHubContributions.js`.
5. Append the line in `Gadgets-definition.snippet` to `MediaWiki:Gadgets-definition`. The `default` flag enables it for all users; remove that flag to let users opt in through preferences.
6. If the wiki uses a Content Security Policy, allow `https://github-contributions-api.jogruber.de` in `connect-src`.
7. Add the template to a wiki page with:

   ```wikitext
   {{GitHubContributions}}
   ```

The template's year selector defaults to the last year and also offers the current and previous 11 calendar years. The gadget script is required because MediaWiki templates cannot run inline JavaScript.
