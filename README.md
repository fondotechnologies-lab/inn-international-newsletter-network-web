# inn-international-newsletter-network-web
INN – International Newsletter NetworkA global digital newspaper delivering world news, politics, business, technology, sports, science, culture and independent journalism through an interactive, newspaper-style reading experience.

# INN: International Newsletter Network (public website)

The World. Informed.

## Files
Keep them all in the same folder.

- `index.html`: the page
- `site.css`: newspaper design
- `site.js`: front page, sections, search and article pages
- `config.js`: your Supabase address and publishable key
- `inn-logo.jpg`: logo

## Put it online from a phone
1. Create a GitHub repository.
2. Upload all the files above, plus this README.
3. In Cloudflare: Workers & Pages > create a Pages project > connect the repository.
4. Leave the build command empty and deploy.

## Demonstration mode
While `config.js` still says `PASTE_PROJECT_URL`, the site shows labelled placeholder stories.

## Showing real articles
Set up the Supabase database first, then paste the Project URL and the publishable (anon) key into `config.js`.
Never use a secret or service_role key. Only published articles are shown.

## Not built yet
Page-turning newspaper and PDF, INN Live, archives, comments, bookmarks, dark mode, audio,
breaking news, editor's picks, most-read, newsletter signup and policy pages.
