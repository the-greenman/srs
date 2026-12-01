# Contributing

## Developer Certificate of Origin

By submitting a pull request to this repository, you certify that:

(a) The contribution was created in whole or in part by you and you have the right to submit it under the Apache License 2.0; or

(b) The contribution is based upon previous work that, to the best of your knowledge, is covered under an appropriate open source license and you have the right to submit that work under the Apache License 2.0.

(c) The contribution was provided to you by some other person who certified (a), (b) or (c) and you have not modified it.

(d) You understand and agree that this project and the contribution are public and that a record of the contribution (including all personal information you submit with it, including your sign-off) is maintained indefinitely and may be redistributed consistent with this project's license.

To indicate your agreement with the Developer Certificate of Origin, sign off your commits by including the line:

```
Signed-off-by: Your Name <your.email@example.com>
```

You can add this automatically by using `git commit -s` when committing changes.

## Reading record diffs

Prose in a record is stored as one escaped string, so a one-word edit shows in `git diff` as one very long line replaced by another. A display-only git `textconv` driver expands it. `.gitattributes` is committed, but the driver is local git config, so a fresh clone must install it once:

```bash
bash scripts/install-record-textconv.sh
```

After that, `git diff`, `git show` and `git log -p` show each record's prose one sentence per line. Bytes on disk, schemas and the spec are untouched, and a file the driver cannot parse is shown as it is.

It does not help with:

- merge conflicts: they still occur on the raw single line;
- `git blame`: still line-level on the unexpanded file;
- the pull request view on github.com: `textconv` is local config.

For the first two, and for a quick read without the driver, `git diff --word-diff` works with no setup.
