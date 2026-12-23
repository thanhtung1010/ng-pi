import aiCatalog from './public/.well-known/ai-catalog.json';
import ardManifest from './public/.well-known/ard.json';

interface Env {
  ASSETS: { fetch(request: Request): Promise<Response> };
}

const JSON_HEADERS = {
  'content-type': 'application/json; charset=utf-8',
  'access-control-allow-origin': '*',
  'cache-control': 'public, max-age=3600',
};

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const { pathname } = new URL(request.url);

    if (pathname === '/.well-known/ai-catalog.json') {
      return new Response(JSON.stringify(aiCatalog, null, 2), { headers: JSON_HEADERS });
    }

    if (pathname === '/.well-known/ard.json') {
      return new Response(JSON.stringify(ardManifest, null, 2), { headers: JSON_HEADERS });
    }

    return env.ASSETS.fetch(request);
  },
};
