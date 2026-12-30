# redaction-matching

This plugin compares candidate names with the width of a redaction in
[Recto](https://github.com/FileSherlock/Recto). Open **Name matching**
and select a bar to see which entries fit. A fit depends on the font,
spacing, available evidence and names in the list. It cannot establish
who appears under a bar.

See the [plugin guide](guide/plugins/redaction-matching/README.md)
for formats, filters, measurements and paired bars.

## Run the local plugin

Use Node 22 and a Recto checkout at `../Recto`. For another location,
set `RECTO` or pass `--recto <path>` to the tools. No install step is needed.

```bash
npm test
npm run serve
```

Open <http://localhost:5051>. Recto's development server loads this
plugin in place of its own without writing to Recto. Edit here and
reload the page. To check the UI in Chrome, run `npm run smoke`.
The browser test also needs `puppeteer-core` from `../tol0`.

## Its relation to Recto

Since 28 December 2026 Recto uses the matcher of `redaction-matching-rust`.
This repository is the JavaScript original that the Rust version is compared
with (`npm run parity` there). Change a rule in both.

Do not run `npm run sync:recto` here: it would replace the Rust version in
Recto. The command notices files it does not know and stops. Do not override
that with `--force`.

Make shared API or event changes in Recto. Its core and baseline plugins
must work without this plugin and must never refer to it by name.

## Licence

[GNU AGPL v3](LICENSE), as in Recto.
