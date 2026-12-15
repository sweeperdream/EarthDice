"""Run in a disposable, offline context. No access to a real browser profile."""
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
KEY = 'earth-dice:1'


def check(browser, path):
    context = browser.new_context(offline=True, reduced_motion='reduce', service_workers='block')
    network, errors = [], []
    context.on('request', lambda r: network.append(r.url.split(':')[0])
               if not r.url.startswith(('file:', 'data:', 'blob:')) else None)
    context.add_init_script("""
      window.policyIssues = [];
      document.addEventListener('securitypolicyviolation', e => policyIssues.push(e.violatedDirective));
    """)

    def ready(page):
        page.wait_for_selector('body[data-ready]')
        if page.locator('#startGame').is_visible():
            page.click('#startGame')

    def tab():
        page = context.new_page()
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.set_default_timeout(15000)
        page.goto(path.as_uri(), timeout=30000)
        ready(page)
        return page

    def fixed(page, value):
        page.click('#manual')
        page.fill('#raw', value)
        page.press('#raw', 'Enter')
        page.wait_for_selector('#roll:enabled')

    def stored(page):
        return page.evaluate('k => localStorage.getItem(k)', KEY)

    def count(page, expected):
        page.wait_for_function("([k,n]) => JSON.parse(localStorage.getItem(k))?.fair.total === n",
                               arg=[KEY, expected])

    def policy(page):
        assert page.evaluate('policyIssues') == []

    a, b = tab(), tab()
    # A roll in an existing second tab must not undo the player's mute.
    a.click('#sound')
    b.wait_for_selector('#sound[aria-pressed="false"]')
    fixed(a, '151165442343')
    count(a, 1)
    b.click('#gallery')
    b.click('#close')
    count(a, 1)
    fixed(b, '444136412315')
    count(a, 2)
    assert a.evaluate('k=>JSON.parse(localStorage.getItem(k)).sound',KEY) is False
    b.click('#sound')
    a.wait_for_selector('#sound[aria-pressed="true"]')
    a.wait_for_function("document.querySelector('#total').textContent==='2'")
    assert a.evaluate('k => JSON.parse(localStorage.getItem(k)).fair.hit', KEY) == 1
    assert set(a.evaluate('Object.keys(localStorage)')) == {KEY, 'earth-dice:intro-seen'}

    photo = a.evaluate("k => JSON.parse(localStorage.getItem(k)).fair.portrait.look", KEY)
    assert len(photo) == 5
    assert a.inner_html('#report .stamp') == b.inner_html('#report .stamp')

    # A reset dialog showing an older counter must not delete a subsequent roll.
    a.click('#log')
    a.get_by_role('button', name='重置本模式').click()
    fixed(b, '555555633241')
    a.get_by_role('button', name='确认重置').click()
    a.wait_for_selector('#modal', state='hidden')
    count(a, 3)
    assert a.inner_text('#total') == '3'

    if a.evaluate("Boolean(navigator.locks)"):
        # Queue simultaneous writes behind the same lock, then release both.
        a.evaluate("""() => new Promise(ready => {
          navigator.locks.request('earth-dice:1', () => new Promise(resolve => {
            window.releaseTestLock = resolve;
            ready(true);
          }));
        })""")
        for page in (a, b):
            page.click('#roll')
        a.evaluate('releaseTestLock()')
        count(a, 5)
        for page in (a, b):
            page.wait_for_selector('#roll:enabled')
        assert a.evaluate('k => JSON.parse(localStorage.getItem(k)).fair.history.map(t=>t.n)', KEY) == [5,4,3,2,1]
    assert a.evaluate("k => JSON.parse(localStorage.getItem(k)).fair.portrait.look", KEY) == photo
    # Progress earned in the other mode must update an already open menu.
    a.click('#multi')
    assert a.locator('.menuopt:enabled').count()==0
    b.click('[data-mode="polar"]')
    for code in '12514 13541 12254 11211 43321 15361 14242 14262 15512 14234'.split():
        fixed(b,code)
    a.wait_for_selector('.menuopt:enabled')
    assert a.locator('.menuopt:enabled').count()==1
    b.click('#log')
    b.get_by_role('button', name='重置本模式').click()
    b.get_by_role('button', name='确认重置').click()
    a.wait_for_selector('.menuopt:enabled',state='detached')
    assert a.locator('.menuopt:disabled').count()==3
    a.click('#close')
    policy(b)
    b.close()
    policy(a)

    # A bad save can still be inspected without replacing its original bytes.
    for text in ['{"damaged":', '{"mode":"fair","version":7}', '{"mode":"fair","version":6}',
                 '{"mode":"fair","version":2,"fair":{"history":[],"total":12}}']:
        a.evaluate('([k,v])=>localStorage.setItem(k,v)', [KEY,text])
        a.reload()
        ready(a)
        assert stored(a) == text
        a.click('#gallery')
        a.click('#close')
        fixed(a, '151165442343')
        a.click('#log')
        assert '保留原件' in a.inner_text('#body')
        assert stored(a) == text
        policy(a)
        a.click('#close')
    a.close()

    context.add_init_script("""
        Object.defineProperty(window, 'localStorage', {
          get(){throw new DOMException('Storage unavailable', 'SecurityError');}
        });
    """)
    c = tab()
    fixed(c, '444136412315')
    assert c.inner_text('#hit') == '1'
    c.click('#log')
    assert '仅暂存' in c.inner_text('#body')
    policy(c)
    context.close()
    assert not errors, errors
    assert not network, network
    print('PASS', path.name, 'multi-tab progress, reset conflict, invalid/blocked saves, no external requests')


if __name__ == '__main__':
    with sync_playwright() as pw:
        channel = None if '--chromium' in sys.argv else 'msedge'
        engine = pw.chromium.launch(headless=True, channel=channel, chromium_sandbox=True)
        try:
            for game in ['index.html', '地球掷骰.html']:
                check(engine, ROOT / game)
        finally:
            engine.close()
