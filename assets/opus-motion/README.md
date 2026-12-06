# Opus Motion package compatibility fixture

`specs/demo.json` is copied from the MIT-licensed Opus Motion Library at commit `7bde15aa904671fb0a1a06c2d88e7012dbab2069`:

https://github.com/GovinduSasanka/opus-motion-library/blob/7bde15aa904671fb0a1a06c2d88e7012dbab2069/specs/demo.json

The upstream package's `package.json` file allowlist omits the `specs/` directory even though `src/Root.tsx` imports `../specs/demo.json`. This fixture is restored into `node_modules/opus-motion-library/specs/demo.json` by `scripts/patch-opus-package.mjs` after installation. It is only a default composition spec required for bundling the upstream Remotion root; it is not an added user asset or a modification of upstream source.
