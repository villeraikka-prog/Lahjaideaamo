import {test} from 'node:test';
import assert from 'node:assert/strict';
import {compareRelease} from './release-check.mjs';

const routes = ['/kuvalahjat/', '/lahja-leipojalle/', '/kosmetiikkalahjat/', '/aineeton-lahja/', '/blog/avaa-kun-kirjeet-ystavalle/',
  ...Array.from({length:105},(_,i) => '/test-' + i + '/')];
const next = {routes, ids:['stable-id', 'new-id'], active:574};
test('publishing fails if the protected guides and letters disappear, even if URL count stays constant', () => {
  for (const slug of routes.slice(0,5)) {
    assert.throws(() => compareRelease({...next,routes:routes.filter(x=>x!==slug)}, {routes:[],ids:[]}),/Release blocked/);
  }
});
test('publishing preserves live URLs, identities and the active catalogue floor', () => {
  assert.doesNotThrow(() => compareRelease(next, {routes,ids:['stable-id']}));
  assert.throws(() => compareRelease({...next,active:510}, next), /Release blocked/);
  assert.throws(() => compareRelease(next,{routes:[...routes,'/latest/'],ids:[]}),/latest/);
  assert.throws(() => compareRelease(next,{routes,ids:['another-id']}),/another-id/);
});
