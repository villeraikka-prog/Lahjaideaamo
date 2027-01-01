import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, statSync} from 'node:fs';
import {createHash} from 'node:crypto';
import vm from 'node:vm';
import imageVariants from '../responsive-images.js';
import links from '../idea-affiliate-links.js';
import {fillResponsiveImages} from './responsive-images.mjs';

const root = new URL('../', import.meta.url);
const read = file => readFileSync(new URL(file, root));
const reports = JSON.parse(read('content/responsive-image-sizes.json'));
const app = read('app.js').toString();
const mediaSource = app.slice(app.indexOf('  const invitationIds ='), app.indexOf('  // Deduplicate what opens')) +
  app.slice(app.indexOf('  const themePhoto ='), app.indexOf('  // Keep the card illustrated'));
const sandbox = {window: {GIFT_IMAGE_VARIANTS: imageVariants}, shopOffers: [], affiliateReferrerPolicy: () => ''};
vm.runInNewContext(mediaSource + '\nglobalThis.render = cardMedia; globalThis.scenes = giftScenes;', sandbox);

test('all targeted originals are preserved and every delivery asset is smaller', () => {
  const sources = JSON.parse(read('content/responsive-image-sources.json'));
  assert.deepEqual(reports.map(report => report.source), sources);
  for (const report of reports) {
    const source = read(report.source);
    assert.equal(createHash('sha256').update(source).digest('hex'), report.sourceSha256, report.source);
    const image = imageVariants['/' + report.source];
    const widths = image.variants.map(([width]) => width);
    assert.deepEqual(widths, [...new Set(widths)].sort((a, b) => a - b));
    assert.ok(widths.every(width => width <= image.width), 'No enlargement: ' + report.source);
    for (const variant of report.variants) {
      assert.equal(statSync(new URL(variant.file, root)).size, variant.bytes, variant.file);
      assert.ok(variant.bytes < report.sourceBytes, 'Smaller delivery: ' + variant.file);
      assert.ok(image.variants.some(([, path]) => path === '/' + variant.file), variant.file);
    }
  }
});

test('direct product images use responsive variants in results and saved thumbnails', () => {
  const idea = {id: 'puutarha-lisa-4', title: 'Utenu-lintulauta', image: '/tuote-utenu-ikkunalintulauta.jpg', types: ['esine']};
  const card = sandbox.render(idea).html;
  const saved = sandbox.render(idea, false).html;
  assert.match(card, /src="\/responsive-tuote-utenu-ikkunalintulauta-640.webp"/);
  assert.match(card, /320w, .*640w, .*960w/);
  assert.match(saved, /src="\/responsive-tuote-utenu-ikkunalintulauta-320.webp"/);
  assert.match(saved, /sizes="66px"/);
  assert.match(card, /data-fallback-src=/);
});

test('unknown merchant images retain their URL and do not get invented variants', () => {
  const idea = {id: 'puutarha-lisa-4', title: 'Kuva', image: 'https://images.example.test/photo.jpg?a=1&b=2', types: ['esine']};
  const html = sandbox.render(idea).html;
  assert.match(html, /src="https:\/\/images.example.test\/photo.jpg\?a=1&amp;b=2"/);
  assert.doesNotMatch(html, /srcset=/);
});

test('embroidery does not match books and a genuine book still does', () => {
  const bag = sandbox.render({id: 'vaatteet-lisa-3', title: 'Itse kirjailtu kangaskassi', types: ['itse']}).html;
  assert.match(bag, /src="\/kortti-laukku.webp"/);
  assert.doesNotMatch(bag, /kortti-kirjat/);
  const book = sandbox.render({id: 'kirjat-0', title: 'Kirja omalla omistuksella', types: ['esine']}).html;
  assert.match(book, /idea-pen\.svg/);
});

test('the verified IVALO Terra Mini image takes precedence over its labelled fallback', () => {
  const idea = {id:'korut-3', title:'Globe Hopen Terra Mini -korvakorut', types:['esine'], ...links['korut-3']};
  idea.link = {matchType:'exact', label:idea.label, sponsored:true, url:idea.url};
  const media=sandbox.render(idea);
  assert.equal(idea.price,14.5);
  assert.equal(idea.checkedOn,'9.12.2026');
  assert.equal(media.source,'/tuote-globe-hope-terra-mini.jpg');
  assert.ok(statSync(new URL(media.source.slice(1),root)).size>5000);
  assert.match(media.html,/Terra Mini -nappikorvakorut/);
  assert.match(media.html,/card-photo--product/);
  assert.doesNotMatch(media.html,/earrings\.svg|Esimerkkikuva/);
});

test('scenes illustrate the gift instead of a different product from the same category',()=>{
  const keys=new Set();
  for(const [id,file] of Object.entries(sandbox.scenes)) {
    const media=sandbox.render({id, title:'Lahja', types:['itse']});
    assert.equal(media.source,'/'+file,id);
    assert.match(media.html,/Kuvituskuva/);
    const digest=createHash('sha256').update(read(file)).digest('hex');
    assert.ok(!keys.has(digest),id);
    keys.add(digest);
  }
  assert.equal(sandbox.scenes['vaatteet-lenkkarit'],'kuvitus-tennarit.webp');
  assert.equal(sandbox.scenes['kauneus-6'],'kuvitus-kampaus.webp');
  assert.equal(sandbox.scenes['lemmikit-0'],'kuvitus-koiranherkut.webp');
});

test('earring example is clearly distinguished from the linked exact product', () => {
  const idea = {id: 'korut-3', title: 'Korvakorut kotimaiselta tekijältä', types: ['esine'], link: {matchType: 'exact', shop: 'IVALO', sponsored: true, url: 'https://affiliate.example.test/terra', label: 'Terra Mini'}};
  const html = sandbox.render(idea).html;
  assert.match(html, /src="\/idea-earrings.svg"/);
  assert.match(html, /Esimerkkikuva korvakoruista/);
  assert.match(html, /Kuvassa ei ole linkin Terra Mini -malli/);
  assert.doesNotMatch(html, /Tuotekuva|card-photo--product|kortti-riipus/);
  assert.match(html, /href="https:\/\/affiliate.example.test\/terra"/);
});

test('guide image processing keeps attributes, links and author sizes and is idempotent', () => {
  const original = '<a rel="sponsored" href="https://affiliate.example.test/a"><img src="/tuote-panda-joulupaketti.png" width="1080" height="1080" alt="Pandan joulupaketti" loading="lazy" decoding="async" sizes="300px"></a>';
  const result = fillResponsiveImages(original);
  assert.match(result, /responsive-tuote-panda-joulupaketti-640.webp/);
  assert.match(result, /srcset=".*320w, .*640w, .*960w"/);
  assert.match(result, /sizes="300px"/);
  assert.match(result, /loading="lazy" decoding="async"/);
  assert.match(result, /alt="Pandan joulupaketti"/);
  assert.match(result, /rel="sponsored" href="https:\/\/affiliate.example.test\/a"/);
  assert.equal(fillResponsiveImages(result), result);
  assert.equal(fillResponsiveImages('<img src="/kortti-rantapolku.webp" class="guide-cover-photo">'), '<img src="/kortti-rantapolku.webp" class="guide-cover-photo">');
});

test('reviewed shop photos stay paired with the original product on cards, in favorites and in guides', () => {
  const sources = JSON.parse(read('content/partner-image-delivery.json'));
  const products = vm.runInNewContext(read('idea-affiliate-links.js').toString() + ';ideaAffiliateLinks');
  const hashes = new Set();
  for (const row of sources) {
    assert.equal(products[row.id].image, row.src, row.id);
    const variants = imageVariants[row.src];
    const idea = {id:row.id, title:row.id, types:['esine'], image:row.src};
    assert.equal(variants.variants.length, 2);
    assert.ok(variants.variants[0][0] < variants.variants[1][0]);
    assert.ok(sandbox.render(idea).html.includes('src="' + variants.src + '"'));
    assert.ok(sandbox.render(idea,false).html.includes('src="' + variants.variants[0][1] + '"'));
    const img = fillResponsiveImages('<img src="' + row.src.replaceAll('&','&amp;') + '" alt="Kuva">');
    assert.ok(img.includes('src="' + variants.src + '"') && img.includes('srcset='));
    for (const [i, v] of row.variants.entries()) {
      assert.deepEqual(variants.variants[i], [v.width, '/' + v.file]);
      const buf = read(v.file);
      assert.equal(createHash('sha256').update(buf).digest('hex'), v.sha256);
      assert.equal(buf.length, v.size);
      assert(!hashes.has(v.sha256),row.id);
      hashes.add(v.sha256);
    }
  }
});
