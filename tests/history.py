"""Exercise actual single and batch rolls across both 30,000-ticket boundaries."""
from pathlib import Path
import sys

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
KEY = 'earth-dice:1'


def check(browser, path):
    with browser.new_context(offline=True, reduced_motion='reduce', service_workers='block') as ctx:
        errors = []
        page = ctx.new_page()
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.on('download', lambda _: errors.append('unexpected download'))
        page.on('dialog', lambda d: (errors.append(d.message), d.dismiss()))
        page.goto(path.as_uri())
        page.wait_for_selector('body[data-ready]')
        if page.locator('#startGame').is_visible():
            page.click('#startGame')

        # Build the fixture once, without writing to storage for each roll.
        page.evaluate("""key => {
          const L=FieldLedger, D=DiceEarth, book=L.fresh();
          let seed=20261214;
          const pip=()=>1+Math.floor(6*((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296));
          for(const [mode,count] of [['fair',29999],['polar',29450]]){
            const h=book[mode].history;
            for(let i=0;i<count;i++){
              const dice=Array.from({length:D.modes[mode].n},pip);
              h.push(L.add(book,mode,D.play(mode,dice),false).t);
            }
            h.reverse();
          }
          if(L.animalCount(book)<25)throw Error('fixture did not unlock batch rolls');
          localStorage.setItem(key,L.write(book));
        }""", KEY)
        page.reload()
        page.wait_for_selector('body[data-ready]')

        def inspect(selector, used):
            page.click(selector)
            note = page.locator('#body .historyCapacity')
            assert note.is_visible() and f'{used:,} / 30,000' in note.inner_text()
            assert note.evaluate("n=>n.classList.contains('isFull')") == (used == 30000)
            english = page.get_attribute('html', 'lang') == 'en'
            assert ('oldest' if english else '最早') in note.inner_text()
            assert page.locator('#modal').evaluate("m=>m.scrollWidth<=m.clientWidth+1")
            assert not page.locator('#body [download]').count()
            text = page.inner_text('#body')
            assert all(word not in text for word in ('CSV', 'Export', '导出'))

        def badge(full):
            label = 'Full' if page.get_attribute('html', 'lang') == 'en' else '已满'
            assert page.get_attribute('#log', 'data-full') == (label if full else None)
            if full:
                assert page.locator('#log').evaluate(
                    "(b,s)=>getComputedStyle(b,'::after').content.includes(s)", label)
            assert page.evaluate("""() => {
              const items=[...document.querySelectorAll('.mainNav button')];
              return items.every((b,i)=>{
                const r=b.getBoundingClientRect();
                return r.left>=0 && r.right<=innerWidth+1 && r.bottom<=innerHeight+1 &&
                  (!i||items[i-1].getBoundingClientRect().right<=r.left+1);
              });
            }""")

        badge(False)
        inspect('#log', 29999)
        page.click('#close')
        page.click('#roll')
        page.wait_for_selector('#roll:enabled')
        badge(True)
        inspect('#log', 30000)
        assert '#30000' in page.locator('.record').first.inner_text()
        page.click('#close')

        page.click('[data-mode="polar"]')
        badge(False)
        inspect('#multi', 29450)
        page.locator('.menuopt').nth(2).click()
        page.wait_for_selector('.batchFound')
        page.click('#close')
        badge(True)
        page.reload()
        page.wait_for_selector('body[data-ready]')
        assert page.evaluate("""key => {
          const {save,issue}=FieldLedger.read(localStorage.getItem(key));
          const kept=(s,n)=>s.total===n && s.history.length===30000 &&
            s.history.every((t,i)=>t.n===n-i) &&
            Object.values(s.found).reduce((a,b)=>a+b,0)===n;
          return !issue && kept(save.fair,30000) && kept(save.polar,30450) &&
            save.polar.batch.rows.length===1000 && save.polar.portrait.n<=450;
        }""", KEY)
        page.set_viewport_size({'width': 320, 'height': 568})
        for language in ['zh-CN', 'en']:
            if language == 'en':
                page.click('#language')
            page.wait_for_selector(f'html[lang="{language}"]')
            badge(True)
            inspect('#multi', 30000)
            page.click('#close')
            inspect('#log', 30000)
            assert '#30450' in page.locator('.record').first.inner_text()
            page.click('#close')
        assert not errors, errors
        print('PASS', path.name, '30,000 per mode, batch rollover, reload and bilingual notices')


if __name__ == '__main__':
    with sync_playwright() as pw:
        channel = None if '--chromium' in sys.argv else 'msedge'
        browser = pw.chromium.launch(headless=True, channel=channel, chromium_sandbox=True)
        try:
            check(browser, ROOT / 'index.html')
            if '--source-only' not in sys.argv:
                check(browser, ROOT / '地球掷骰.html')
        finally:
            browser.close()
