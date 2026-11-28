// Vercel entry point (see the root vercel.json "services.server.entrypoint").
// Vercel checks that the entrypoint exists BEFORE it runs the build, so it can't
// point straight at dist/vercel.js (that file is only created by `npm run build`).
// This small committed file loads the compiled app instead.
module.exports = require('./dist/vercel.js').default;
