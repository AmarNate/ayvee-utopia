The three linters and their rules. Installed outside the repo, versions pinned:

    mkdir -p /tmp/lint && cd /tmp/lint && npm init -y
    npm i eslint@9 prettier@3 stylelint@16 stylelint-config-standard@36 globals

then, from the repo: `AVLINT=/tmp/lint node tools/lint/run.mjs` (`--fix` lets Prettier write).

Rules that are off in stylelintrc.json, and why:

- `no-duplicate-selectors`, `no-descending-specificity`: the HUD was drawn three times (1.3, the Eclipse, the studio) and each
  lies over the one before. Folding them into one is work on the look, not on the files: it belongs to the finish (NEXT.md).
- `selector-not-notation`: the shorter form weighs differently, so it can change which rule wins.
- `length-zero-no-unit`: a zero inside calc() needs its unit.
- the naming, colour and range notations: taste, and the names are already in use.
