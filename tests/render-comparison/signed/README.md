A signed difference report for a corpus is `signed/<corpus id>.json`:
`{ "signer": "...", "date": "YYYY-MM-DD", "differences": [ { "document": "<composition id or navigation>", "place": "<JSON pointer or text:line>", "line": <G4 line number> } ] }`.
A difference under no entry here is unexplained. An entry with no signer or date, or a line not in `../differences.json`, is unsigned. A later run must match it. None exists for unit 1: the pinned build compared with itself has no differences.
