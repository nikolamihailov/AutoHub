// Vercel entry point (see the root vercel.json "services.server.entrypoint").
// Vercel checks that the entrypoint exists BEFORE it runs the build, so it can't
// point straight at dist/vercel.cjs (that file is only created by `npm run build`).
// Vercel Services ships this function WITHOUT node_modules, so the build bundles
// our code plus all dependencies into that one file with esbuild.
module.exports = require('./dist/vercel.cjs');
