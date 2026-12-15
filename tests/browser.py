"""Exercise the local game in a fresh, offline browser profile."""
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent


def check(page, path):
    errors, network, policy_issues = [], [], []
    page.expose_function('reportPolicyIssue', lambda directive: policy_issues.append(directive))
    page.add_init_script("document.addEventListener('securitypolicyviolation', e => reportPolicyIssue(e.violatedDirective))")
    # Observe native Web Audio starts without replacing the audio implementation.
    page.add_init_script("""
      window.testTones = [];
      const playNote = OscillatorNode.prototype.start;
      OscillatorNode.prototype.start = function(...args) {
        const value = playNote.apply(this, args);
        window.testTones.push(this.frequency.value);
        return value;
      };
    """)
    page.on('pageerror', lambda exc: errors.append(str(exc)))
    page.on('request', lambda r: network.append(r.url)
            if r.url.startswith(('http:', 'https:')) else None)
    page.set_default_timeout(10000)
    page.goto(path.as_uri(), timeout=25000)
    page.wait_for_selector('body[data-ready]')

    def click(selector):
        page.locator(selector).click()

    def button(label):
        page.get_by_role('button', name=label, exact=True).click()

    def landed():
        page.wait_for_selector('#roll:enabled')

    def check_history():
        body = page.inner_text('#body')
        assert '30,000' in body and 'CSV' not in body and '导出' not in body
        assert page.locator('#body [download]').count() == 0
        return page.locator('.record')

    def check_sound(on, label):
        sound = page.locator('#sound')
        assert sound.get_attribute('aria-pressed') == str(on).lower()
        assert sound.get_attribute('aria-label') == sound.get_attribute('title') == label
        assert sound.locator('i').get_attribute('data-i') == ('volume' if on else 'mute')

    def value(name):
        return int(page.inner_text('#' + name).replace(',', ''))

    def count(expected=None):
        total = value('total')
        assert total == sum(value(k) for k in ('ice', 'water', 'land'))
        assert value('land') >= value('hit')
        if expected is not None:
            assert total == expected, (total, expected)
        return total

    def fits():
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")

    def fixed(dice, medal=False):
        click('#manual')
        page.fill('#raw', dice)
        page.press('#raw', 'Enter')
        landed()
        if medal:
            page.wait_for_selector('#modal[open] .medalHead')
        else:
            assert not page.locator('#modal').is_visible()

    def batch(index):
        click('#multi')
        page.locator('.menuopt').nth(index).click()
        landed()
        assert page.inner_text('#dialogTitle') == '本次连掷结果'
        click('#close')

    # Build a valid previous collection from real manual dice in this isolated
    # context. No unlock fields are injected into the save.
    def collected(n, keep=False):
        page.evaluate("""([count,keep])=>{
        const key='earth-dice:1',book=keep?FieldLedger.read(localStorage.getItem(key)).save:FieldLedger.fresh();
        const codes='12514 13541 12254 11211 43321 15361 14242 14262 15512 14234 45111 44212 12556 12421 11124 14236 14633 11123 11135 11111 11553 45316 15265 11513 12113 11151 14512 11112 11451 41632 12315 12432 14114 11116 15311'.split(' ');
        for(const code of codes.slice(0,count)){
            const v=DiceEarth.play('polar',DiceEarth.parseDice('polar',code));
            if(v.win)throw Error('Expected an animal');
            const {t}=FieldLedger.add(book,'polar',v,true);
            book.polar.history.unshift(t);
        }
        book.mode='fair';
        localStorage.setItem(key,JSON.stringify(book));
    }""", [n, keep])
        page.reload()
        page.wait_for_selector('body[data-ready]')

    def check_menu(n):
        click('#multi')
        options = page.locator('.menuopt')
        assert options.count() == 3
        assert page.locator('#modal progress').evaluate('p=>p.value') == n
        for i, threshold in enumerate([10, 15, 25]):
            item = options.nth(i)
            assert item.is_enabled() == (n >= threshold)
            if n < threshold:
                assert f'还差 {threshold-n} 种' in item.inner_text()
        assert page.locator('.medalLink').is_enabled() == (n == 35)
        assert page.locator('#modal').evaluate('d=>d.scrollWidth<=d.clientWidth')
        click('#close')

    def check_mascot(dice):
        mascot = page.locator('#report img.spacefriend')
        mascot.wait_for(state='visible')
        mascot.evaluate('image => image.decode()')
        assert mascot.evaluate('image => image.naturalWidth > 0 && image.naturalHeight > 0')
        assert page.inner_text('#report .diceCount') == str(dice)
        if path.name != 'index.html':
            assert mascot.evaluate('image => image.src.startsWith("data:image/png;base64,")')
        gap = mascot.evaluate("""image => image.getBoundingClientRect().left -
                                image.previousElementSibling.getBoundingClientRect().right""")
        assert gap > 0, gap

    def assert_guide():
        assert page.locator('dialog.guide[open]').count() == 1
        assert '人口密集区' in page.inner_text('.guideBanner')
        assert '空格' in page.inner_text('.guideSteps')
        for text in ('手动输入','连续投掷','10 种','1,000 次'):
            assert text in page.locator('.guideSteps li').first.inner_text()
        assert page.locator('.guideTools svg').count()==2
        assert '选择游戏模式' in page.locator('.guideSteps li').nth(1).inner_text()
        assert page.locator('#modal').evaluate('d => d.scrollWidth <= d.clientWidth')

    def assert_story(round_number, place):
        card = page.locator('.archiveCard')
        assert card.count() == 1
        assert card.get_attribute('data-round') == str(round_number)
        assert place in card.inner_text()
        assert page.locator('.storyRoll').count() == 0

    count(0)
    fits()
    check_mascot(12)
    # No roll or discovery for reading either the guide or the original tickets.
    for w, h in [(320, 568), (390, 844), (1440, 900)]:
        page.set_viewport_size({'width': w, 'height': h})
        assert_guide()
        assert page.locator('#startGame').evaluate('b=>b.getBoundingClientRect().bottom <= innerHeight')
    click('#aboutLink')
    click('#originsLink')
    assert '205 轮' in page.inner_text('#body')
    assert not page.locator('.archiveCard').first.is_visible()
    click('.originList summary')
    assert page.locator('.archiveCard').count() == 3
    assert page.locator('.oldRoll code').all_text_contents() == [
        '1 3 1 2 5', '151165 442343', '444136 412315']
    click('#backToAbout')
    click('#backFromAbout')
    assert_guide()
    click('#startGame')
    check_sound(True, '关闭音效')
    assert page.evaluate('window.testTones') == []
    assert not page.locator('#modal').is_visible()
    count(0)
    page.reload()
    page.wait_for_selector('body[data-ready]')
    assert not page.locator('#modal').is_visible()
    click('#help')
    assert_guide()
    page.keyboard.press('Escape')
    click('#gallery')
    assert page.locator('.badge:not(.locked)').count() == 0
    assert page.locator('.bookTab').last.locator('small').inner_text() == '0 / 241'
    click('.secretFilter')
    hints = [
        ('重现「极地传送门」作者试玩的第 99 轮。', '1 3 1 2 5'),
        ('重现「公平地球」作者试玩的第 1 轮。', '151165 442343'),
        ('重现「公平地球」作者试玩的第 34 轮。', '444136 412315'),
    ]

    def check_hint(parent, heading, dice):
        assert parent.locator('.storyLead').inner_text() == heading
        assert parent.locator('.storyRoll code').inner_text() == dice
        assert parent.locator('.storyNote').inner_text() == '可在「手动输入」里填入'
        assert parent.evaluate("""p => {
            const lead = p.querySelector('.storyLead').getBoundingClientRect();
            const parts = [...p.querySelectorAll('.storyLead > span')];
            const code = p.querySelector('.storyRoll code');
            const note = p.querySelector('.storyNote');
            return parts.length === 2 && parts.every(part => part.scrollWidth <= part.clientWidth) &&
                   code.getBoundingClientRect().top >= lead.bottom - 1 &&
                   code.getClientRects().length === 1 &&
                   parseFloat(getComputedStyle(note).fontSize) < parseFloat(getComputedStyle(code).fontSize) &&
                   p.scrollWidth <= p.clientWidth;
        }""")

    for w, h in [(320, 568), (390, 844), (1440, 900)]:
        page.set_viewport_size({'width': w, 'height': h})
        assert page.locator('.lineCard.foil.waiting').count() == 14
        assert page.locator('.lineCard .storyRoll').count() == 3
        for i, (heading, dice) in enumerate(hints):
            card = page.locator('.lineCard').nth(i)
            assert f'No. {221+i}' in card.inner_text()
            check_hint(card, heading, dice)
            if w == 1440:
                assert card.evaluate("""p => {
                    const rect = s => p.querySelector(s).getBoundingClientRect();
                    return rect('.storyNote').top < rect('code').bottom;
                }""")
            card.click()
            check_hint(page.locator('#body blockquote'), heading, dice)
            assert '第一轮' in page.inner_text('#body')
            assert page.locator('.archiveCard').count() == 0
            assert page.locator('#modal').evaluate('d => d.scrollWidth <= d.clientWidth')
            click('.albumBack')
    count(0)
    page.locator('.lineCard').filter(has_text='No. 240').click()
    assert '如果长时间没有找到人类，可以考虑重新评估人类在地球上的普遍程度。' in page.inner_text('#body blockquote')
    assert '文明暂时缺席' not in page.inner_text('#body') and '320' not in page.inner_text('#body')
    click('.albumBack')
    page.locator('.lineCard').filter(has_text='No. 239').click()
    assert '负责写代码和跑测试的AI' not in page.inner_text('#body') and 'Claude' not in page.inner_text('#body')
    assert page.locator('.anecdote').count() == 0
    assert '系统备注' not in page.inner_text('#body')
    click('#close')
    page.locator('#roll').focus()
    page.keyboard.press('Space')
    landed()
    count(1)
    assert page.locator('#report img.spacefriend').count() == 0
    tones = page.evaluate('window.testTones')
    assert tones[:5] == [315,441,324,490,338] and len(tones)>5
    click('#sound')
    check_sound(False, '开启音效')
    click('#language')
    check_sound(False, 'Enable sound')
    click('#language')
    page.reload()
    page.wait_for_selector('body[data-ready]')
    check_sound(False, '开启音效')
    count(1)
    click('#manual')
    page.fill('#raw', '7000')
    click('#commit')
    assert '请完整输入' in page.inner_text('#feedback')
    click('#example')
    click('#commit')
    landed()
    count(2)
    assert page.evaluate('window.testTones') == []
    click('#language')
    click('#sound')
    check_sound(True, 'Mute sound')
    assert page.evaluate('window.testTones') == [440,660]
    click('#language')
    check_sound(True, '关闭音效')
    assert '北太平洋' in page.inner_text('#report')
    click('#report .quote[title="查看最初的试玩记录"]')
    assert_story(1, '南印度洋')
    assert '222' in page.inner_text('#dialogTitle')
    assert '作者试玩第 1 轮' in page.inner_text('.archiveCard header')
    assert '第一局' not in page.inner_text('.archiveCard')
    assert '五颗骰子' in page.inner_text('.archiveCard') and '十二颗骰子' in page.inner_text('.archiveCard')
    assert '你的首次收录' in page.inner_text('.discovery')
    assert '北太平洋' in page.inner_text('.discovery')
    click('#close')
    click('[data-mode="polar"]')
    count(0)
    check_mascot(5)
    fixed('1 3 1 2 5')
    count(1)
    assert '四川盆地' in page.inner_text('#report') and value('hit') == 1
    assert page.evaluate('window.testTones.slice(-5)') == [440,554,660,880,1108]
    page.reload()
    page.wait_for_selector('body[data-ready]')
    check_sound(True, '关闭音效')
    assert page.evaluate('window.testTones') == []
    print('PASS:',path.name,'sound on by default, quiet startup, roll, mute, win, reload and bilingual controls')
    count(1)
    assert '四川盆地' in page.inner_text('#report')
    page.emulate_media(reduced_motion='reduce')
    click('#plus')
    click('#minus')
    page.locator('#globe').press('ArrowLeft')
    click('#center')
    click('#gallery')
    assert page.locator('.badge').count() == 36
    assert '241' in page.inner_text('.bookTabs')
    page.locator('.bookFilters select').first.select_option('海鸟')
    assert page.locator('.badge').count() == 7
    page.locator('.badge.locked').first.click()
    assert '未发现' in page.inner_text('#body')
    click('button.albumBack')
    assert page.locator('.badge').count() == 7
    page.locator('.bookTab').last.click()
    assert '四川盆地来电' in page.inner_text('.lineList')
    click('.secretFilter')
    assert page.locator('.lineCard.foil').count() == 14
    page.locator('.lineCard.waiting').first.click()
    assert '彩蛋线索' in page.inner_text('#body')
    click('button.albumBack')
    page.locator('.lineCard.foil:not(.waiting)').first.click()
    assert '触发条件' in page.inner_text('.rule')
    click('#close')
    click('#report .stamp')
    assert '普通人类' in page.inner_text('.specimen')
    click('#close')
    click('#report .quote[title="查看最初的试玩记录"]')
    assert '老地方' in page.inner_text('.specimen')
    assert_story(99, '四川盆地')
    assert '#1' in page.inner_text('.discovery')
    click('#close')
    click('#log')
    button('只看命中')
    assert page.locator('.record').count() == 1
    page.locator('.record').first.click()
    assert_story(99, '南极')
    button('在地球上看')
    landed()
    count(1)
    assert '回看' in page.inner_text('#report')
    click('[data-mode="fair"]')
    count(2)
    fixed('444136412315')
    count(3)
    assert '肯尼亚西部高地' in page.inner_text('#report h2')
    click('#report .quote[title="查看最初的试玩记录"]')
    assert_story(34, '肯尼亚西部高地')
    click('#close')
    collected(25,keep=True)
    batch(1)
    count(103)
    batch(2)
    count(1103)
    click('#gallery')
    page.locator('.bookTab').last.click()
    page.locator('.bookFilters select').last.select_option('全部')
    assert page.locator('.lineCard').count() == 24
    click('.moreLines')
    assert page.locator('.lineCard').count() == 48
    page.locator('.lineCard').nth(40).click()
    click('button.albumBack')
    assert page.locator('.lineCard').count() >= 41
    click('#close')
    click('#log')
    button('显示更多')
    assert page.locator('.record').count() == 40
    records = check_history()
    assert page.evaluate("""() => {
        const result = FieldLedger.read(localStorage.getItem('earth-dice:1'));
        const history = result.save.fair.history;
        return !result.issue && history.length === 1103 && history.every((t,i) => t.n === 1103-i);
    }""")
    latest = page.locator('#report .quote span').all_text_contents()
    records.first.click()
    assert page.locator('#body .quote').all_text_contents() == latest
    button('返回记录')
    assert records.count() == 40
    records.last.click()
    assert '第 1064 轮' in page.inner_text('#dialogTitle')
    button('返回记录')
    assert records.count() == 40
    button('重置本模式')
    button('取消')
    click('#close')
    count(1103)
    before = value('hit')
    batch(0)
    n = count() - 1103
    assert 0 < n <= 1000
    assert value('hit') == before + 1 or (n == 1000 and value('hit') == before)
    page.reload()
    page.wait_for_selector('body[data-ready]')
    count(1103 + n)
    click('#log')
    button('重置本模式')
    button('确认重置')
    page.wait_for_selector('#modal', state='hidden')
    count(0)
    for width, height in [(1100, 850), (320, 568), (390, 844)]:
        page.set_viewport_size({'width': width, 'height': height})
        check_mascot(12)
    click('[data-mode="polar"]')
    count(26)
    assert '耳廓狐' in page.inner_text('#report .stamp')
    fits()
    click('#help')
    page.locator('summary').first.click()
    click('#close')
    click('#roll')
    landed()
    count(27)
    for w, h in [(320, 568), (375, 740), (820, 700), (960, 620), (1280, 720)]:
        page.set_viewport_size({'width': w, 'height': h})
        fits()
    for w in (320, 390):
        page.set_viewport_size({'width': w, 'height': 740})
        click('#gallery')
        assert page.locator('.badge').count() == 36
        assert page.locator('#modal').evaluate('d => d.scrollWidth <= d.clientWidth')
        click('.secretFilter')
        assert page.locator('#modal').evaluate('d => d.scrollWidth <= d.clientWidth')
        assert '四川盆地来电' in page.inner_text('.lineList')
        assert '首次试航非常成功' not in page.inner_text('.lineList')
        click('#close')
    # Only the isolated browser context is populated with a synthetic v1 save.
    page.evaluate("""() => {
        const empty = {total:0,hit:0,first:0,water:0,land:0,ice:0,manual:0,history:[],found:{}};
        const polar = {...empty,total:1,hit:1,first:1,land:1,manual:1,found:{human:1},
                       history:[{n:1,manual:true,d:'13125'}]};
        localStorage.removeItem('earth-dice:intro-seen');
        localStorage.setItem('earth-dice:1',JSON.stringify({mode:'polar',fair:empty,polar}));
    }""")
    for _ in range(2):
        page.reload()
        page.wait_for_selector('body[data-ready]')
        count(1)
        assert '四川盆地' in page.inner_text('#report')
        assert '四川盆地来电' not in page.inner_text('#report')
        assert not page.locator('#modal').is_visible()
        click('#gallery')
        assert page.locator('.badge:not(.locked)').count() == 1
        assert '2 / 241' == page.locator('.bookTab').last.locator('small').inner_text()
        click('.secretFilter')
        assert page.locator('.foil:not(.waiting)').count() == 1
        click('.foil:not(.waiting)')
        assert_story(99, '四川盆地')
        click('#close')
    # Use a fresh fixture for region display and a reloaded v2 record.
    page.evaluate("""() => {
        localStorage.removeItem('earth-dice:1');
        localStorage.setItem('earth-dice:intro-seen','1');
    }""")
    page.reload()
    page.wait_for_selector('body[data-ready]')
    page.set_viewport_size({'width': 320, 'height': 568})
    for code, name in [('465341611453','萨雷卡梅什湖'), ('661111112663','罗斯冰架'),
                       ('555555633241','贝加尔湖'), ('562654521342','珠江三角洲')]:
        fixed(code)
        assert page.inner_text('#report h2') == name
        assert page.locator('.reportmeta span').evaluate('s => s.scrollWidth <= s.clientWidth')
        assert page.locator('#report').evaluate("""r=>{
            const stamp=r.querySelector('.stamp').getBoundingClientRect();
            return ['.reportmeta','h2','.subfact','.quote'].every(sel=>{
                const box=r.querySelector(sel).getBoundingClientRect();
                return box.right <= stamp.left+1 || box.top >= stamp.bottom-1;
            });
        }""")
        fits()
    page.reload()
    page.wait_for_selector('body[data-ready]')
    count(4)
    assert '广东省' in page.inner_text('.reportmeta')
    assert '珠江三角洲' in page.inner_text('#report')
    click('#report .stamp')
    assert '珠江三角洲' in page.inner_text('.discovery')
    click('#close')
    click('#log')
    assert '广东省' in page.locator('.record').first.inner_text()
    page.locator('.record').first.click()
    assert '珠江三角洲' in page.inner_text('#body')
    assert '广东省' in page.inner_text('#body')
    button('返回记录')
    records = check_history()
    assert records.count() == 4
    assert records.first.locator('.recordPlace').inner_text() == '中国 · 广东省'
    for i, name in enumerate(['珠江三角洲','贝加尔湖','罗斯冰架','萨雷卡梅什湖']):
        assert name in records.nth(i).inner_text()
    # A controlled batch in a disposable profile checks the first, middle and
    # last hit. All three must still be visible after another 1,000 rolls.
    collected(25)
    page.evaluate("""() => {
        let i=0;
        const looks=[[5,5,6,9,2],[2,7,18,8,1],[3,10,-1,2,3],[4,9,1,9,0]];
        DiceEarth.roll=mode=>DiceEarth.parseDice(mode, [2,500,1000].includes(++i)?'444136412315':'151165442343');
        Portraits.roll=()=>looks.shift();
    }""")
    def picture(selector):
        return page.locator(selector).evaluate("svg=>svg.outerHTML")

    def check_visitor_colours():
        look = page.evaluate("FieldLedger.read(localStorage.getItem('earth-dice:1')).save.fair.history.find(t=>t.q==='gold.visitor').look")
        skin, style, hair, iris, frame = look
        assert skin in (0, 1, 2) and hair in (2, 3, 4) and iris in (0, 1, 2)
        assert (style, frame) == (5, 2)
        return look

    def check_width():
        assert page.locator('#modal').evaluate("d=>d.scrollWidth<=d.clientWidth")
        fits()

    click('#multi')
    page.locator('.menuopt').nth(2).click()
    landed()
    count(1000)
    assert value('hit') == 3
    assert page.locator('.portraits').is_visible()
    assert page.locator('.encounter small').all_text_contents() == ['#2','#500','#1000']
    assert page.locator('.encounter.dyed').count() == 1
    assert page.locator('.encounter.visitor').inner_text() == '#2'
    # The human hits at 2, 500 and 1,000 leave two full gaps. Both
    # stamped records must link to the correct round, also on a small screen.
    cards = page.locator('.absence')
    assert cards.count() == 2
    for i, num in enumerate([322, 820]):
        assert f'本批第 {num} 次' in cards.nth(i).inner_text()
        cards.nth(i).click()
        assert f'第 {num} 轮' in page.inner_text('#dialogTitle')
        assert '连续 320 次未发现人类' in page.inner_text('#body')
        assert_story(1, '南印度洋')
        assert page.locator('#body .golden').count() == 2
        button('返回连掷结果')
        check_width()
    first_colours = check_visitor_colours()
    click('.encounter.visitor')
    assert '问 Claude 怎么没来。' in page.inner_text('#body')
    assert_story(34, '肯尼亚西部高地')
    button('返回连掷结果')
    check_width()
    saved = page.locator('.encounter svg').evaluate_all("nodes=>nodes.map(n=>n.outerHTML)")
    def saved_text():
        return page.evaluate("localStorage.getItem('earth-dice:1')")

    def open_on_globe():
        button('在地球上看')
        page.wait_for_selector('#review:visible')
        assert page.locator('#roll,#manual,#multi').evaluate_all("ns=>ns.every(n=>!n.getClientRects().length)")
        fits()

    # Move only among the three humans (2, 500, 1,000). The spinner,
    # gallery and saved results must not roll dice again.
    intact = saved_text()
    click('.encounter.visitor')
    open_on_globe()
    assert '人类' in page.inner_text('#reviewGroup')
    assert picture('#report .stamp svg') == saved[0]
    assert page.locator('#prevSlide').is_disabled()
    assert page.locator('#slideDelay').input_value()=='3'
    assert not page.is_visible('#modal')
    click('#nextSlide')
    assert '第 500 次' in page.inner_text('#reviewIndex')
    assert picture('#report .stamp svg') == saved[1]
    click('#nextSlide')
    assert '第 1000 次' in page.inner_text('#reviewIndex')
    assert picture('#report .stamp svg') == saved[2]
    assert page.locator('#nextSlide').is_disabled()
    click('#prevSlide')
    click('#backToBatch')
    assert page.locator('.encounter.dyed.reviewSpot').is_visible()
    assert page.locator('.encounters[open]').count()==1
    assert saved_text() == intact
    assert len(set(saved)) == 3
    assert 'rainbowHair' in saved[1]
    assert 'M38 48.5v3M62 48.5v3' in saved[0]
    click('.encounter.dyed')
    assert picture('.replayStamp svg') == saved[1]
    assert '彩虹马尾' in page.inner_text('.lookCaption')
    check_width()
    button('返回连掷结果')
    assert page.locator('.encounter svg').evaluate_all("nodes=>nodes.map(n=>n.outerHTML)") == saved
    click('#close')
    assert picture('#report .stamp svg') == saved[2]
    click('#report .stamp')
    check_width()
    assert picture('.specimen svg') == saved[0]
    assert picture('.otherPortrait svg') == saved[2]
    assert check_visitor_colours() == first_colours
    assert '第 2 轮' in page.inner_text('.firstPortrait')
    click('#close')
    click('#log')
    button('只看命中')
    assert page.locator('.record svg').evaluate_all("nodes=>nodes.map(n=>n.outerHTML)") == saved[::-1]
    click('.record.dyed')
    button('在地球上看')
    landed()
    assert picture('#report .stamp svg') == saved[1]
    count(1000)
    fixed('444136412315')
    assert picture('#report .stamp svg') not in saved
    batch(2)
    count(2001)
    assert value('hit') == 4
    page.reload()
    page.wait_for_selector('body[data-ready]')
    count(2001)
    click('#log')
    button('只看命中')
    records = check_history()
    assert records.count() == 4
    assert records.locator('svg').evaluate_all("nodes=>nodes.slice(1).map(n=>n.outerHTML)") == saved[::-1]
    assert page.get_by_role('button', name='显示更多', exact=True).count() == 0
    records.last.click()
    assert '第 2 轮' in page.inner_text('#dialogTitle')
    assert picture('.replayStamp svg') == saved[0]
    click('#close')
    click('#gallery')
    human = page.locator('.badge').filter(has_text='普通人类')
    assert human.count() == 1
    assert human.locator('svg').evaluate('n=>n.outerHTML') == saved[0]
    human.click()
    assert picture('.specimen svg') == saved[0]
    assert '#2' in page.inner_text('.discovery')
    assert page.evaluate("FieldLedger.read(localStorage.getItem('earth-dice:1')).save.fair.portrait.look") == first_colours
    click('#close')
    click('#gallery')
    click('.secretFilter')
    page.locator('.lineCard').filter(has_text='No. 223').click()
    assert picture('.specimen svg') == saved[0]
    click('#close')
    print('PASS:',path.name,'encounter strip, history, manual reroll, reload, first portrait beyond 1000')
    # Force each ingredient separately, then the complete appearance. The two
    # authors' landing slips can coexist with the independent portrait line.
    visitor = '成功找到人类。对方看了你一眼，问 Claude 怎么没来。'
    page.evaluate("""() => {
        const looks=[[1,5,0,0,2],[1,5,3,0,1],[1,2,3,0,2],[1,5,3,0,2],[5,5,6,9,2]];
        Portraits.roll=()=>looks.shift();
    }""")
    for _ in range(3):
        fixed('562654521342')
        assert 'Claude' not in page.inner_text('#report')
    fixed('562654521342')
    assert page.locator('#report .quote span').all_text_contents() == [visitor]
    click('#report .quote')
    assert '239' in page.inner_text('#dialogTitle')
    assert page.inner_text('#body blockquote') == visitor
    assert '方框眼镜' in page.inner_text('.rule')
    assert '第 2 轮' not in page.inner_text('.rule')
    for width in [320,390,1440]:
        page.set_viewport_size({'width':width,'height':820})
        check_width()
        note = page.inner_text('.anecdote')
        assert page.locator('.anecdote p').first.inner_text() == '测试随机头像那天，负责写代码和跑测试的AI一口气掷了 1,000 次。才到第 2 轮，它就在加利福尼亚州遇见了第一个人类。'
        assert '彩蛋的来历' in note and '达里奥' in note
        assert page.locator('.anecdote figure svg').count() == 1
        remark = page.locator('.anecdote > footer:last-child')
        assert remark.locator('b').inner_text() == '系统备注'
        assert remark.locator('span').text_content() == '经调查，该人类在自己的彩蛋被编写之前，就已经满足了全部触发条件。系统决定追认其为彩蛋。'
        assert picture('.specimen svg') == saved[0]
    click('#close')
    fixed('444136412315')
    last_colours = check_visitor_colours()
    final_stamp = picture('#report .stamp svg')
    page.reload()
    page.wait_for_selector('body[data-ready]')
    assert check_visitor_colours() == last_colours
    assert picture('#report .stamp svg') == final_stamp
    assert page.locator('#report .quote.golden').count() == 2
    assert visitor in page.locator('#report .quote span').all_text_contents()
    check_width()
    click('#log')
    check_history().first.click()
    quotes = page.locator('#body .quote.golden').all_text_contents()
    assert len(quotes) == 2 and visitor in quotes and any('肯尼亚' in q for q in quotes)
    assert_story(34, '肯尼亚西部高地')
    click('#close')
    print('PASS:',path.name,'visitor, near misses, paired eggs and saved quips in history')
    # Carry random misses across mode switches and reloads. A manual human
    # must neither advance nor interrupt the run. Replays never award a stamp.
    collected(15)
    page.set_viewport_size({'width': 390, 'height': 844})
    def streak():
        return page.evaluate("""() => FieldLedger.streak(JSON.parse(localStorage.getItem('earth-dice:1')))""")

    page.evaluate("""() => {DiceEarth.roll=m=>DiceEarth.parseDice(m,m==='fair'?'332462651644':'22663');}""")
    batch(1)
    click('[data-mode="polar"]')
    batch(1)
    batch(1)
    assert streak() == 300
    fixed('13125')
    fixed('22663')
    assert streak() == 300
    click('[data-mode="fair"]')
    count(100)
    page.reload()
    page.wait_for_selector('body[data-ready]')
    assert streak() == 300
    # Six visits to the same narwhal must include the new line exactly once.
    page.evaluate("""() => {
        let i=0;
        DiceEarth.roll=m=>DiceEarth.parseDice(m,++i>=15&&i<=20?'344351655533':i===21?'444136412315':'332462651644');
    }""")
    click('#multi')
    page.locator('.menuopt').nth(1).click()
    landed()
    assert streak() == 79
    assert page.locator('.absence').count() == 1
    card = page.locator('.absence')
    for word in ['文明暂时缺席', '本批第 20 次', '独角鲸']:
        assert word in card.inner_text()
    for width in [1440, 390, 320]:
        page.set_viewport_size({'width': width, 'height': 850})
        check_width()
    card.click()
    assert '第 120 轮' in page.inner_text('#dialogTitle')
    assert '独角鲸' in page.inner_text('#body')
    stamp = picture('.replayStamp svg')
    open_on_globe()
    assert '隐藏彩蛋' in page.inner_text('#reviewGroup')
    assert picture('#report .stamp svg') == stamp
    assert streak() == 79
    click('#report [data-line="gold.absence"]')
    assert '文明暂时缺席' in page.inner_text('.specimen')
    assert '连续 320 次随机投掷' in page.inner_text('.rule')
    assert '#120' in page.inner_text('.discovery')
    assert picture('.specimen svg') == stamp
    check_width()
    click('#close')
    page.reload()
    page.wait_for_selector('body[data-ready]')
    click('#gallery')
    page.locator('.badge').filter(has_text='独角鲸').click()
    phrase = '本次投掷未能找到人类。经征询当地居民意见，本次投掷非常成功。'
    assert '6 / 6' in page.inner_text('#body')
    page.locator('.lineCard').filter(has_text='No. 241').click()
    assert page.inner_text('#body blockquote') == phrase
    click('#close')
    click('#gallery')
    click('.secretFilter')
    page.locator('.lineCard').filter(has_text='No. 240').click()
    assert '累计收录 1 次' in page.inner_text('.specimen')
    assert picture('.specimen svg') == stamp
    click('#close')
    click('#log')
    records = check_history()
    for _ in range(4):
        button('显示更多')
    assert records.count() == 100
    seen = 0
    for n in range(120,114,-1):
        records.nth(200-n).click()
        assert f'第 {n} 轮' in page.inner_text('#dialogTitle')
        assert '独角鲸' in page.inner_text('#body')
        quotes = page.locator('#body .quote').all_text_contents()
        seen += quotes.count(phrase)
        if n == 120:
            assert any('连续 320 次未发现人类' in q for q in quotes)
        button('返回记录')
        assert records.count() == 100
    assert seen == 1
    assert streak() == 79
    click('#close')
    print('PASS:',path.name,'shared 320-miss streak, batch links, co-awards, narwhal, history and mobile layout')
    # Check each individual unlock in two modes and after a reload.
    for n in [9, 14, 24, 34]:
        collected(n)
        check_menu(n)
        fixed('562654521342')
        check_menu(n)
        fixed('344351654422', medal=(n == 34))
        if n == 34:
            assert page.locator('.medalText span').all_text_contents() == [
                '本图鉴已收录 35 种动物。','应人类本人要求，人类单独统计。','生物学界对此保留意见。']
            assert page.locator('.groupPhoto .photoAnimal').count() == 35
            for width in [320,390,1440]:
                page.set_viewport_size({'width':width,'height':820})
                check_width()
            page.get_by_role('button',name='独角鲸',exact=True).click()
            assert '独角鲸' in page.inner_text('.specimen')
            button('‹ 返回纪念章')
            button('回到落点')
        check_menu(n+1)
        fixed('344351654422')
        check_menu(n+1)
        click('[data-mode="polar"]')
        check_menu(n+1)
        page.reload()
        page.wait_for_selector('body[data-ready]')
        check_menu(n+1)
    click('#gallery')
    click('.medalLink.earned')
    assert '全员到齐' in page.inner_text('.medalHead')
    button('返回图鉴')
    assert page.locator('.badge').count() == 36
    click('#close')
    click('[data-mode="fair"]')
    click('#log')
    button('重置本模式')
    button('确认重置')
    page.wait_for_selector('#modal', state='hidden')
    check_menu(34)

    # One batch with new animals, an egg, a single human and repeated rolls.
    # The four result sections, expandable list and return links are checked.
    collected(15)
    page.evaluate("""() => {
        const codes=['11116','15311','11111','11123','11135','12432','41632','11151','13125'];
        let i=0;
        DiceEarth.roll=m=>DiceEarth.parseDice(m,codes[i++]||'11116');
    }""")
    click('[data-mode="polar"]')
    click('#multi')
    page.locator('.menuopt').nth(1).click()
    landed()
    assert page.locator('.animalPick').count() == 8
    assert page.locator('.animalPick:visible').count() == 6
    assert page.locator('.highlight').count() == 3
    assert page.locator('.encounters[open]').count() == 1
    assert page.locator('#body').evaluate("""p=>{
        const y=s=>p.querySelector(s).getBoundingClientRect().top;
        return y('.animalPick')<y('.highlight')&&y('.highlight')<y('.foil')&&y('.foil')<y('.encounters');
    }""")
    for width in [320,390,1440]:
        page.set_viewport_size({'width':width,'height':810})
        check_width()
    click('.expandAnimals')
    assert page.locator('.animalPick:visible').count()==8
    page.locator('.animalPick').last.click()
    assert '第 23 轮' in page.inner_text('#dialogTitle')
    open_on_globe()
    assert '动物' in page.inner_text('#reviewGroup')
    assert '第 8 次' in page.inner_text('#reviewIndex')
    assert page.locator('#nextSlide').is_disabled()
    click('#prevSlide')
    assert '第 7 次' in page.inner_text('#reviewIndex')
    click('#backToBatch')
    assert page.locator('.animalPick:visible').count()==8
    assert page.locator('.animalPick').nth(6).evaluate("b=>b.classList.contains('reviewSpot')")
    card=page.locator('.highlight').first
    line=card.locator('span > span').last.inner_text()
    card.click()
    assert line in page.inner_text('#body')
    open_on_globe()
    assert line in page.inner_text('#report') and '精选吐槽' in page.inner_text('#reviewGroup')
    click('#autoSlide')
    click('#report .stamp')
    click('#close')
    assert page.locator('#autoSlide').get_attribute('aria-pressed')=='false'
    click('#nextSlide')
    page.select_option('#slideDelay','2')
    click('#autoSlide')
    page.wait_for_selector('#reviewProgress[value="3"]')
    assert page.locator('#autoSlide').get_attribute('aria-pressed')=='false'
    click('#autoSlide')
    assert page.locator('#reviewProgress').evaluate('p=>p.value')==1
    click('#backToBatch')
    click('.encounters summary')
    assert not page.locator('.portraits').is_visible()
    click('.encounters summary')
    click('.encounter')
    assert '第 24 轮' in page.inner_text('#dialogTitle')
    button('返回连掷结果')
    assert page.locator('.encounters[open]').count()==1
    click('#close')
    check_menu(23)

    # Early stop on a human first, and automatic recognition of a full old album.
    collected(10)
    page.evaluate("""() => {DiceEarth.roll=m=>DiceEarth.parseDice(m,'444136412315');}""")
    click('#multi')
    page.locator('.menuopt').first.click()
    landed()
    count(1)
    assert page.locator('.animalPick,.highlight').count()==0
    assert page.locator('.encounters[open]').count()==1
    click('#close')
    collected(35)
    check_menu(35)
    click('#multi')
    click('.medalLink')
    button('返回连续投掷')
    click('#close')
    page.evaluate("""() => {DiceEarth.roll=m=>DiceEarth.parseDice(m,'344351654422');}""")
    click('#multi')
    page.locator('.menuopt').nth(2).click()
    landed()
    assert '本次遇见的动物' in page.inner_text('#body')
    assert page.locator('.animalPick').count()==1 and page.locator('.highlight').count()==1
    assert page.locator('.encounters,.medalLink').count()==0
    click('#close')
    collected(34)
    page.evaluate("""() => {DiceEarth.roll=m=>DiceEarth.parseDice(m,'344351654422');}""")
    click('#multi')
    page.locator('.menuopt').nth(1).click()
    landed()
    click('.medalLink')
    button('返回连掷结果')
    assert page.locator('.animalPick').count()==1
    click('#close')
    print('PASS:',path.name,'10/15/25/35 gates, medal, old collections, highlights, links, collapse and reset')
    # The original single-roll archive and a later manual roll cannot
    # replace the active batch, even when a different mode also has one.
    collected(25)
    page.evaluate("""() => {
        let i=0;
        DiceEarth.roll=m=>DiceEarth.parseDice(m, ++i%6===0?'444136412315':i%3===1?'344351654422':'151165442343');
    }""")
    batch(2)
    count(1000)
    click('#multi')
    click('.lastBatch')
    first_batch=page.inner_text('.batchFound')
    faces=page.locator('.encounter svg').evaluate_all("ns=>ns.map(n=>n.outerHTML)")
    assert len(faces)==166
    page.locator('.encounter').nth(105).click()
    open_on_globe()
    assert picture('#report .stamp svg')==faces[105]
    click('#backToBatch')
    assert page.locator('.portraits').evaluate('t=>t.scrollTop>0')
    assert page.locator('.encounter').nth(105).evaluate("b=>b.classList.contains('reviewSpot')")
    click('#close')
    fixed('344351654422')
    click('#roll')
    landed()
    count(1002)
    click('[data-mode="polar"]')
    click('#multi')
    assert page.locator('.lastBatch').count()==0
    click('#close')
    page.evaluate("""() => {DiceEarth.roll=m=>DiceEarth.parseDice(m,'22663');}""")
    batch(1)
    page.reload()
    page.wait_for_selector('body[data-ready]')
    click('#multi')
    assert '极地传送门 · 100 次' in page.inner_text('.lastBatch')
    click('#close')
    click('[data-mode="fair"]')
    count(1002)
    click('#multi')
    assert '公平地球 · 1,000 次' in page.inner_text('.lastBatch')
    click('.lastBatch')
    assert page.inner_text('.batchFound')==first_batch
    assert page.locator('.encounter svg').evaluate_all("ns=>ns.map(n=>n.outerHTML)")==faces
    intact=saved_text()
    button('本批记录')
    assert '第 1 次' in page.locator('.record').first.inner_text()
    button('显示更多')
    page.locator('.record').nth(31).click()
    button('返回本批记录')
    assert page.locator('.record').count()==60
    button('从头播放')
    assert '第 1 次' in page.inner_text('#reviewIndex')
    assert page.locator('#autoSlide').get_attribute('aria-pressed')=='true'
    click('#autoSlide')
    assert page.locator('#autoSlide').get_attribute('aria-pressed')=='false'
    page.select_option('#slideDelay','2')
    click('#autoSlide')
    page.wait_for_selector('#reviewProgress[value="2"]')
    click('#autoSlide')
    page.wait_for_timeout(2150)
    assert '第 2 次' in page.inner_text('#reviewIndex')
    click('#autoSlide')
    click('#plus')
    assert page.locator('#autoSlide').get_attribute('aria-pressed')=='false'
    click('#nextSlide')
    assert '第 3 次' in page.inner_text('#reviewIndex')
    page.keyboard.press('Escape')
    assert page.inner_text('#dialogTitle')=='上次连掷结果'
    assert saved_text()==intact
    click('#close')
    page.evaluate("""() => {DiceEarth.roll=m=>DiceEarth.parseDice(m,'444136412315');}""")
    batch(0)
    click('#multi')
    assert '公平地球 · 1 次' in page.inner_text('.lastBatch')
    click('.lastBatch')
    click('.encounter')
    open_on_globe()
    assert all(page.locator('#'+item).is_disabled() for item in ['prevSlide','nextSlide','autoSlide'])
    click('#backToBatch')
    click('#close')
    click('#log')
    button('重置本模式')
    button('确认重置')
    page.wait_for_selector('#modal',state='hidden')
    click('#multi')
    assert page.locator('.lastBatch').count()==0
    click('#close')
    click('[data-mode="polar"]')
    click('#multi')
    assert '极地传送门 · 100 次' in page.inner_text('.lastBatch')
    click('#close')
    print('PASS:',path.name,'play/pause/speed, review tracks, 1,000 snapshots, return, manual rolls, reload and reset')
    assert not errors, errors
    assert not network, network
    assert not policy_issues, policy_issues
    print('PASS:', path.name, 'guide, three stories, regional labels, offline play, save, replay, reset, layouts')


def main():
    paths = [ROOT / 'index.html']
    single = ROOT / '地球掷骰.html'
    if single.is_file():
        paths.append(single)
    channel = None if '--chromium' in sys.argv else 'msedge'
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(
            channel=channel, headless=True, chromium_sandbox=True)
        try:
            for path in paths:
                context = browser.new_context(offline=True, accept_downloads=False,
                                              viewport={'width': 1440, 'height': 900})
                try:
                    check(context.new_page(), path)
                finally:
                    context.close()
        finally:
            browser.close()


if __name__ == '__main__':
    main()
