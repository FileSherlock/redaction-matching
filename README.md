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
plugin in place of its copy without writing to Recto. Edit here and
reload the page. To check the UI in Chrome, run `npm run smoke`.
The browser test also needs `puppeteer-core` from `../tol0`.

## Update Recto's copies

Edit the following folders **in this repository**. Their paths are the
same in Recto.

| Folder | Contents |
|---|---|
| `web/plugins/redaction_matching/` | Manifest, script, styles, HTML fragments and name lists |
| `tests/plugins/redaction_matching/` | Node tests and browser checks |
| `guide/plugins/redaction-matching/` | Plugin guide |

The local tools in `tools/` stay here.

1. Test the change here and commit it when ready.
2. Run `npm run sync:recto:check`. This writes nothing and exits with
   status 1 if any files differ.
3. When ready to replace the copies, run `npm run sync:recto`. This also
   removes files that exist only in the three destination folders.
4. In Recto, run `node --test "tests/**/*.test.mjs"` before committing.
   The sync output identifies the source revision.

If the sync detects an unfamiliar version in Recto, it stops before
writing. Compare the files and bring any changes you need here first.
`--force` discards those local changes.

Make shared API or event changes in Recto. Its core and baseline plugins
must work without this plugin and must never refer to it by name.

## Licence

[GNU AGPL v3](LICENSE), as in Recto.
