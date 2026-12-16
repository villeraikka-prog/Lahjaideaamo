"""Run after the Cloudflare build. Requires Python Playwright, Chrome or WebKit."""
import argparse
from pathlib import Path
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from playwright.sync_api import sync_playwright

args = argparse.ArgumentParser()
args.add_argument('--url')
args.add_argument('--engine', choices=['chrome', 'webkit'], default='chrome')
args.add_argument('--widths', nargs='+', type=int, default=[320,390,600,601,768,1024,1050,1051,1440])
args.add_argument('--output', type=Path)
opts = args.parse_args()
base = opts.url
if not base:
    class Site(SimpleHTTPRequestHandler):
        def __init__(self, *a, **kw):
            super().__init__(*a, directory=str(Path(__file__).resolve().parents[1]/'dist/site'), **kw)
        def copyfile(self, source, outputfile):
            try:
                super().copyfile(source, outputfile)
            except (ConnectionAbortedError, ConnectionResetError, BrokenPipeError):
                pass
        def log_message(self, *a):
            pass
    server = ThreadingHTTPServer(('127.0.0.1', 0), Site)
    Thread(target=server.serve_forever, daemon=True).start()
    base = 'http://127.0.0.1:' + str(server.server_port)

errors = []
def check(ok, *info):
    if not ok:
        errors.append((width, *info))
        print('FAIL', errors[-1], flush=True)

def capture(name, selector):
    loc = page.locator(selector)
    page.evaluate('document.fonts.ready')
    check(page.evaluate('document.documentElement.scrollWidth <= innerWidth+1'), name, 'overflow')
    if opts.output:
        opts.output.mkdir(exist_ok=True, parents=True)
        loc.first.screenshot(path=str(opts.output / f'{width}-{name}.jpg'), animations='disabled', style='header {visibility:hidden} html {scroll-behavior:auto!important}')

def rows(selector, action):
    rects = page.locator(selector).evaluate_all("""(nodes, action) => nodes.filter(n=>n.offsetWidth).map(n=>{
        let r=n.getBoundingClientRect(), a=n.querySelector(action)?.getBoundingClientRect();
        return [r.x,r.y,r.width,r.height,a?.y,a?.height,n.scrollWidth-n.clientWidth];
    })""",action)
    check(len(rects)>=3, selector, 'missing cards')
    for i, r in enumerate(rects):
        check(r[-1]<=1,selector,'card overflow',r)
        for t in rects[:i]:
            if abs(r[1]-t[1])<1:
                check(all(abs(r[j]-t[j])<=1 for j in [2,3]),selector,'dimensions',r,t)
                if r[4] is not None and t[4] is not None:
                    check(abs(r[4]-t[4])<=1 and abs(r[5]-t[5])<=1,selector,'buttons',r,t)
    return rects

with sync_playwright() as pw:
    browser = pw.webkit.launch() if opts.engine=='webkit' else pw.chromium.launch(channel='chrome',args=['--disable-gpu'])
    for width in opts.widths:
        page=browser.new_page(viewport={'width':width,'height':920},is_mobile=width<=600,has_touch=width<=1024)
        page.set_default_timeout(15000)
        page.on('pageerror',lambda e: check(False,str(e)))
        page.route('**/api/events*',lambda r:r.fulfill(status=204))
        try:
            page.goto(base+'/?aihe=askartelu&saaja=lapsi&budjetti=35&budjettimalli=max#tulokset',wait_until='domcontentloaded')
            page.add_style_tag(content='html {scroll-behavior:auto!important}')
            page.wait_for_selector('.result-card')
            capture('finder','#idea-results')
            rows('.result-card', '.shopping-option a')
            special=page.locator('.result-card--surprise')
            check(special.count()==1,'surprise')
            if width>1050:
                check(abs(special.bounding_box()['width']-page.locator('#idea-results').bounding_box()['width'])<1,'short row')
            first=page.locator('.result-card').first
            first.locator('.save-idea').click()
            check(page.locator('#suosikit').is_visible(),'save')
            if page.is_visible('#shuffle-button'):
                before=special.get_attribute('data-idea-id')
                page.click('#shuffle-button')
                check(before!=special.get_attribute('data-idea-id'),'shuffle')
            page.click('#more-button')
            check(page.locator('.result-card').count()>4,'more')
            rows('.result-card', '.shopping-option a')
            capture('shelf','.home-gift-shelf')
            heights=[]
            for tag in ['kaikki','alle-20','itse','elamys']:
                page.click('[data-shelf-filter="'+tag+'"]')
                grid=page.locator('#home-shelf-grid')
                for _ in range(12):
                    links=grid.locator('a').evaluate_all('els=>els.map(e=>e.href)')
                    check(len(set(links))==3,'shelf',tag,len(links))
                    heights.append(grid.bounding_box()['height'])
                    nxt=page.locator('#home-shelf-next')
                    if not nxt.is_visible() or 'alusta' in nxt.inner_text(): break
                    nxt.evaluate('(e)=>e.click()')
                if page.is_visible('#home-shelf-prev') and page.is_enabled('#home-shelf-prev'): page.click('#home-shelf-prev')
            check(max(heights)-min(heights)<2,'shelf jump',min(heights),max(heights))
            for path,sel,cta in [('tarjoukset','.partner-offer-grid > .partner-offer-card','a.guide-cta'),('joululahjaideat','.guide-selection-card','a[rel~=sponsored]')]:
                page.goto(base+'/'+path+'/',wait_until='domcontentloaded')
                if path=='tarjoukset' and page.locator(sel).count()<3:
                    check(page.locator(sel).count()>0 or page.is_visible('.partner-offer-empty'),'empty state')
                    continue
                capture(path,sel.split(' > ')[0] if path=='tarjoukset' else '.guide-selection-grid')
                rows(sel,cta)
                if path=='tarjoukset':
                    check(page.locator(sel+' img').count()==page.locator(sel).count(),'offer photos')
            print('checked',width,flush=True)
        except Exception as e:
            check(False,str(e)[:280])
        finally:
            page.close()
    browser.close()
if errors:
    raise SystemExit(f'{len(errors)} visual checks failed')
