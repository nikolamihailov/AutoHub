// Vercel entry point (see the root vercel.json "services.server.entrypoint").
// Vercel checks that the entrypoint exists BEFORE it runs the build, so it can't
// point straight at dist/vercel.js (that file is only created by `npm run build`).
// This small committed file loads the compiled app instead.
//
// If the app fails to load (e.g. a missing native module), respond with the
// error instead of Vercel's opaque FUNCTION_INVOCATION_FAILED page.
let app;
try {
  app = require('./dist/vercel.js').default;
} catch (error) {
  console.error('App failed to load', error);
  app = (_req, res) => {
    res.statusCode = 500;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: 'App failed to load', message: String(error && error.message) }));
  };
}
module.exports = app;
