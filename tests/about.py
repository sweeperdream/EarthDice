"""Check both offline editions for version date, privacy, credits and full license texts."""
from pathlib import Path
import re
import sys
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent


def check(page, path):
    errors, network = [], []
    page.on('pageerror', lambda exc: errors.append(str(exc)))
    page.on('console', lambda msg: errors.append(msg.text) if msg.type == 'error' else None)
    page.on('request', lambda req: network.append(req.url) if req.url.startswith(('http:', 'https:')) else None)
    page.set_default_timeout(7000)
    page.goto(path.as_uri())
    page.wait_for_selector('body[data-ready]')
    click = page.click
    modal = page.locator('#modal')
    save = lambda: page.evaluate("localStorage.getItem('earth-dice:1')")

    def verify(english):
        assert page.locator('dialog.about[open]').count() == 1
        assert page.locator('.modalhead .language').count() == 1
        assert page.locator('.aboutHero img').evaluate('el=>el.complete && el.naturalWidth>0')
        assert page.inner_text('.aboutHero span') == 'v' + page.evaluate('EarthLicense.version')
        stamp = page.locator('.aboutHero time')
        assert stamp.is_visible()
        assert stamp.get_attribute('datetime') == '2026-12-14'
        assert stamp.inner_text() == ('14 December 2026' if english else '2026年12月14日')
        assert ('Development completed' if english else '本版本开发完成日期') in page.inner_text('.aboutHero')
        note = page.locator('.aboutHero time + .diceNote')
        assert note.is_visible() and note.inner_text() == ('The dice have not been informed of subsequent events.' if english else '此后发生的事情，骰子并不知情。')
        assert page.inner_text('.aboutGenre') == ('A Dice-Based Geographical Simulation Game' if english else '一款基于骰子的地理模拟游戏。')
        assert page.text_content('.aboutPitch b') == ('Roll the dice. Land somewhere on Earth. Try to find humanity.' if english else '掷出骰子，随机降落地球，试图找到人类。')
        assert page.text_content('.aboutPitch p') == ('A geographical simulation game about probability, spatial distribution, and the statistically disappointing presence of humans.' if english else '一款关于概率、空间分布，以及人类在统计学上令人失望的存在感的地理模拟游戏。')
        privacy = page.text_content('#aboutPrivacy')
        checks = (['Privacy & local storage', 'no account', 'your location', 'does not upload',
                   '30,000', 'ChatGPT Sites', 'access logs', 'no idea where you are']
                  if english else ['隐私与本地存储', '无需注册账号', '实际位置', '不会由游戏上传',
                                   '30,000', 'ChatGPT Sites', '访问日志', '至今仍不知道您在哪里'])
        assert 'CSV' not in privacy
        for label in checks:
            assert label in privacy, label
        assert page.locator('.aboutCredits h3').all_text_contents() == (
            ['Producer','AI assistance'] if english else ['制作人','AI 辅助制作'])
        assert page.inner_text('.aboutCredits .producer') == 'sweeperdream'
        assert page.locator('.aboutCredits dt').all_text_contents() == ['ChatGPT','Codex']
        assert page.locator('.aboutCredits dd').all_text_contents() == (
            ['Early gameplay experiments, prototyping and mascot generation',
             'Programming, data processing, art, writing, translation and testing']
            if english else ['早期玩法实验、原型构思、吉祥物生成','程序开发、数据处理、美术、文案、翻译与测试'])
        assert '© 2026 sweeperdream' in page.inner_text('.aboutCopyright')
        assert page.locator('.aboutCopyright + #contributorStats').count() == 1
        assert page.inner_text('#contributorStats strong') == ('Contributor Statistics' if english else '贡献者统计')
        assert page.locator('#contributorStats p').all_inner_texts() == (
            ['One human was identified during development.', 'No dice were rolled. The result has been disqualified.']
            if english else ['本项目开发期间共发现 1 名人类。','由于该人类未经随机投掷即已在场，本次发现不计入游戏成绩。'])
        assert page.locator('#body a, #body [href]').count() == 1
        repo = page.locator('.aboutCredits a')
        assert repo.is_visible()
        assert repo.text_content() == ('GitHub repository' if english else 'GitHub 仓库')
        assert repo.get_attribute('href') == 'https://github.com/sweeperdream/EarthDice'
        assert repo.get_attribute('target') == '_blank'
        assert set(repo.get_attribute('rel').split()) == {'noopener', 'noreferrer'}
        note = page.inner_text('#body .worldNote')
        assert ('reimagines the real Earth' if english else '以现实地球为原型的二次创作') in note
        assert ('navigation' if english else '导航') in note
        source = page.text_content('#aboutData')
        for ref in ('Natural Earth','GHS-SMOD R2023A','DATA.md','2.3','2023','2020'):
            assert ref in source
        assert ('Ministry of Natural Resources' if english else '公开地图内容表示规范') in source
        assert ('Each layer' if english else '各图层') in source
        assert 'index.html' in page.text_content('#aboutTools')
        assert ('Manual entry' if english else '手动输入') in page.text_content('#aboutNotice')
        content = page.text_content('#body')
        if english:
            assert not re.search(r'[\u3400-\u9fff]', content)
            assert 'Geography Games · No. 01' in content
        else:
            assert '地理学小游戏 · 作品 01' in content
        for label in ['Natural Earth','GHS-SMOD R2023A','© European Union','NOAA Fisheries',
                      'Playwright for Python','Pillow','NumPy','MIT','CC BY 4.0','DATA.md','NOTICE.md']:
            assert label in content, label
        assert content.lower().count('github') == 1
        for css, name in [('#mitText','LICENSE'),('#ccText','LICENSE-CC-BY-4.0.txt')]:
            assert page.text_content(css+' pre') == (ROOT/name).read_text('utf8')
        cldr = page.text_content('#unicodeText pre')
        assert 'CLDR 49' in page.text_content('#aboutTerms')
        assert ('Unicode License · Full text' if english else 'Unicode 许可原文（英文）') == page.text_content('#unicodeText summary')
        assert cldr.startswith('UNICODE LICENSE V3\n') and cldr.endswith('SPDX-License-Identifier: Unicode-3.0\n')
        assert cldr in (ROOT/'NOTICE.md').read_text('utf8')
        for width,height in [(320,568),(390,844),(768,1024),(1360,850)]:
            page.set_viewport_size({'width':width,'height':height})
            assert modal.evaluate('el=>el.scrollWidth<=el.clientWidth'),width
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
            assert stamp.evaluate("""el=>{
              const hero=el.closest('.aboutHero').getBoundingClientRect()
              const rect=el.getBoundingClientRect()
              const note=el.nextElementSibling.getBoundingClientRect()
              return rect.left>=hero.left && rect.right<=hero.right &&
                     note.top>=rect.bottom && note.top-rect.bottom<12 &&
                     note.left>=hero.left && note.right<=hero.right && note.bottom<=hero.bottom
            }"""),width
            # The dashed orbit is clipped decoration. Check visible text against the cloud.
            assert page.locator('.aboutHero').evaluate("""hero=>{
              const cloud=hero.querySelector('img').getBoundingClientRect()
              return [...hero.querySelectorAll('small,strong,span,.aboutGenre,time,.diceNote')].every(el=>{
                const range=document.createRange()
                range.selectNodeContents(el)
                return [...range.getClientRects()].every(r=>r.right<=cloud.left || r.top>=cloud.bottom || r.bottom<=cloud.top)
              })
            }"""),width
            assert page.locator('#body pre, .aboutGroup, .modalhead, .aboutHero > div, .aboutPitch, .producerLine').evaluate_all(
                'els=>els.every(el=>el.scrollWidth<=el.clientWidth)'),width
        assert not errors,errors

    assert save() is None
    click('#body .moreRules summary')
    click('#aboutLink')
    assert page.locator('.aboutGroup[open]').count() == 0
    verify(False)
    sections = ['#aboutNotice', '#aboutPrivacy', '#aboutData', '#aboutTools', '#aboutTerms', '#mitText', '#ccText', '#unicodeText']
    for selector in sections:
        click(selector+' > summary')
    assert page.locator('#body details[open]').count() == len(sections)
    assert page.is_visible('#aboutPrivacy .noticeAside')
    verify(False)
    assert page.is_visible('#unicodeText pre')
    page.locator('#ccText pre').evaluate('el=>el.scrollTop=260')
    click('#aboutLanguage')
    assert page.locator('#body details[open]').count() == len(sections)
    assert page.is_visible('#aboutPrivacy .noticeAside')
    assert page.is_visible('#unicodeText pre')
    assert page.locator('#ccText pre').evaluate('el=>el.scrollTop') == 260
    verify(True)
    click('#backFromAbout')
    assert page.locator('dialog.guide .moreRules[open]').count() == 1
    assert page.locator('#aboutLink:focus').count() == 1
    assert 'About Earth Dice' in page.inner_text('#aboutLink')
    assert save() is None and page.inner_text('#total')=='0'
    click('#startGame')
    click('#manual')
    page.fill('#raw','444136 412315')
    page.press('#raw','Enter')
    page.wait_for_selector('#roll:enabled')
    before = save()
    assert before and page.inner_text('#total')=='1'
    click('#help')
    click('#aboutLink')
    verify(True)
    click('#aboutLanguage')
    verify(False)
    click('#close')
    assert save()==before and page.inner_text('#total')=='1'
    click('#help')
    assert page.locator('.modalhead .language').count()==1
    click('#aboutLink')
    page.keyboard.press('Escape')
    assert not modal.is_visible() and save()==before
    page.reload()
    page.wait_for_selector('body[data-ready]')
    assert not modal.is_visible() and page.locator('html').get_attribute('lang')=='zh-CN'
    assert save()==before and not errors and not network,(errors,network)
    print('PASS',path.name,'bilingual date, privacy, credits, contributor note, licenses, 4 sizes, navigation, offline, save intact')


def check_repository(browser, path):
    # Exercise the online code path without sending traffic to the real repository.
    repo = 'https://github.com/sweeperdream/EarthDice'
    with browser.new_context(service_workers='block', reduced_motion='reduce') as ctx:
        attempts = []

        def intercept(route):
            req = route.request
            attempts.append((req.url, req.method, req.resource_type, req.headers.get('referer')))
            route.fulfill(status=200, content_type='text/html', body='<title>Test</title>')

        ctx.route(re.compile(r'^https?://'), intercept)
        page = ctx.new_page()
        page.set_default_timeout(8000)
        page.goto(path.as_uri())
        page.wait_for_selector('body[data-ready]')
        assert page.evaluate('navigator.onLine')
        page.click('#body .moreRules summary')
        page.click('#aboutLink')
        link = page.locator('.aboutCredits a')
        for keyboard in (False, True):
            if keyboard:
                page.click('#aboutLanguage')
            state = page.evaluate('JSON.stringify(localStorage)')
            link.hover()
            link.focus()
            assert not attempts and len(ctx.pages) == 1, attempts
            with ctx.expect_page(timeout=8000) as popup:
                if keyboard:
                    link.press('Enter')
                else:
                    link.click()
            tab = popup.value
            tab.wait_for_load_state('domcontentloaded')
            assert tab.url == repo and tab.evaluate('window.opener === null')
            tab.close()
            assert attempts == [(repo, 'GET', 'document', None)], attempts
            attempts.clear()
            assert link.is_visible() and page.url == path.as_uri()
            assert page.evaluate('JSON.stringify(localStorage)') == state
        page.click('#backFromAbout')
        page.click('#startGame')
        page.click('#roll')
        page.wait_for_selector('#roll:enabled')
        assert not attempts and len(ctx.pages) == 1, attempts
        print('PASS', path.name, 'online, no automatic HTTP(S), only explicit click/Enter, mocked GitHub')


def main():
    with sync_playwright() as pw:
        browser=pw.chromium.launch(channel=None if '--chromium' in sys.argv else 'msedge',
                                   headless=True,chromium_sandbox=True)
        try:
            for name in ['index.html','地球掷骰.html']:
                with browser.new_context(offline=True,reduced_motion='reduce') as ctx:
                    check(ctx.new_page(),ROOT/name)
                check_repository(browser, ROOT/name)
        finally:
            browser.close()


if __name__=='__main__':
    main()
