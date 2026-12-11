const { createHash } = require('node:crypto');
const assert = require('node:assert/strict');

const sha = '163633bed8a0aea35e738c297fc54cfac276dea8135ae6b70fab3f871e9be4ca';
const filmPath = '/assets/product-access/trust-network-loop.mp4?sha256=' + sha;

function abortedTrustFilm(request, origin) {
  return request.url() === new URL(filmPath, origin).href && request.method() === 'GET'
    && request.resourceType() === 'media' && request.failure()?.errorText === 'net::ERR_ABORTED';
}

async function verifyTrustFilm(request, origin) {
  const response = await request.get(new URL(filmPath, origin).href);
  assert.equal(response.status(), 200);
  assert.equal(createHash('sha256').update(await response.body()).digest('hex'), sha);
  await response.dispose();
}

module.exports = { abortedTrustFilm, verifyTrustFilm };
