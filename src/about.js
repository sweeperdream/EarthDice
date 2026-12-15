'use strict';
// The two editions share one set of credits. License text comes from the shipped files.
const EarthAbout = (() => {
  const {owner,year,version,completed}=EarthLicense;
  const completionDate=en=>new Date(completed).toLocaleDateString(en?'en-GB':'zh-CN',{
    day:'numeric',month:'long',year:'numeric',timeZone:'UTC'
  });
  const ccURL='https://creativecommons.org/licenses/by/4.0/';
  const entry=en=>`<button id="aboutLink"><i data-i="world" aria-hidden="true"></i>
    <span>${en?'About Earth Dice':'关于本游戏'}</span><small>v${version}</small><b aria-hidden="true">›</b></button>`;
  const worldNote=en=>'<p class="worldNote">'+(en?
    'Earth Dice reimagines the real Earth for play. Geography data shape the coastlines. Code paints the relief and clouds, and game rules decide which animals you meet. Locations are approximate. Do not use them for navigation or to determine boundaries.':
    '《地球掷骰》是以现实地球为原型的二次创作。海陆轮廓参考公开地理数据，地形明暗和云层由程序绘制，遇见哪种动物由游戏规则决定。落点和地名仅供参考，请勿用于导航或界线认定。')+'</p>';
  function notice(en){
    const t=(zh,eng)=>en?eng:zh;
    const topics=[
      ['地球与地名','Geography and names',
       '海陆轮廓、地形、冰区及地名参考公开资料，经过简化和艺术处理。各图层的资料年代和精度不同，地名、行政区划可能与现状有出入。我们参考多种资料核对地名。名称或范围难以确认时，改用较大的区域名、地表类型或水域类型。海名图层未覆盖的海域显示「海域未详」。地理信息仅供娱乐与兴趣探索，请勿用于导航、认定界线、实地考察或其他需要精确定位的活动。',
       'Coasts, relief, ice and names draw on public data, simplified and stylized for play. Layers vary in age and resolution. Names and administrative divisions may have changed. We check place names against multiple sources. When a name or its extent is uncertain, the game shows a broader region or a type of terrain or water body. Where the marine name layer has no label, the ticket reads “Sea name unknown.” Do not use the game for navigation, boundary decisions, fieldwork or other tasks that depend on precise locations.'],
      ['人类与文明','People and civilization',
       '「遇见人类」表示落点所在的陆地网格达到了游戏设定的聚落密度条件。未命中时，当地仍可能有居民、聚落和人类活动。「适配度」「文明」等说法只用于游戏判定与幽默表达，不评价任何国家、地区、民族、文化及其居民。',
       'Finding a human means a land cell met the game’s settlement threshold. People can live and work in cells below it. References to “fit” and “civilization” are game mechanics and jokes. They make no judgment about countries, regions, ethnic groups, cultures or people.'],
      ['角色与外貌','Characters and appearance',
       '普通人类的肤色、发型、发色、瞳色和配饰由游戏随机组合，与落点和当地人口特征无关。动物角色取材于现实物种，出场地点经过简化，不能据此判断实际物种分布或生态环境。',
       'Skin tone, hair, eye color and accessories are randomized independently of geography and local populations. Animals are inspired by real species. Encounters are fictional and cannot establish a species’ range or local conditions.'],
      ['概率与计算','Probability and calculations',
       '游戏用理想球面计算坐标。「公平地球」随机投掷时，每个等面积网格的抽中概率相同。游戏规则、数据精度和随机性都会影响结果。统计只反映游戏过程。',
       'The game uses an ideal sphere. In a random Fair Earth roll, each equal-area cell has the same chance. Rules, data resolution and chance all affect the outcome. Statistics describe play only.'],
      ['幽默与现实人物','Humor and real people',
       '吐槽、彩蛋与虚构对白均为娱乐创作。有关现实人物、机构或产品的内容可能源于开发经历、文化联想或幽默表达。相关内容不代表被提及对象的真实言论、观点或立场，也不表示其参与、认可或支持本作品。',
       'Quips, secrets and fictional dialogue are written for entertainment. References to real people, organizations or products may come from development stories, cultural associations or jokes. They do not represent actual statements or views, or imply participation, approval or endorsement.'],
      ['独立制作','Independent production',
       '本作品由 sweeperdream 独立策划，在人工智能工具辅助下完成。第三方数据、工具及相关名称的权利归各自权利人所有。来源和许可见下方各节。',
       'Earth Dice was conceived independently by sweeperdream and made with AI assistance. Third-party data, tools and names belong to their respective rights holders. Sources and licenses are listed below.'],
      ['错误与反馈','Corrections and feedback',
       '我们尽力核对过资料，仍可能有错误或疏漏。欢迎提出具体的修正建议。反馈地名、坐标或判定异常时，请尽量附上游戏版本、游玩模式和对应骰点，方便我们重现。',
       'We checked our sources, but errors can slip through. Suggestions are welcome. To help reproduce an issue with a name, a location or a result, please include the game version, mode and dice values.']
    ];
    return '<p>'+t('《地球掷骰》是一款个人制作的地理主题休闲游戏，以现实地球为原型进行二次创作，旨在提供娱乐体验，激发对地理与自然科学的兴趣。',
      'Earth Dice is an independently made casual game that reimagines our planet for fun and for the joy of exploring geography and natural science.')+'</p>'+
      '<p>'+t('游戏本身免费，无广告、付费项目或联网对战。下载并解压后即可离线游玩。用「手动输入」提交骰点也算一轮。两种玩法的计算步骤见「落点原理」。',
        'Earth Dice is free, with no in-game ads, purchases or online matches. Download and extract the ZIP to play offline. Submitting dice values in “Manual entry” counts as a roll. “How it works” walks you through an example for each mode.')+'</p>'+
      topics.map(([zh,eng,p,q],i)=>'<section><b>0'+(i+1)+'　'+t(zh,eng)+'</b><p>'+t(p,q)+'</p></section>').join('')+
      '<aside class="noticeAside"><strong>'+t('系统备注','System note')+'</strong><p>'+t('本游戏始终尊重人类及其文明成果。','This game holds humanity and its achievements in the highest regard.')+'</p><p>'+t('尽管在此前的多次独立调查中，我们并未成功找到他们。','Several independent surveys have, however, failed to locate them.')+'</p></aside>';
  }
  function page(en){
    const t=(zh,eng)=>en?eng:zh;
    const title=t('地球掷骰','Earth Dice');
    const row=(name,role)=>`<div><dt>${name}</dt><dd>${role}</dd></div>`;
    const group=(id,icon,label,content)=>`<details id="${id}" class="aboutGroup">
      <summary><i data-i="${icon}" aria-hidden="true"></i>${label}</summary><div>${content}</div></details>`;
    const legal=(id,name)=>`<details id="${id}"><summary>${name}</summary>
      <pre lang="en" tabindex="0" aria-label="${name}"></pre></details>`;
    const privacy=group('aboutPrivacy','save',t('隐私与本地存储','Privacy & local storage'),`
      <p>${t('游戏无需注册账号。游戏本身不收集个人信息，也不接入广告或用户行为分析服务。落点来自骰点，游戏不读取你的实际位置。',
        'The game needs no account. It does not collect personal information about players, run ads or use analytics. Dice determine your landing. The game never asks for your location.')}</p>
      <p>${t('记录、图鉴、语言和音效设置保存在当前浏览器中，不会由游戏上传，也不会自动同步到其他版本。共用同一浏览器配置的人可能看到进度。更换设备或浏览器、移动文件、清除浏览器数据或限制存储，都可能影响进度的保留。',
        'Your browser stores your rolls, guidebook, language and sound settings. The game does not upload them or sync them with other editions. Anyone sharing your browser profile may see your progress. Switching devices or browsers, moving files, clearing browser data or blocking storage can make progress unavailable.')}</p>
      <p>${t('每种模式保留最近 30,000 条记录。达到上限后，「记录」旁会显示「已满」。此后每掷一次就会替换该模式最早的一条记录，累计统计和图鉴收录不受影响。',
        'History keeps the latest 30,000 rolls per mode. The History button shows “Full” at the limit. Each new roll then replaces the oldest entry in that mode. Your totals and guidebook stay intact.')}</p>
      <p>${t('本地版无需联网。若通过 ChatGPT Sites 或 Lumio Games 在线游玩，托管平台可能根据其隐私政策处理访问日志和运行数据。',
        'The downloaded game works offline. If you play on ChatGPT Sites or Lumio Games, the host may process access logs and operational data under its own privacy policy.')}</p>
      <aside class="noticeAside"><strong>${t('系统备注','System note')}</strong>
        <p>${t('本系统至今仍不知道您在哪里。','The system still has no idea where you are.')}</p>
        <p>${t('考虑到本游戏的主要目的，这多少有些令人遗憾。','Given the main objective of this game, this is somewhat regrettable.')}</p>
      </aside>`);
    const data=group('aboutData','world',t('数据来源','Data sources'),`
      <p>${t('「开发完成日期」指游戏版本完成的日期。各图层有各自的资料年份，游戏不会实时更新地名或人口。','The completion date applies to this version of the game. Each layer has its own reference date. Place names and settlement data do not update in real time.')}</p>
      <p><b>Natural Earth</b><br>${t('海岸线、湖泊、冰区和地名底表来自 1∶1000 万的公有领域地理数据。游戏用同一套网格查询海陆和地名，赤道附近每格约 2.3 公里。',
        'Coasts, lakes, ice and the original names come from public domain data at 1:10,000,000 scale. Surface and label cells share a grid, about 2.3 km across at the equator.')}</p>
      <small>Made with Natural Earth · naturalearthdata.com</small>
      <p><b>${t('地名核对','Place names')}</b><br>${t('核对地名时参考自然资源部《公开地图内容表示规范》（自然资规〔2023〕2号）、民政部地名公告、外交部国家和地区目录及 Unicode CLDR。维基数据与 Natural Earth 可能同源，同源记录只算一份依据。',
        'References include China’s Ministry of Natural Resources guidelines for public maps (2023, No. 2), Ministry of Civil Affairs notices, the Ministry of Foreign Affairs country and region directory, and Unicode CLDR. Wikidata and Natural Earth may share a source. We count it only once.')}</p>
      <small>GeoNames · https://www.geonames.org/ · CC BY 4.0 · ${ccURL}<br>
      ${t('用于地名比对。游戏选取部分名称并调整中英文写法，未随附原数据库。',
        'Used to cross-check names. We selected and adapted labels in both languages. The original database is not included.')}</small>
      <small>${t('资料链接、版本及取舍见随包附带的 DATA.md。','See the bundled DATA.md for links, versions and limitations.')}</small>
      <p><b>GHS-SMOD R2023A</b><br>${t('游戏把 2020 年的聚落数据汇总到 8 × 8 公里网格，重新分类并编码。命中标准由游戏设定。',
        'We aggregated the 2020 settlement data into 8 × 8 km cells, reclassified and encoded them. The game sets its own threshold for a hit.')}</p>
      <small>Schiavina, Melchiorri &amp; Pesaresi (2023) · European Commission, Joint Research Centre (JRC)<br>
      DOI 10.2905/A0DF7A6F-49DE-46EA-9BDE-563437A6E2BA<br>© European Union, 1995–2026 · CC BY 4.0 · ${ccURL}</small>
      <small>Pesaresi et al. (2024) · Advances on the Global Human Settlement Layer by joint assessment of Earth Observation and population survey data · International Journal of Digital Earth 17(1)<br>DOI 10.1080/17538947.2024.2390454</small>
      <p><b>${t('动物形态','Wildlife references')}</b><br>${t('角色设计参考了康奈尔鸟类学实验室、NOAA Fisheries 和澳大利亚南极计划等机构的资料。完整来源见随包附带的 DATA.md。',
        'Character designs draw on references from the Cornell Lab of Ornithology, NOAA Fisheries and the Australian Antarctic Program, among others. See DATA.md in the distribution for details.')}</p>
      <p class="aboutAside">${t('小岛可能小于一格。即使针尖看起来贴着岸，骰点所在的格子也可能是水域。',
        'An island can be smaller than a single cell. A pin that appears to touch the shore may still land in water.')}</p>`);
    const tools=group('aboutTools','edit',t('技术与开源工具','Technology & open-source tools'),`
      <p><b>${t('游戏运行','In the browser')}</b><br>${t('游戏用 HTML、CSS 和 JavaScript 编写。Canvas 和 SVG 负责绘图，Web Audio 负责音效，进度保存在浏览器本地。下载源码后请保留 src 文件夹，用浏览器打开 index.html。下载游戏本体后，完整解压，双击「地球掷骰.html」即可游玩。两者均可离线运行，无需第三方程序库。',
        'Earth Dice uses HTML, CSS and JavaScript, with Canvas and SVG for graphics, Web Audio for sound and localStorage for progress. With the source download, keep the src folder and open index.html. For the full game, extract the ZIP and open the standalone HTML file. Both run offline without third-party runtime libraries.')}</p>
      <p><b>${t('制作与测试','Development and testing')}</b><br>${t('以下工具用于处理地图、打包和测试，不随游戏分发。','These tools process maps, package the game and run tests. They are not distributed with the game.')}</p>
      <ul><li>Python · PSF License v2</li><li>NumPy · BSD-3-Clause</li><li>Pillow · MIT-CMU</li>
      <li>Node.js · MIT ${t('及其第三方组件许可','and its third-party terms')}</li><li>Playwright for Python · Apache-2.0</li></ul>`);
    const terms=group('aboutTerms','book',t('许可与署名','Licenses & attribution'),`
      <p><b>${t('程序代码','Code')} · MIT</b><br>${t('包括游戏逻辑、界面程序和绘图代码。可使用、修改、分发和商用。复制软件或其实质性部分时，请保留版权和许可声明。',
        'Covers gameplay, interface code and rendering logic. Use, modification, distribution and commercial use are allowed. Include the copyright and permission notices in copies or substantial portions of the software.')}</p>
      ${legal('mitText',t('MIT 许可原文（英文）','MIT · Full text'))}
      <p><b>${t('美术与文案','Art & writing')} · CC BY 4.0</b><br>${t('包括云朵、动物和人类的造型与图案，以及中英文界面文案、图鉴、吐槽和故事。可分享、改编和商用。分享时请署名 '+owner+'，保留相关声明，附许可链接并注明改动。请勿暗示作者为你的使用背书。',
        'Covers the cloud mascot, animal and human artwork, interface copy, guidebook, quips and stories in both languages. You can share, adapt and use them commercially. When sharing, credit '+owner+', keep the applicable notices, link the license and indicate changes. Do not imply endorsement.')}</p>
      <div class="creditSample">${t('美术与文案署名示例','Sample credit for art and writing')}<br>
      <span>${title} · © ${year} ${owner} · CC BY 4.0<br>${ccURL}</span></div>
      ${legal('ccText',t('CC BY 4.0 许可原文（英文）','CC BY 4.0 · Full text'))}
      <p><b>Unicode CLDR</b><br>${t('本版使用 CLDR 49 的中英文国家、地区及行政区划名称复核地名资料。',
        'We checked place-name references against English and Chinese territory and subdivision names in CLDR 49.')}</p>
      ${legal('unicodeText',t('Unicode 许可原文（英文）','Unicode License · Full text'))}
      <p class="aboutAside">${t('授权仅限作者有权许可的部分。第三方数据沿用各自的条款和署名。详见随包附带的 NOTICE.md 和 DATA.md。',
        'These licenses cover only the rights the author can grant. Third-party data retain their own terms and credits. See NOTICE.md and DATA.md in the distribution.')}</p>`);
    return `<button id="backFromAbout" class="albumBack">‹ ${t('返回玩法','Back to instructions')}</button>
      <div class="guideBanner aboutHero"><div>
        <small>${t('地理学小游戏 · 作品 01','Geography Games · No. 01')}</small>
        <div class="aboutTitle"><strong>${title}</strong><span>v${version}</span></div>
        <div class="aboutGenre">${t('一款基于骰子的地理模拟游戏。','A Dice-Based Geographical Simulation Game')}</div>
        <p>${t('本版本开发完成日期','Development completed')}<br><time datetime="${completed}">${completionDate(en)}</time>
          <em class="diceNote">${t('此后发生的事情，骰子并不知情。','The dice have not been informed of subsequent events.')}</em></p>
      </div></div>
      <div class="aboutPitch">
        <b>${t('<span>掷出骰子，</span><span>随机降落地球，</span><span>试图找到人类。</span>','Roll the dice. <span>Land somewhere on Earth.</span> <span>Try to find humanity.</span>')}</b>
        <p>${t('一款关于概率、空间分布，<span>以及人类在统计学上</span>令人失望的存在感的<span>地理模拟游戏。</span>','A geographical simulation game about probability, spatial distribution, and the statistically disappointing presence of humans.')}</p>
      </div>
      ${worldNote(en)}
      <button id="originsLink" class="storyEntry"><i data-i="history" aria-hidden="true"></i><span>${t('游戏的来历','The story of Earth Dice')}</span><b aria-hidden="true">›</b></button>
      <div class="aboutCredits">
        <h3>${t('制作人','Producer')}</h3>
        <div class="producerLine">
          <strong class="producer">${owner}</strong>
          <a href="https://github.com/sweeperdream/EarthDice" target="_blank" rel="noopener noreferrer"
             title="${t('在新标签页打开仓库（需要联网）','Open the repository in a new tab (internet required)')}">${t('GitHub 仓库','GitHub repository')}</a>
        </div>
        <h3>${t('AI 辅助制作','AI assistance')}</h3>
        <dl>${row('ChatGPT',t('早期玩法实验、原型构思、吉祥物生成','Early gameplay experiments, prototyping and mascot generation'))}
          ${row('Codex',t('程序开发、数据处理、美术、文案、翻译与测试','Programming, data processing, art, writing, translation and testing'))}</dl>
      </div>
      ${group('aboutNotice','info',t('作品说明与使用须知','About This Work & Its Limitations'),notice(en))}
      ${privacy}${data}${tools}${terms}
      <div class="aboutCopyright">© ${year} ${owner}<span>MIT · CC BY 4.0</span></div>
      <aside id="contributorStats">
        <strong>${t('贡献者统计','Contributor Statistics')}</strong>
        <p>${t('本项目开发期间共发现 1 名人类。','One human was identified during development.')}</p>
        <p>${t('由于该人类未经随机投掷即已在场，本次发现不计入游戏成绩。','No dice were rolled. The result has been disqualified.')}</p>
      </aside>`;
  }
  function fillLicenses(box){
    box.querySelector('#mitText pre').textContent=EarthLicense.mit;
    box.querySelector('#ccText pre').textContent=EarthLicense.cc;
    box.querySelector('#unicodeText pre').textContent=EarthLicense.unicode;
  }
  return {entry,page,worldNote,fillLicenses};
})();
