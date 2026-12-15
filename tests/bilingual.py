"""Check both languages in isolated, offline browser contexts."""
from pathlib import Path
import re
import sys
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
HAN = re.compile(r'[\u3400-\u9fff]')


def check(page, path):
    errors, network = [], []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('request', lambda req: network.append(req.url) if req.url.startswith(('http:', 'https:')) else None)
    page.on('console', lambda msg: errors.append(msg.text) if msg.type == 'error' else None)
    page.set_default_timeout(7000)
    page.goto(path.as_uri())
    page.wait_for_selector('body[data-ready]')
    click = page.click

    def button(name):
        page.get_by_role('button', name=name, exact=True).click()

    def saved():
        return page.evaluate("localStorage.getItem('earth-dice:1')")

    def english():
        assert page.locator('html').get_attribute('lang') == 'en'
        # Exclude the intentional bilingual selector and non-visual select values.
        texts = page.evaluate("""() => {
            const out=[];
            for (const n of document.querySelectorAll('body *')){
                if(!n.getClientRects().length || n.closest('.language,svg,template'))continue;
                for(const t of n.childNodes)if(t.nodeType===3)out.push(t.nodeValue);
                out.push(n.title||'',n.getAttribute('aria-label')||'',n.getAttribute('alt')||'');
                if (n.tagName==='SELECT')out.push(...Array.from(n.options,o=>o.text));
            }
            return out;
        }""")
        untranslated = [t for t in texts if HAN.search(t)]
        assert not untranslated, untranslated[:6]
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        assert page.locator('#modal').evaluate("m=>m.scrollWidth<=m.clientWidth")
        assert not errors, errors

    def manual(dice):
        click('#manual')
        page.fill('#raw', dice)
        page.press('#raw', 'Enter')
        page.wait_for_selector('#roll:enabled')

    def resize(w,h=844):
        page.set_viewport_size({'width':w,'height':h})

    def swap():
        before = saved()
        click('#language')
        assert saved() == before

    assert '二次创作' in page.inner_text('#body .worldNote')
    assert page.inner_text('.languageNote small') == '本游戏不设外语教学环节。'
    assert page.locator('.languageNote small').count()==1 and saved() is None
    click('#guideLanguage')
    assert 'reimagines the real Earth' in page.inner_text('#body .worldNote')
    assert 'customs' in page.inner_text('.languageNote')
    assert 'foreign language' in page.inner_text('.languageNote small')
    for w,h in [(320,568),(390,844),(1360,850)]:
        resize(w,h)
        english()
        assert page.locator('#startGame').evaluate('b=>b.getBoundingClientRect().bottom<=innerHeight')
    page.locator('#body details').evaluate_all('ds=>ds.forEach(d=>d.open=true)')
    english()
    click('#aboutLink')
    click('#originsLink')
    click('.originList summary')
    english()
    assert page.locator('.archiveCard').count()==3
    click('#backToAbout')
    click('#backFromAbout')
    click('#startGame')
    assert saved() is None
    for width in [320,360,375,390,412,501,540,600,651,768,900,901,1280,1440]:
        resize(width)
        english()
        assert page.locator('.bar').evaluate('el=>el.scrollWidth<=el.clientWidth+1'),width
    click('#multi')
    assert page.locator('.menuopt:disabled').count()==3
    english()
    click('#close')
    click('#manual')
    page.fill('#raw','17')
    click('#commit')
    assert '12' in page.inner_text('#feedback')
    english()
    click('#example')
    click('#commit')
    page.wait_for_selector('#roll:enabled')
    english()
    assert 'North Pacific Ocean' in page.inner_text('#report')
    click('#report .quote')
    assert 'Maiden Voyage' in page.inner_text('#body')
    assert page.locator('#modal .language').count()==0
    english()
    click('#close')
    manual('444136 412315')
    image = page.locator('#report .stamp svg').evaluate('n=>n.outerHTML')
    coords = page.inner_text('#report .coords')
    swap()
    assert '肯尼亚西部高地' in page.inner_text('#report')
    swap()
    assert page.inner_text('#report .coords')==coords
    assert image==page.locator('#report .stamp svg').evaluate('n=>n.outerHTML')
    click('#report .stamp')
    english()
    click('#close')
    click('#log')
    english()
    history = page.inner_text('#body')
    assert '30,000' in history and 'CSV' not in history and 'Export' not in history
    assert page.locator('#body [download]').count() == 0
    records = page.locator('.record')
    assert records.count() == 2
    assert 'Western Highlands of Kenya' in records.first.inner_text()
    assert 'North Pacific Ocean' in records.last.inner_text()
    records.first.click()
    english()
    assert 'Roll 2' in page.inner_text('#dialogTitle')
    button('Back to history')
    page.locator('.record').last.click()
    english()
    button('View on globe')
    page.wait_for_selector('#roll:enabled')
    swap()
    assert '回看 #1' in page.inner_text('#report')
    swap()
    assert 'North Pacific Ocean' in page.inner_text('#report') and 'Replay #1' in page.inner_text('#report')
    click('[data-mode="polar"]')
    manual('13125')
    english()
    assert 'Sichuan Basin' in page.inner_text('#report')
    page.reload()
    page.wait_for_selector('body[data-ready]')
    english()
    assert 'Sichuan Basin' in page.inner_text('#report')
    print('PASS',path.name,'guide, 14 widths, in-game history, portraits, switching on a past roll and reload')

    # Unlock every batch option with real animal rolls. The fixture below fixes
    # the random stream only inside this isolated page so the replay is repeatable.
    def seed(n):
        page.evaluate("""count=>{
        const key='earth-dice:1',book=FieldLedger.fresh();
        const codes='12514 13541 12254 11211 43321 15361 14242 14262 15512 14234 45111 44212 12556 12421 11124 14236 14633 11123 11135 11111 11553 45316 15265 11513 12113 11151 14512 11112 11451 41632 12315 12432 14114 11116 15311'.split(' ');
        for(const code of codes.slice(0,count)){
            const v=DiceEarth.play('polar',DiceEarth.parseDice('polar',code));
            if(v.win)throw Error('Expected an animal');
            const {t}=FieldLedger.add(book,'polar',v,true);
            book.polar.history.unshift(t);
        }
        book.mode='fair';
        localStorage.setItem(key,JSON.stringify(book));
    }""",n)
        page.reload()
        page.wait_for_selector('body[data-ready]')
        page.evaluate("""() => {
            let r=42,s=543;
            Math.random=()=>{r=(Math.imul(r,1664525)+1013904223)>>>0;return r/4294967296;};
            crypto.getRandomValues=a=>{for(let i=0;i<a.length;i++){s=(Math.imul(s,1664525)+1013904223)>>>0;a[i]=s>>>24;}return a};
        }""")

    seed(25)
    click('#multi')
    page.locator('.menuopt').nth(2).click()
    page.wait_for_selector('.batchFound')
    english()
    assert page.locator('.encounters[open]').count()==1
    assert page.locator('.encounter').count()==18
    assert 'file size limit' in page.locator('.highlight').first.inner_text()
    page.locator('.highlight').first.click()
    button('View on globe')
    english()
    assert '204' in page.inner_text('#reviewIndex')
    swap()
    assert '牙还在画面外' in page.inner_text('#report')
    click('#backToBatch')
    assert '本次连掷结果' in page.inner_text('#dialogTitle')
    assert page.locator('.highlight.reviewSpot').count()==1
    page.locator('.encounter').first.click()
    button('在地球上看')
    portrait=page.locator('#report .stamp svg').evaluate('n=>n.outerHTML')
    swap()
    assert portrait==page.locator('#report .stamp svg').evaluate('n=>n.outerHTML')
    click('#backToBatch')
    english()
    assert page.locator('.encounter.reviewSpot').count()==1
    button('All rolls')
    english()
    button('Play from start')
    click('#autoSlide')
    click('#nextSlide')
    swap()
    assert '第 2 次' in page.inner_text('#reviewIndex')
    swap()
    assert 'Roll 2 of 1,000' in page.inner_text('#reviewIndex')
    click('#backToBatch')
    click('#close')
    page.reload()
    page.wait_for_selector('body[data-ready]')
    click('#multi')
    english()
    click('.lastBatch')
    english()
    click('.medalLink')
    english()
    assert page.locator('.photoAnimal').count()==35
    click('#close')
    click('#gallery')
    for w in [320,390,768,1440]:
        resize(w)
        english()
        assert page.locator('.bookTab').evaluate_all('tabs=>tabs.every(t=>t.scrollWidth<=t.clientWidth+1)')
    assert page.locator('.badge').count()==36
    page.locator('.bookTab').last.click()
    page.locator('.bookFilters select').last.select_option(label='All statuses')
    while page.locator('.moreLines').count():
        click('.moreLines')
    assert page.locator('.lineCard').count()==241
    english()
    click('.secretFilter')
    assert page.locator('.lineCard').count()==14
    page.locator('.lineCard').filter(has_text='Expecting Someone Else').click()
    assert 'Claude' in page.inner_text('.anecdote')
    english()
    click('#close')
    click('#log')
    button('Reset mode')
    english()
    button('Cancel')
    click('#close')
    assert not errors and not network,(errors,network)
    print('PASS',path.name,'1,000-roll batch, cross-language playback and return, 241 guidebook cards, medal, secrets, no network')


def main():
    with sync_playwright() as pw:
        browser=pw.chromium.launch(channel=None if '--chromium' in sys.argv else 'msedge',
                                   headless=True,chromium_sandbox=True)
        try:
            for name in ['index.html','地球掷骰.html']:
                with browser.new_context(offline=True,reduced_motion='reduce',accept_downloads=False) as ctx:
                    check(ctx.new_page(),ROOT/name)
        finally:
            browser.close()


if __name__=='__main__':
    main()
