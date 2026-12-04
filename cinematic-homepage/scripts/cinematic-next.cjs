// Composes the existing Next.js config rather than replacing its CMS configuration.
// Used only in the locally cloned legacy project.
function withCinematic(original, destination = '/cinematic/index.html') {
  return async function cinematicConfig(phase, context) {
    const config = await (typeof original === 'function' ? original(phase, context) : original) || {};
    if (config.output === 'export') throw new Error('The cinematic root rewrite requires a Next.js server, not output: export.');
    if (config.basePath) throw new Error('Legacy basePath needs a manual cinematic asset-path adjustment.');
    const oldRewrites = config.rewrites;
    return {
      ...config,
      async rewrites(...args) {
        const previous = typeof oldRewrites === 'function' ? await oldRewrites.apply(config, args) : oldRewrites;
        const root = {
          source: '/', destination,
          missing: [{ type: 'query', key: 'preview', value: '1' }]
        };
        if (!previous || Array.isArray(previous)) return { beforeFiles: [root], afterFiles: previous || [], fallback: [] };
        const before = previous.beforeFiles || [];
        if (before.some(r => r.source === '/')) throw new Error('Legacy project has a root beforeFiles rewrite; reconcile it manually before enabling the new homepage.');
        return { ...previous, beforeFiles: [root, ...before] };
      }
    };
  };
}
module.exports = withCinematic;
