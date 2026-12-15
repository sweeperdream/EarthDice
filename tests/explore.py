"""Offline checks for the landing notebook, return paths and unlisted report."""
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]


def verify(page, entry):
    page.set_default_timeout(5500)
    errors, outgoing = [], []
    page.on('pageerror', lambda err: errors.append(str(err)))
    page.on('request', lambda req: outgoing.append(req.url) if req.url.startswith(('https:', 'http:')) else None)
    click, loc, wait = page.click, page.locator, page.wait_for_selector
    def save():
        return page.evaluate("localStorage.getItem('earth-dice:1')")
    def manual(code):
        click('#manual')
        page.fill('#raw', code)
        assert loc('#feedback.ready').is_visible()
        assert '°' not in page.inner_text('#feedback')
        page.press('#raw', 'Enter')
        wait('#roll:enabled')
    def resize(w):
        page.set_viewport_size({'width': w, 'height': 568 if w == 320 else 820})
        page.wait_for_timeout(90)
        assert page.evaluate("""() => [document.documentElement, ...document.querySelectorAll(
             'dialog[open],dialog[open] .notebook,dialog[open] .worked,dialog[open] .workings,.freefall,#freefall'
          )].every(n=>n.scrollWidth<=n.clientWidth+1)"""), w
        assert page.evaluate("""() => ['gallery','log','help','methods','about'].every(id=>{
          const button=document.getElementById(id);if(!button)return false;
          const b=button.getBoundingClientRect();return b.left>=-1&&b.right<=innerWidth+1&&b.width>0;
        })"""), w

    page.goto((ROOT / entry).as_uri())
    wait('body[data-ready]')
    click('#studyLink')
    assert loc('[data-part="1"]').get_attribute('aria-pressed') == 'true'
    click('#fromStudy')
    click('#startGame')
    # The tear-line shortcut follows the active game, independently of reading another chapter.
    for mode, chapter, count in [('fair','1','2,176,782,336'), ('polar','0','2,592'), ('fair','1','2,176,782,336')]:
        click(f'[data-mode="{mode}"]')
        before = save()
        assert count in page.inner_text('#freefall')
        click('#freefall')
        assert loc(f'[data-part="{chapter}"]').get_attribute('aria-pressed') == 'true'
        assert count in page.inner_text('.freefall')
        click('#methodLanguage')
        assert count in page.inner_text('.freefall') and 'ways to fall' in page.text_content('#freefall')
        click('#methodLanguage')
        click('#close')
        assert before == save()
    initial = save()
    click('#methods')
    assert loc('.chapters [data-part]').count() == 4
    assert loc('.notebook input, .notebook [contenteditable], #tryExample').count() == 0
    for en in (False, True):
        if en:
            click('#methodLanguage')
            assert loc('[data-part="1"]').get_attribute('aria-pressed') == 'true'
        click('[data-part="0"]')
        result = page.inner_text('.worked')
        assert ('Sichuan Basin' if en else '四川盆地') in result and '1 3 1 2 5' in result
        assert '31.25°N' in result and '105.00°E' in result
        assert loc('.polarSteps dt').count() == 5
        panel = page.inner_text('.freefall')
        for value in ('7,776','2,592','149,299,200','0.00174%','2 h 9 min 36 s' if en else '2 小时 9 分 36 秒'):
            assert value in panel, value
        assert not loc('.chapterBody button, .notebook input').count()
        for width in (320, 390, 768, 900, 901, 1280, 1440):
            resize(width)
        click('.nextChapter')
        result = page.inner_text('.worked')
        assert ('North Pacific Ocean' if en else '北太平洋') in result
        assert '151165 442343' in result and '10.36°N' in result and '139.73°W' in result
        assert '040054₆' in result and '5218' in result and '331232₆' in result and '27524' in result
        panel = page.inner_text('.freefall')
        for value in ('46,656','2,176,782,336','149,299,200','143,700,480','96.25%','69 years' if en else '69 年'):
            assert value in panel, value
        assert 'arcsin' in result and not loc('.chapterBody button, .notebook input').count()
        for width in (320, 390, 768, 900, 901, 1280, 1440):
            resize(width)
    click('#methodLanguage')
    click('[data-part="2"]')
    assert loc('.flow').count() == 1
    click('[data-part="3"]')
    for link, target in [('methodSources', 'aboutData'), ('methodNotice', 'aboutNotice')]:
        click('#'+link)
        wait('#'+target+'[open]')
        click('#backFromAbout')
        wait('#'+link)
    assert not loc('.nextChapter').count()
    click('.prevChapter')
    assert loc('.flow').is_visible()
    click('#close')
    assert save() == initial
    click('#about')
    click('#aboutNotice>summary')
    assert '文明成果' in page.inner_text('#aboutNotice')
    click('#originsLink')
    click('#backToAbout')
    click('#close')
    click('#manual')
    page.fill('#raw', '123ABC')
    assert not loc('#feedback.ready').count()
    click('#example')
    assert loc('#feedback.ready').is_visible() and '°' not in page.inner_text('#feedback')
    click('#close')
    assert save() == initial
    manual('446556613354')
    assert '黑海' in page.inner_text('#report') and not loc('#report .investigate').count()
    manual('424655564424')
    shot = save()
    click('#report .investigate')
    assert '地理学的边界' in page.inner_text('.inquiry')
    click('#inquiryLanguage')
    assert 'The Limits of Geography' in page.inner_text('.inquiry')
    click('#inquiryLanguage')
    click('#close')
    assert not loc('#report .calcKey').count()
    assert '40.09°N' in page.inner_text('#report .coords')
    assert save() == shot
    page.reload()
    wait('body[data-ready]')
    click('#log')
    loc('.record').first.click()
    title = page.inner_text('#dialogTitle')
    click('#body .investigate')
    page.keyboard.press('Escape')
    assert page.inner_text('#dialogTitle') == title
    assert not loc('#body .calcKey').count()
    assert '40.09°N' in page.inner_text('#body')
    click('#body .investigate')
    click('#fromInquiry')
    assert page.inner_text('#dialogTitle') == title
    click('#close')
    assert save() == shot

    # The paper note uses the unrounded position and never opens a web page.
    manual('354111665542')
    assert not loc('#report .paperNote').count()
    click('[data-mode="polar"]')
    manual('16362')
    paper_save = save()
    for en in (False, True):
        resize(320)
        click('#report .paperNote summary')
        paper = page.inner_text('#report .paperNote')
        assert '10.1029/2010JF001686' in paper and '81°15′N' in paper
        assert ('reference position' if en else '位置参考') in paper
        assert loc('#report .paperNote a').count() == 0
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth + 1')
        resize(1280)
        click('#log')
        loc('.record').first.click()
        click('#body .paperNote summary')
        assert '10.1029/2010JF001686' in page.inner_text('#body .paperNote')
        click('#close')
        click('#language')
    assert save() == paper_save

    # A new ledger and deterministic rolls in this disposable browser context only.
    page.evaluate("""() => {
      const b=FieldLedger.fresh();
      for(const code of '12514 13541 12254 11211 43321 15361 14242 14262 15512 14234 45111 44212 12556 12421 11124'.split(' ')){
        const v=DiceEarth.play('polar',DiceEarth.parseDice('polar',code));
        const {t}=FieldLedger.add(b,'polar',v,true);b.polar.history.unshift(t);
      }
      b.mode='fair';localStorage.setItem('earth-dice:1',JSON.stringify(b));
    }""")
    page.reload()
    wait('body[data-ready]')
    page.evaluate("""() => {
      let i=0;DiceEarth.roll=m=>DiceEarth.parseDice(m,++i===1||i===43?'424655564424':'344351654422');
    }""")
    click('#multi')
    loc('.menuopt').nth(1).click()
    wait('.batchFound')
    batch = save()
    assert '× 2' in page.inner_text('.batch .investigate')
    click('.batch .investigate')
    loc('.fileSteps button').last.click()
    assert '第 43 轮' in page.inner_text('.fileIndex')
    click('#inquiryLanguage')
    assert 'Roll 43' in page.inner_text('.fileIndex')
    click('#fromInquiry')
    page.get_by_role('button', name='All rolls', exact=True).click()
    loc('.record').first.click()
    click('#body .investigate')
    click('#inquiryLanguage')
    click('#fromInquiry')
    click('#body .actions button.primary')
    wait('#review:visible')
    assert '第 1 次' in page.inner_text('#reviewIndex')
    click('#autoSlide')
    click('#report .investigate')
    wait('.inquiry')
    click('#close')
    assert loc('#autoSlide').get_attribute('aria-pressed') == 'false'
    assert '第 1 次' in page.inner_text('#reviewIndex')
    click('#backToBatch')
    wait('.batchFound')
    click('#close')
    click('#multi')
    click('.lastBatch')
    assert '× 2' in page.inner_text('.batch .investigate')
    assert save() == batch and not errors and not outgoing, (errors, outgoing)
    print('PASS', entry, 'fixed examples, manual entry without preview, 7 widths × 2 languages, ticket, history, 2 reports, batch review, storage, offline.')


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel='msedge', headless=True, chromium_sandbox=True)
        try:
            for name in ['index.html', '地球掷骰.html']:
                with browser.new_context(offline=True, reduced_motion='reduce', locale='zh-CN') as ctx:
                    verify(ctx.new_page(), name)
        finally:
            browser.close()
