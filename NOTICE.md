# 地球掷骰 · Earth Dice

地理学小游戏 · 作品 01 / Geography Games · No. 01  
© 2026 sweeperdream

## 授权范围

- **程序代码**采用 [MIT 许可证](LICENSE)。范围包括游戏逻辑、界面和绘图程序、构建脚本及测试代码。复制或分发软件或其实质性部分时须保留版权和许可声明。软件按原样提供，详见许可原文。
- **美术与文案**采用[知识共享署名 4.0 国际许可协议](https://creativecommons.org/licenses/by/4.0/)（CC BY 4.0），仅限作者享有并有权许可的部分。包括云朵吉祥物、动物插画、人类头像和其他图案、中英文界面文案、图鉴描述、吐槽、彩蛋、故事及其创意编排。可分享、改编和商用。对外分享时，请适当署名 sweeperdream，保留随附的相关声明，提供许可协议链接，注明所做修改并保留既有的修改说明。不得暗示作者为使用者背书。详见[许可原文](LICENSE-CC-BY-4.0.txt)。
- **同一文件可包含多类内容。** 例如 `src/drawings.js`、`src/portraits.js` 中的生成和绘制逻辑适用 MIT，具体角色造型、配色组合和 SVG 图案的美术表达适用 CC BY 4.0。`src/fieldbook.js`、`src/english.js`、`src/app.js` 等文件中的程序逻辑与文案也按上述规则区分。打包成单个 HTML 后，授权范围不变。分发完整游戏时请保留两类许可与数据来源说明。
- **第三方资料**沿用自身的使用条件。Natural Earth 地图数据属于公有领域。聚落图层由 Schiavina、Melchiorri 和 Pesaresi（2023）的 GHS-SMOD R2023A（2020 年数据）汇总、重新分类并编码，© European Union, 1995–2026，CC BY 4.0。作者署名不能代替数据署名。详见 [DATA.md](DATA.md)。本项目许可不限制公有领域材料、依法不受保护的内容或法定例外下的使用。
- **地名比对**使用 [GeoNames](https://www.geonames.org/)（[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)）。游戏选取部分名称并调整中英文写法，未随附原数据库。另参考 [Unicode CLDR](https://cldr.unicode.org/)、[维基数据](https://www.wikidata.org/)和[中国外交部国家和地区目录](https://www.mfa.gov.cn/web/gjhdq_676201/)。来源重合时只计一次。
- **制作说明**　制作人 sweeperdream。ChatGPT 协助早期玩法实验、原型构思和吉祥物生成。Codex 协助程序开发、数据处理、美术、文案、翻译与测试。上述授权仅覆盖项目作者有权授予的权利。

## Scope

- **Code** is available under the [MIT License](LICENSE). This covers program logic, rendering routines, interface code, build scripts and tests. Include the copyright and permission notices in copies or substantial portions of the software. See the license for the warranty disclaimer.
- **Art and writing** are available under [Creative Commons Attribution 4.0 International](https://creativecommons.org/licenses/by/4.0/) (CC BY 4.0) to the extent of the rights held and licensable by the author. This includes the cloud mascot, animal and human artwork, graphics, interface copy, character descriptions, quips, secrets, stories and creative arrangement in both languages. Sharing, adaptation and commercial use are permitted. When sharing, credit sweeperdream, keep the applicable notices, identify the license with a link, indicate any changes and retain previous modification notices. Do not imply endorsement. See the [legal text](LICENSE-CC-BY-4.0.txt).
- **Mixed files** retain these distinctions. MIT covers the rendering logic in `src/drawings.js` and `src/portraits.js`. CC BY 4.0 covers the licensable visual expression of character designs and SVG artwork. Likewise, code and prose in `src/fieldbook.js`, `src/english.js` and `src/app.js` have their respective licenses. The same terms apply to the standalone HTML file. Keep both sets of notices and the data credits with the complete game.
- **Third-party materials** retain their own terms. Natural Earth map data are in the public domain. The settlement layer was aggregated, reclassified and encoded from Schiavina, Melchiorri & Pesaresi (2023), GHS-SMOD R2023A, 2020 data, © European Union, 1995–2026, CC BY 4.0. Keep the data attribution in [DATA.md](DATA.md). These notices do not restrict public-domain material, unprotected elements or uses covered by legal exceptions.
- **Place names** were cross-checked using [GeoNames](https://www.geonames.org/) ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)). We selected and adapted labels in both languages. The original database is not included. Other references include [Unicode CLDR](https://cldr.unicode.org/), [Wikidata](https://www.wikidata.org/) and [China’s Ministry of Foreign Affairs directory](https://www.mfa.gov.cn/web/gjhdq_676201/). Shared sources count only once.
- **Production**　Produced by sweeperdream. ChatGPT assisted with early gameplay experiments, prototyping and mascot generation. Codex assisted with programming, data processing, art, writing, translation and testing.

## 美术与文案署名示例 / Example credit for art and writing

> Earth Dice · © 2026 sweeperdream · CC BY 4.0 · https://creativecommons.org/licenses/by/4.0/

如有改动，请按实际情况补充修改说明。使用地图或聚落数据时，请另附相应来源。
If you made changes, describe them. Include the relevant data credits if you use the map or settlement layer.

## Unicode CLDR

本版对照 [Unicode CLDR 49](https://cldr.unicode.org/downloads/cldr-49) 的中英文国家、地区及行政区划名称复核了地名资料。游戏只展示筛选、整理后的名称，未附带 CLDR 原始数据表。以下为 CLDR 数据的版权声明和许可原文。

We checked the place-name references against the English and Chinese territory and subdivision names in [Unicode CLDR 49](https://cldr.unicode.org/downloads/cldr-49). The game displays selected and edited names. It does not bundle the original CLDR tables. The copyright and license notice for the CLDR data follows.

```text
UNICODE LICENSE V3

COPYRIGHT AND PERMISSION NOTICE

Copyright © 2001–2026 Unicode, Inc.

NOTICE TO USER: Carefully read the following legal agreement. BY
DOWNLOADING, INSTALLING, COPYING OR OTHERWISE USING DATA FILES, AND/OR
SOFTWARE, YOU UNEQUIVOCALLY ACCEPT, AND AGREE TO BE BOUND BY, ALL OF THE
TERMS AND CONDITIONS OF THIS AGREEMENT. IF YOU DO NOT AGREE, DO NOT
DOWNLOAD, INSTALL, COPY, DISTRIBUTE OR USE THE DATA FILES OR SOFTWARE.

Permission is hereby granted, free of charge, to any person obtaining a
copy of data files and any associated documentation (the "Data Files") or
software and any associated documentation (the "Software") to deal in the
Data Files or Software without restriction, including without limitation
the rights to use, copy, modify, merge, publish, distribute, and/or sell
copies of the Data Files or Software, and to permit persons to whom the
Data Files or Software are furnished to do so, provided that either (a)
this copyright and permission notice appear with all copies of the Data
Files or Software, or (b) this copyright and permission notice appear in
associated Documentation.

THE DATA FILES AND SOFTWARE ARE PROVIDED "AS IS", WITHOUT WARRANTY OF ANY
KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT OF
THIRD PARTY RIGHTS.

IN NO EVENT SHALL THE COPYRIGHT HOLDER OR HOLDERS INCLUDED IN THIS NOTICE
BE LIABLE FOR ANY CLAIM, OR ANY SPECIAL INDIRECT OR CONSEQUENTIAL DAMAGES,
OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS,
WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION,
ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THE DATA
FILES OR SOFTWARE.

Except as contained in this notice, the name of a copyright holder shall
not be used in advertising or otherwise to promote the sale, use or other
dealings in these Data Files or Software without prior written
authorization of the copyright holder.

SPDX-License-Identifier: Unicode-3.0
```
