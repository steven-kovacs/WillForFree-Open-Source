# WillForFree

A free, browser-based will interview. The browser builds the PDFs and ZIP. An Ontario resident with a supported situation can complete the interview locally, print the will and follow the signing instructions. Other locations use their own forms and completion procedures.

All locations can record earlier wills, pet care, funeral arrangements and gifts to organizations. See the [regional coverage and research](docs/review/planning-choices-2026-11-16.md) for the difference between a gift in the will and a request recorded for professional review.

This repository contains the same files as the site's downloadable source edition. Verify them with `shasum -a 256 -c SHA256SUMS`.

## Run locally

Use Node.js 22 or newer.

```sh
npm ci --ignore-scripts
npm run prepare:vendor
npm test
npm start
```

Open http://127.0.0.1:4179/ and choose a location to begin. The small Node server serves the files on your computer. The browser runs the interview and builds the kit. The interview works without an account or an AI key.

## What’s included

This edition includes the browser interview, regional rules, prepared help, signing guides, translations, PDF and ZIP generation, and a local preview server. Start with [the interview](public/app.js), [the decision rules](public/will.js), and [ZIP assembly](public/kit.js). The interview entry is generated from the shared WillForFree code for this edition.

Will answers stay in the browser tab. The local preview serves blank templates and other static files. The browser can ask GeoJS for an approximate location, which you can change before starting. The customer and partner portals, production server code, and hosted account, sponsor reporting, analytics, contact, and remote AI services are outside this edition.

## Forms and software rights

The original code in this edition uses the [MIT License](LICENSE). [Third-party notices](NOTICE.md) identify the fonts, browser libraries and publisher forms. The distribution uses a plain text identity and omits the company's logos, campaign artwork and photographs.

The company's sponsor brochures and their download card are omitted from this source distribution. Their published PDFs retain WillForFree's branding and are not part of the MIT-licensed code. The download implementation and country manifest remain available for inspection; substitute your own documents and card when reusing them.

The site includes 19 language choices. Translations are local files. The browser inserts the maker’s own words after it selects the document language. The four Texas English–Spanish originals have their own field map. California uses an English statutory form built from the legislation. Maine uses an English county form. Both include a signing guide in the selected language.

Seven project-authored fixed forms and the California statutory will are included. Verify the California build with `node scripts/build-california.mjs --check`. The nine publisher PDFs for Texas and Maine are acquired separately. Follow [the source list and hashes](docs/forms.md). Where you have the applicable rights, run `node scripts/import-forms.mjs /path/to/originals` to install matching copies. The interview checks availability before using those forms. Ontario and the other independent templates run without this step.

## Verification and contributions

Run `npm test` to check the interview and document logic. Use fictional names and answers in bug reports and examples. Include the jurisdiction, language, and the step or document that demonstrates the issue.

[Source download and license](https://willforfree.com/open-source/) · [Responding to security issues](SECURITY.md)
