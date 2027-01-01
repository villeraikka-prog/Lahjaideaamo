import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {parseDocument} from 'htmlparser2';
import {getElementsByTagName} from 'domutils';
import {markShopLinks} from './event-catalog.mjs';
import {validEvent} from '../worker/events.mjs';
import {guideSelection, applyGuideSelection} from './guide-picks.mjs';
import {comparison} from './card-comparison.mjs';
import {insertChoices} from './shop-choices.mjs';
import catalog from '../idea-affiliate-links.js';
import titles from '../app.js';

const read = slug => readFileSync(new URL('../' + slug + '/index.html', import.meta.url), 'utf8');
const elements = (html, tag) => getElementsByTagName(tag, parseDocument(html).children);
const sponsored = html => elements(html,'a').filter(a => a.attribs.rel?.includes('sponsored')).map(a => a.attribs.href);

test('each 17-year-old slot has multiple purchasable gifts and stable saved products', () => {
  for (const slug of ['lahja-teinille','lahja-teinipojalle','lahja-teinitytolle','joululahja-teinille']) {
    const source = read(slug);
    const page = insertChoices(source, slug);
    const age = elements(page, 'div').find(el => el.attribs['data-guide-placement'] === 'age-17');
    assert.ok(getElementsByTagName('article',age.children).length >= 2);
    assert.ok(!page.includes('<!-- gift-choice:'));
    for (const a of sponsored(source)) assert.ok(sponsored(page).includes(a));
    for (const el of elements(page,'article').filter(el => el.attribs.class === 'shop-choice')) {
      const id = el.attribs['data-idea-id'];
      const entry = catalog[id];
      assert.ok(titles[id] && entry.checked && entry.checkedOn && !entry.unavailableSince);
      assert.equal(getElementsByTagName('button', el.children)[0].attribs['data-favorite-id'],id);
      const action = getElementsByTagName('a',el.children)[0].attribs;
      assert.equal(action.rel, 'sponsored');
      assert.match(action['aria-label'],/mainoslinkki/);
      const target = new URL(action.href);
      const expected = new URL(entry.url);
      if (target.pathname === '/t/t' && target.searchParams.has('as')) {
        assert.equal(target.searchParams.get('epi'),slug);
        assert.equal(target.searchParams.get('epi2'),id);
        for (const u of [target,expected]) for (const key of ['epi','epi2']) u.searchParams.delete(key);
      }
      if (expected.pathname === '/c' && expected.searchParams.get('a') === '525413' && expected.searchParams.has('r')) {
        assert.equal(target.searchParams.get('r'), slug + '--' + id);
        target.searchParams.set('r', expected.searchParams.get('r'));
        expected.searchParams.sort();
        target.searchParams.sort();
      }
      assert.equal(target.href,expected.href);
    }
  }
});

test('gift-card comparison preserves all original links and states missing values explicitly', () => {
  const slug='sahkoinen-lahjakortti', base=guideSelection(slug);
  const expanded=comparison(slug,base);
  const page=applyGuideSelection(read(slug),slug,expanded);
  const cards=elements(page,'article').filter(el=>el.attribs['data-guide-selection']);
  assert.equal(cards.length,7);
  assert.equal(new Set(cards.map(el=>el.attribs.id)).size,7);
  for (const item of base.picks) assert.ok(sponsored(page).includes(item.href));
  const attrs=key=>cards.find(el=>el.attribs['data-guide-selection']===key).attribs;
  assert.equal(attrs('musiikki-kiertue-15')['data-raja'],'15');
  const shirt = elements(page,'a').find(a => a.attribs.href === 'https://www.spreadshirt.fi/suunnittele/lahjat/lahjakortteja');
  assert.ok(shirt && !shirt.attribs.rel?.includes('sponsored'));
  assert.doesNotMatch(shirt.attribs['aria-label'], /mainoslinkki/);
  assert.equal(attrs('scandic-lahjakortti')['data-raja'],'20');
  assert.match(attrs('antikvaari')['data-toimitus'],/itselle saajalle/);
  assert.equal(cards.filter(el=>el.attribs['data-toimitus'].includes('tulosta')).length,4);
  assert.equal(attrs('kahvi-sahkoinen-kahvikortti')['data-toimitus'],'');
  assert.equal(Number(attrs('pelaaminen-lisa-5')['data-raja']),24);
  assert.equal(Number(attrs('antikvaari')['data-raja']),10);
  assert.equal(elements(page,'select').length,5);
  assert.match(page,/class="gift-filters"[^>]+ hidden>/);
});

test('inline events identify a link consistently and leave its original destination untouched', () => {
  const input='<a href="/abc">Home</a><a href="https://example.org/a?r=2&amp;t=1" rel="nofollow sponsored">Product</a><div data-guide-offer="book"><a href="https://example.org/b" rel="sponsored">Book</a></div>';
  const output=markShopLinks(input);
  assert.deepEqual(sponsored(output),sponsored(input));
  assert.equal((output.match(/data-guide-offer=/g)||[]).length,2);
  assert.match(output,/data-guide-offer="link-[0-9a-f]{14}"/);
  assert.equal(markShopLinks(output),output);
});

test('secondary teen recommendations and inline product links have distinct, stable placements', () => {
  for (const slug of ['lahja-teinille','joululahja-teinille']) {
    const section = elements(read(slug),'section').find(el => el.attribs.class === 'teen-quick-picks');
    assert.equal(section.attribs['data-guide-placement'], 'teen-more');
    const event = {version:1, name:'affiliate_click', page:'/' + slug + '/', idea_id:'elamykset-2', surface:'guide', placement:'teen-more'};
    assert.ok(validEvent(event));
    assert.ok(!validEvent({...event, surface:'finder'}));
    assert.ok(!validEvent({...event, page:'/lahja-pelaajalle/'}));
  }
  for (const [slug, id, sku, count] of [
    ['lukijalle','kirjat-4','13851',1], ['lukijalle','askartelu-sakura','117051-1',1],
    ['lahja-lautapelaajalle','lautapelit-kissaflipperi','2803312',1],
    ['musiikinystavalle','musiikki-otamatone','26285857',1], ['lahja-pelaajalle','pelaaminen-dualsense','7234546',1]
  ]) {
    const links = elements(markShopLinks(read(slug)), 'a').filter(el => el.attribs['data-idea-id'] === id);
    assert.equal(links.length, count, slug);
    const placements = new Set();
    for (const anchor of links) {
      assert.equal(anchor.attribs['data-idea-id'], id);
      assert.ok(anchor.attribs['data-guide-offer']);
      const q = new URL(anchor.attribs.href).searchParams;
      assert.deepEqual(q.getAll('as'), ['2135692721']);
      assert.deepEqual(q.getAll('cupa_sku'), [sku]);
      assert.deepEqual(q.getAll('epi'), [slug]);
      assert.equal(anchor.attribs.rel, 'sponsored');
      let section = anchor;
      while (section && !section.attribs?.['data-guide-placement']) section = section.parent;
      const placement = section?.attribs['data-guide-placement'] || 'inline';
      assert.deepEqual(q.getAll('epi2'), [id + (placement === 'quick-picks' ? '-nosto' : '')]);
      placements.add(placement);
    }
    assert.equal(placements.size, count, id);
  }
});

test('additional guide views, comparison and placement clicks accept only public dimensions', () => {
  const view={version:1,name:'page_view',page:'/lahja-teinitytolle/',viewport:'compact'};
  const click={...view,name:'affiliate_click',idea_id:'elamykset-2',surface:'guide',placement:'age-17'};
  assert.ok(validEvent(view));
  assert.ok(validEvent(click));
  assert.ok(validEvent({...click,page:'/sahkoinen-lahjakortti/',placement:'comparison'}));
  for (const page of ['/tulostettava-lahjakortti/','/valitse-yksi-kolmesta/']) {
    assert.ok(validEvent({...view,page,name:'compare_open'}));
    assert.ok(!validEvent({...view,page,name:'compare_open',message:'private'}));
  }
  for (const bad of [{...view,page:'/unknown/'},{...view,idea_id:'elamykset-2'},
    {...view,page:'/lahja-teinitytolle/?nimi=Aino'},{...view,name:'compare_open'},
    {...click,placement:'age-private'},{...click,href:'https://example.org/'}]) assert.ok(!validEvent(bad));
});

test('guide shortcuts lead to the explanation before the one tracked link', () => {
  for (const [slug, id] of [['lukijalle', 'lukuvalo'], ['musiikinystavalle', 'otamatone'], ['lahja-lautapelaajalle', 'kissaflipperi']]) {
    const source = read(slug);
    const quick = elements(source, 'section').find(el => el.attribs.class === 'guide-picks');
    assert.ok(quick, slug);
    const links = elements(source, 'a').filter(el => el.attribs.href === '#' + id);
    assert.ok(links.some(link => link.parent.parent.parent.attribs?.class === 'guide-picks'), slug);
    assert.ok(links.every(link => !link.attribs.rel?.includes('sponsored')), slug);
    assert.ok(source.includes('id="' + id + '"'));
  }
});
