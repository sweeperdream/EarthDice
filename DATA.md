# 地球掷骰的数据来源 / Earth Dice data sources

《地球掷骰》以现实地球为原型进行二次创作。海岸线、湖泊和冰区参考 Natural Earth，聚落数据采用欧盟委员会联合研究中心（JRC）发布的 [GHS-SMOD R2023A](https://human-settlement.emergency.copernicus.eu/ghs_smod2023.php) 中的 2020 年数据。地形明暗和云层由程序绘制。动物出没、是否命中人口密集区和人类适配度由游戏规则决定。坐标、地名和统计均在浏览器本地计算。小票只提供大致位置，供娱乐和地理兴趣探索。请勿据此导航、认定界线或安排实地考察。

Earth Dice reimagines the real Earth for play. Coastlines, lakes and ice are based on Natural Earth. Settlement data come from the 2020 layer of GHS-SMOD R2023A, published by the European Commission’s Joint Research Centre (JRC). The game draws relief shading and clouds procedurally. Game rules determine which animals appear, whether a roll hits a densely populated area and the “Human fit” rating. Your browser computes coordinates, looks up names and keeps statistics locally. Tickets show approximate locations for play and exploration. Do not use them for navigation, boundary decisions or planning fieldwork.

## 骰点、针尖和地名 / From dice to coordinates and names

### 中文

1. 游戏先将骰点换算成经纬度，再用未舍入的坐标投影针尖的位置。小票显示到小数点后两位。游戏不会根据地名反推坐标，也不会把针尖移向最近的岸线。
2. 地表和各地名层共用 17,280 × 8,640 个格子。以每格中心判断它落在哪个多边形里，保留湖中岛屿等形成的孔洞。赤道附近的一格约 2.3 公里宽，越靠近两极，东西方向越窄。这是采样间隔，原始资料的误差可能更大。
3. 地球表面按每度 8 个像素绘制色彩和阴影。一个纹理像素下有 6 × 6 个地表格。跨越海陆、湖岸或冰缘时，为它覆盖的每种地表分别配色，显示时按投影对应的细格取色。被缩小到屏幕上的岛屿仍可能小于一个像素。
4. 我们参考多种资料核对地名。名称或范围难以确认时，改用较大的区域名、地表类型或水域类型。海名图层未覆盖的海域显示「海域未详」，不会根据经度猜海名。里海按内陆咸水湖处理。动物抽取参考每度 12 格的地形与分布信息。聚落判定另用等面积网格。

### English

1. The game converts the dice values into coordinates and projects the tip of the pin using the unrounded values. The ticket shows two decimal places. The game never infers coordinates from a name or moves the pin to the nearest shore.
2. The surface and name layers share a grid of 17,280 × 8,640 cells. The center of each cell determines which polygon contains it, preserving holes such as islands in lakes. Cells are about 2.3 km wide at the equator and narrower from east to west near the poles. This is the sampling interval. The source data may have larger errors.
3. The globe uses 8 texture pixels per degree for color and shading. Each texture pixel covers 6 × 6 surface cells. Where a pixel spans a shore or ice edge, the game prepares a separate color for each surface type. The projected position determines which fine cell supplies the color. A small island can still be less than a pixel wide on screen.
4. We check place names against multiple sources. When a name or its extent is uncertain, the game shows a broader region or a type of terrain or water body. Where the marine name layer has a gap, the ticket reads “Sea name unknown”. The game never guesses a sea name from longitude. It treats the Caspian Sea as an inland salt lake. Animal selection uses terrain and distribution data at 12 cells per degree. Settlements use a separate equal-area grid.

## Natural Earth 底图 / Natural Earth base layers

Made with Natural Earth. [1∶1,000 万自然地理矢量数据 / 1:10m physical vectors](https://www.naturalearthdata.com/downloads/10m-physical-vectors/) · [1∶1,000 万人文地理矢量数据 / 1:10m cultural vectors](https://www.naturalearthdata.com/downloads/10m-cultural-vectors/) · [公有领域说明 / Public domain terms](https://www.naturalearthdata.com/about/terms-of-use/)

- 陆地 5.1.1、湖泊 5.0.0、冰川 4.1.0、南极冰架 4.1.0。将多边形按格心栅格化，每度 48 格，赤道附近每格约 2.3 公里。
- 海域名称 5.1.0、地理区域 5.0.0、国家及地区名称 5.1.1、[一级行政区](https://www.naturalearthdata.com/downloads/10m-cultural-vectors/10m-admin-1-states-provinces/) 5.1.1。以上显示层每度 48 格。[湖泊与水库](https://www.naturalearthdata.com/downloads/10m-physical-vectors/10m-lakes/)及南极冰架名称使用每度 48 格的独立图层。
- 每个湖泊多边形先保留岛屿形成的孔洞，再合并各片水面，避免湖湾与主体湖面重叠时被误判为陆地。
- 地名层不参与海陆判断。湖泊算水域。南纬 60° 以南的陆地、南极冰架，以及北纬 60° 以北的冰川陆地区域单列为极地冰区。未模拟季节性海冰。近岸标签通过周围采样粗判，不会改变落点。

- Land 5.1.1, lakes 5.0.0, glaciers 4.1.0 and Antarctic ice shelves 4.1.0. Polygons are rasterized by testing cell centers at 48 cells per degree, about 2.3 km per cell at the equator.
- Marine names 5.1.0, geographic regions 5.0.0, country and region names 5.1.1, and first-level administrative divisions 5.1.1. These layers use 48 cells per degree. Lake and reservoir names and Antarctic ice shelf names use separate layers at the same resolution.
- The game preserves holes for islands in each lake polygon before merging the water areas. This prevents overlapping parts of a bay and the main lake from being classified as land.
- Name layers do not determine land or water. Lakes count as water. Land south of 60°S, Antarctic ice shelves and glacier-covered land north of 60°N form a separate polar ice category. The game does not model seasonal sea ice. Nearby samples give a rough indication of proximity to shore without moving the landing.

## 参考坐标与显示精度 / Reference coordinates and precision

极地传送门的 16362、26362、36362 都落在北纬 81°15′、西经 15°00′。这个位置与 Palmer 等（2010）给出的 Flade Isblink 独立冰帽参考坐标相同。以原始数值判定，屏幕上四舍五入后相似的坐标不算。游戏不据此推断冰帽边界、观测站或冰下湖位置。格陵兰冰区只把地表层与地区层交集中的最大八邻接连通块作为主冰盖的近似，其余分离冰区通常显示为「冰雪覆盖区」。

In Polar Portal, rolls 16362, 26362 and 36362 all land at 81°15′N, 15°00′W. This matches the published reference coordinates of the Flade Isblink ice cap in Palmer et al. (2010). The comparison uses unrounded coordinates. A match after rounding on screen does not count. This point does not define the outline of the ice cap or locate a monitoring station or subglacial lake. To approximate the main Greenland Ice Sheet, the game takes the largest patch of ice within the Greenland region where cells touch along an edge or at a corner (eight-way connectivity). Detached patches generally appear as “Ice-covered terrain”.

- Palmer, S. J., A. Shepherd, A. Sundal, E. Rinne & P. Nienow (2010). [InSAR observations of ice elevation and velocity fluctuations at the Flade Isblink ice cap, eastern North Greenland](https://doi.org/10.1029/2010JF001686). JGR 115, F04037, [abstract](https://www.pure.ed.ac.uk/ws/portalfiles/portal/8373223/PDF_Palmer.et.al2010.pdf#page=2).
- Liang et al. (2022). [Filling and drainage of a subglacial lake beneath the Flade Isblink ice cap, northeast Greenland](https://doi.org/10.5194/tc-16-2671-2022). The Cryosphere 16, 2671–2681.

两种语言按相同的图层组合选地名。旧分区范围跨越后来的多个分区时，省略这一级。狭长海湾只在原标注范围内保守保留部分名称，外围改用较大海区。资料只用于限制显示精度，不修改原始海陆格。

Both languages use the same combination of layers to select names. If an older subdivision spans several newer ones, the game omits that level. For narrow inlets, it keeps some names only within a smaller part of the original label area and uses a broader sea name elsewhere. These choices limit the precision of the labels without changing the underlying land and water cells.

- 海湾和湖区 / Sound and lake context — [New Zealand Gazette, 24 October 2002, p. 4007](https://library.victoria.ac.nz/databases/nzgazettearchive/pubs/gazettes/2002/2002%20ISSUE%20158.pdf#page=33), [Ainley et al. (2015)](https://doi.org/10.1111/mms.12220), [International Hydrographic Review, Dead Sea](https://ihr.iho.int/articles/surveying-in-extremely-extreme-conditions-dead-sea-evaporation-ponds/), [NASA Earth Observatory](https://science.nasa.gov/earth/earth-observatory/salt-evaporation-ponds-dead-sea-1418/).
- 岛屿和大区 / Islands and regional context — [Solomon Islands Encyclopaedia](https://www.solomonencyclopaedia.net/biogs/E000214b.htm), [Indian island profiles](https://dwiep.ncscm.res.in/Island/IslandDetails/INAN332), [European Commission](https://oceans-and-fisheries.ec.europa.eu/coastal-communities/europes-outermost-regions_en).
- 行政区沿革参考 / Subdivision checks — [OCHA COD-AB](https://data.humdata.org/dashboards/cod), [geoBoundaries](https://www.geoboundaries.org/), [Indonesia, Law No. 14 of 2022](https://peraturan.bpk.go.id/Details/217796/uu-no-14-tahun-2022). 未随附其他边界文件。No additional boundary files are bundled.

## 地名依据 / Place name references

中英文标签按地物、位置和类别比对。参考 [GeoNames](https://www.geonames.org/)（[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)）、[Unicode CLDR](https://cldr.unicode.org/)、[维基数据](https://www.wikidata.org/)和[中国外交部国家和地区目录](https://www.mfa.gov.cn/web/gjhdq_676201/)。名称有取舍，中英文写法有调整，未分发 GeoNames 原数据库。维基数据与 Natural Earth 可能同源，同源记录只算一份依据。

We compare Chinese and English labels by feature, location and type, using GeoNames (CC BY 4.0), Unicode CLDR, Wikidata and the directory of countries and regions published by China’s Ministry of Foreign Affairs. We selected and adapted labels in both languages. The GeoNames database is not included. Where Wikidata and Natural Earth share a source, we count it only once.

- 重点核对自然资源部[《公开地图内容表示规范》](https://ghzyj.gz.gov.cn/zwgk/newzcfg/ywly/content/mpost_9466245.html)第八至十五条。参照[《中华人民共和国行政区划》](https://www.locpg.gov.cn/2022-06/07/c_1211652713.htm)区分自然地名与行政区名。以台湾岛为例，地名写「台湾岛」，所在区域写「中国 · 台湾省」。香港、澳门的中文标签使用特别行政区全称。澎湖列岛和金门岛的地区标注参照[台湾基本情况](https://www.jsstb.gov.cn/gaikuang/202608/t20260814_12782157.htm)。
- 对照第十四条，中文写「萨哈林岛（库页岛）」和「斯塔诺夫山脉（外兴安岭）」。斯坦诺沃伊高地是另一条地形记录。游戏不标城市，州、边疆区不会套用同名城市的括注。
- 岛屿名称参考[中国地名委员会公布的南海诸岛部分标准地名](https://www.mfa.gov.cn/wjb_673085/zzjg_673183/bjhysws_674671/bhflfg/dtdmxgfl/202303/P020230313585088793886.pdf)、[钓鱼岛及其部分附属岛屿标准名称](https://www.mfa.gov.cn/wjb_673085/zzjg_673183/bjhysws_674671/bhflfg/dtdmxgfl/202303/P020230313584328443719.pdf)和[外交部英文资料](https://www.mfa.gov.cn/eng/zy/gb/202405/t20240531_11367336.html)。南沙群岛的源表中文别名有误，按地物编号修订。藏南地区称呼参考[民政部地名公告](https://www.fmprc.gov.cn/wjb_673085/zzjg_673183/bjhysws_674671/bhflfg/dtdmxgfl/202605/P020260506582885515322.pdf)。克什米尔使用地区名。部分外国名称核对了外交部的[韩国](https://www.mfa.gov.cn/web/gjhdq_676201/gj_676203/yz_676205/1206_676524/1206x0_676526/)、[刚果（布）](https://www.mfa.gov.cn/web/gjhdq_676201/gj_676203/fz_677316/1206_677656/)及[刚果（金）](https://www.mfa.gov.cn/gjhdq_676201/gj_676203/fz_677316/1206_677680/)等资料。
- 本游戏没有绘制国界线。源数据中的地区代码用于查表。名称修订只作用于已有多边形或独立的岛屿轮廓，不把周边水域圈成陆地。台湾岛、海南岛、萨哈林岛的名称取相应岛屿轮廓，减少标注区在岸边的错位。小岛可能没有任何格心落在其上，即使名称已收入表内，仍可能只显示海域。
- 原始资料的概化范围、更新年代和表达口径均有限制。地名交叉核对不能保证每个网格都符合现状。

- For Chinese labels, we consulted Articles 8–15 of the Ministry of Natural Resources guidelines for public maps and the cited reference on administrative divisions. The game distinguishes a physical feature from its administrative region. For example, the Chinese display pairs “台湾岛” (Taiwan Island) with “中国 · 台湾省” (Taiwan Province · China). Chinese labels use the full special administrative region names for Hong Kong and Macao. Regional labels for the Penghu Islands and Kinmen Island follow the Taiwan reference cited above.
- Following the naming examples in Article 14, the Chinese labels for Sakhalin Island and the Stanovoy Range are “萨哈林岛（库页岛）” and “斯塔诺夫山脉（外兴安岭）”. The Stanovoy Highlands are a separate feature. The game does not label cities. It does not apply the parenthetical names of cities to regions or territories with the same names.
- Island names draw on the cited standard names for the South China Sea islands, Diaoyu Dao and its affiliated islands, and English material from the Ministry of Foreign Affairs. An incorrect Chinese alias for Nansha Qundao in the source table was corrected by feature ID. The name Zangnan follows the Ministry of Civil Affairs notice. The game uses a regional name for Kashmir. We also checked foreign names against ministry references for the Republic of Korea, the Republic of the Congo and the Democratic Republic of the Congo.
- The game draws no national boundary lines. It uses region codes in the source data for lookups. Name corrections apply only to existing polygons or individual island outlines. They do not turn surrounding waters into land. Labels for Taiwan Island, Hainan Island and Sakhalin Island follow their respective outlines to reduce coastal mismatches. A small island may contain no cell center, so a roll may show a sea name even when the island is listed.
- The sources vary in scale, date and naming conventions. Cross-checking place names cannot guarantee that every cell reflects current conditions.

## 大致区域的选取 / Choosing a regional label

- 陆地优先采用 [Natural Earth 地理标注区](https://www.naturalearthdata.com/downloads/10m-physical-vectors/10m-physical-labels/)的地名。地名区适合标注大范围地理特征，边缘没有精确分界。中文名称统一用简体，部分按地物的原文名称修订。地名里的“平原”“高原”等不表示落点处实测的地形或海拔。
- 若地图同时给出国家或地区和省、州，只有两层所属代码一致时才组合显示。保留较大的省、州和区域，部分地方合并到上一级大区。以格心估算面积，通常跳过小于 6,000 平方公里的单位，排除城市、县和市镇等名称。这个阈值只决定要不要显示行政区名。区划参考数据发布时的资料，不能用于确认现行行政或管辖边界。
- 在全球图层留白或标注明显过宽的地方，用少量手绘范围补充珠江三角洲、长江三角洲、江汉平原、洞庭湖平原、鄱阳湖平原和肯尼亚西部高地。仅选取代表性地段，不代表完整边界。资料参照[珠江三角洲平原的地貌描述](https://gdee.gd.gov.cn/attachment/0/527/527424/2954738.pdf#page=18)、[长江流域概况](https://www.eco.gov.cn/news_info/18679.html)、[太湖平原](https://www.ks.gov.cn/kss/dis/common_tt.shtml)和[肯尼亚 Uasin Gishu 郡地貌资料](https://www.devolution.go.ke/sites/default/files/2024-03/UASINGISHU-CIDP-2018-2022.pdf#page=23)。
- 小岛、边境、冰架边缘及海岸可能只能标到国家、海域或更大的区域。湖泊和水库有名称时优先显示，未标注的湖泊沿用大范围提示。跨境湖泊的小字仅指落点一侧。海上显示的高、中、低纬以绝对纬度 60° 和 30° 为分界，近岸提示以周围约 32 公里的采样为准。冰区可标出冰架或南极洲内的大地名。不会查找最近城市或把落点吸附到地名中心。
- 主界面、图鉴和历史记录使用同一套地名。存档记录骰点和收录编号。地名只用于显示，不影响胜负、形态或统计。
- 水域名称参考泊湖（安徽，[湖泊资料](https://bg.copernicus.org/articles/12/6059/2015/bg-12-6059-2015-supplement.pdf#page=3)）、[加拿大 Grand Lake](https://geonames.nrcan.gc.ca/search-place-names/unique?id=DAIDK)、[埃塞俄比亚 Lake Adobed](https://dahiti.dgfi.tum.de/en/22012/) 和[库尔斯泻湖](https://whc.unesco.org/en/list/994/)等资料。名称本身不改变地表分类。

- On land, the game favors names from Natural Earth’s physical label areas. These identify broad features with approximate edges. Chinese labels use simplified characters. Some have been revised using the original names of the features. Terms such as “plain” and “plateau” in a name do not indicate measured landforms or elevation at the landing point.
- A country or region and a subdivision appear together only when their parent codes match. The game retains larger provinces, states and regions, sometimes grouping smaller areas into a broader region. It estimates area from cell centers and generally skips units smaller than 6,000 km², as well as cities, counties and municipalities. This threshold affects administrative labels only. The data reflect their publication dates and cannot establish current administrative or jurisdictional boundaries.
- Where global labels leave gaps or cover too much ground, a few hand-drawn areas supplement the Pearl River Delta, Yangtze River Delta, Jianghan Plain, Dongting Lake Plain, Poyang Lake Plain and the Western Highlands of Kenya. They represent selected parts of these regions, not their full extent. The references above cover the Pearl River Delta Plain, the Yangtze basin, the Taihu Plain and the terrain of Uasin Gishu County in Kenya.
- Small islands, borders, ice shelf edges and coasts may show only a country, a sea or a broader region. Named lakes and reservoirs take priority. Unnamed lakes use a broader label. For lakes that cross a border, the smaller label refers only to the side where the roll landed. At sea, absolute latitudes of 30° and 60° separate low, middle and high latitudes. Samples within roughly 32 km inform the coastal hint. Ice regions may display an ice shelf or a broad Antarctic place name. The game never searches for the nearest city or moves a landing to the center of a label.
- The main screen, Guidebook and History use the same set of names. Saves store dice values and collection IDs. Names are for display only and do not affect wins, characters or statistics.
- Water names draw on the cited sources for Lake Bohu in Anhui, Grand Lake in Canada, Lake Adobed in Ethiopia and the Curonian Lagoon. Names do not change surface classification.

## 人口密集区的游戏判定 / How the game decides a hit

Schiavina, Marcello, Michele Melchiorri and Martino Pesaresi (2023). [GHS-SMOD R2023A — GHS settlement layers, application of the Degree of Urbanisation methodology (stage I) to GHS-POP R2023A and GHS-BUILT-S R2023A, multitemporal (1975–2030)](https://doi.org/10.2905/A0DF7A6F-49DE-46EA-9BDE-563437A6E2BA). European Commission, Joint Research Centre (JRC). © European Union, 1995–2026. [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) · [GHSL reuse policy](https://human-settlement.emergency.copernicus.eu/faq.php) · [Source layer](https://human-settlement.emergency.copernicus.eu/ghs_smod2023.php)

方法与局限 / Methods and limitations — Pesaresi et al. (2024). [Advances on the Global Human Settlement Layer by joint assessment of Earth Observation and population survey data](https://doi.org/10.1080/17538947.2024.2390454). International Journal of Digital Earth, 17(1). [JRC 数据目录 / JRC data catalog](https://data.jrc.ec.europa.eu/dataset/a0df7a6f-49de-46ea-9bde-563437a6e2ba) · [源目录版权说明 / Source copyright notice](https://jeodpp.jrc.ec.europa.eu/ftp/jrc-opendata/GHSL/GHS_SMOD_GLOBE_R2023A/GHS_SMOD_E2020_GLOBE_R2023A_54009_1000/copyright.txt)

本版固定采用 GHS-SMOD R2023A 2020 年 V1-0。原站已将其标为[旧版](https://jeodpp.jrc.ec.europa.eu/ftp/jrc-opendata/GHSL/GHS_SMOD_GLOBE_R2023A/GHS_SMOD_E2020_GLOBE_R2023A_54009_1000/V1-0/---OBSOLETE_VERSION---.txt)。使用固定数据可保持聚落判定一致。

The game uses version V1-0 of the 2020 layer in GHS-SMOD R2023A. The source catalog marks it as obsolete. Using a fixed dataset keeps settlement decisions consistent.

选用 2020 年的世界摩尔威德投影、1 公里栅格。原始数据经汇总、重新分类、行程编码。将经纬度投影到对应的 8 × 8 公里格，统计其中的村落、城郊和城镇单元（原值 13、21、22、23、30）。只有实际落在普通陆地，且 64 个单元中至少 8 个属于上述类型，才算命中。若其中至少 8 个为 23 或 30，显示为密集城镇。

The 2020 source raster uses 1 km cells in the World Mollweide projection. The game data are aggregated, reclassified and run-length encoded. The game projects each landing into an 8 × 8 km cell and checks its 64 source cells for villages, suburbs and urban settlements (codes 13, 21, 22, 23 and 30). A hit requires a landing on ordinary land and at least 8 qualifying cells. If at least 8 cells have code 23 or 30, the game displays “Dense town or city”.

阈值由游戏设定，不代表官方人口密度标准、落点恰好有人居住或真实生存条件。小岛、港湾、冰缘、湖岸及聚落边缘容易出现误差。数据提供方未为本游戏背书。

This threshold is a game rule. It is not an official population density standard and cannot tell you whether anyone lives at a particular point or what survival conditions are like there. Small islands, harbors, ice margins, lakeshores and the edges of settlements are especially prone to error. The data providers do not endorse the game.

## 形态与地区 / Characters and regions

游戏根据经纬度、近岸采样结果和落点所在的网格，挑选与地区相关的形态。海边和外海各有候选角色，陆地还参考固定版本的区域和地形分类。一个网格内可选形态的次序由游戏固定。海鸟按游戏主题分组，企鹅归在陆地与冰原。形态图标均用 SVG 绘制。以下资料供角色设计参考，游戏运行时不会访问这些参考网站。

The game uses latitude, longitude, nearby coastline samples and the landing cell to select regional characters. Coastal and offshore waters have different lists of candidates. On land, the game also uses a fixed set of regions and terrain classes. The order of candidates in each cell is fixed. Seabirds are grouped by theme, and penguins are listed under land and ice. All character icons are drawn in SVG. The following references informed the designs. The game does not contact these sites during play.

- 鸟类的喙、羽色和分区参考康奈尔鸟类学实验室的[大西洋海鹦](https://www.allaboutbirds.org/guide/Atlantic_Puffin/id)、[簇绒海鹦](https://www.allaboutbirds.org/guide/Tufted_Puffin/id)、[蓝脚鲣鸟](https://www.allaboutbirds.org/guide/Blue-footed_Booby/id)、[白尾热带鸟](https://www.allaboutbirds.org/guide/White-tailed_Tropicbird/id/)与[北极燕鸥](https://www.allaboutbirds.org/guide/arctic_tern/id)。漂泊信天翁的外形与出没海域参考[澳大利亚南极计划](https://www.antarctica.gov.au/about-antarctica/animals/flying-birds/wandering-albatross/)。
- 海豹参考 NOAA Fisheries 的[环斑海豹](https://www.fisheries.noaa.gov/species/ringed-seal)、[格陵兰海豹](https://www.fisheries.noaa.gov/species/harp-seal)、[斑海豹](https://www.fisheries.noaa.gov/species/spotted-seal)和澳大利亚南极计划的[豹海豹](https://www.antarctica.gov.au/about-antarctica/animals/seals/leopard-seal/)与[南象海豹](https://www.antarctica.gov.au/about-antarctica/animals/seals/elephant-seal/)。
- 鲸类参考 NOAA Fisheries 的[独角鲸](https://www.fisheries.noaa.gov/species/narwhal)、[白鲸](https://www.fisheries.noaa.gov/species/beluga-whale)、[灰鲸](https://www.fisheries.noaa.gov/species/gray-whale)、[虎鲸](https://www.fisheries.noaa.gov/species/killer-whale)、[座头鲸](https://www.fisheries.noaa.gov/species/humpback-whale)和[抹香鲸](https://www.fisheries.noaa.gov/species/sperm-whale)。
- 部分地理彩蛋使用近似距离，尼莫点坐标参考 [NOAA 海洋服务局](https://oceanservice.noaa.gov/facts/nemo.html)。

- Birds. References for beaks, plumage and regional groupings include the Cornell Lab of Ornithology’s accounts of the Atlantic Puffin, Tufted Puffin, Blue-footed Booby, White-tailed Tropicbird and Arctic Tern. For the Wandering Albatross, we used the Australian Antarctic Program’s description of its appearance and range.
- Seals. NOAA Fisheries provides the references for the ringed, harp and spotted seals. We used the Australian Antarctic Program’s accounts of the leopard seal and southern elephant seal.
- Whales. The NOAA Fisheries references cover the narwhal, beluga, gray whale, killer whale, humpback whale and sperm whale.
- Some geographic secrets use approximate distances. The reference coordinates for Point Nemo come from NOAA’s National Ocean Service.

里海在底图的海域层中。按游戏的内陆水域规则，落在标注为里海的水面上会遇到湖鱼。「湖鱼」是内陆水域的游戏形态，不区分淡水湖、咸水湖或水库。角色的范围和外观经过简化，未模拟真实栖息地边界、季节迁徙、性别与年龄差异。插图与吐槽仅用于游戏。角色提示指游戏内的抽取范围。经纬度框可能跨过真实地理边界，例如墨西哥湾可能抽到蓝脚鲣鸟，黑海可能抽到海鹦，南半球高纬岛屿也可能抽到驯鹿。

The base map lists the Caspian Sea in its marine layer. The game treats it as inland water, so rolls on water labeled as the Caspian Sea encounter a Lake Fish. This character covers freshwater lakes, salt lakes and reservoirs. Character ranges and artwork are simplified. The game does not model precise habitat boundaries, seasonal migration or differences by sex or age. Illustrations and quips are for entertainment. Range hints describe where characters can appear in the game. Latitude and longitude boxes can cross real geographic boundaries. For example, you might meet a Blue-footed Booby in the Gulf of Mexico, a puffin in the Black Sea or a reindeer on a high-latitude island in the Southern Hemisphere.

## 中英文名称核对 / Checking Chinese and English names

- 中英文名称按同一图层和地物编号取用。原始图层包括 [Natural Earth 区域和海域](https://www.naturalearthdata.com/downloads/10m-physical-vectors/10m-physical-labels/)、[国家和地区](https://www.naturalearthdata.com/downloads/10m-cultural-vectors/10m-admin-0-countries/)、[一级行政区](https://www.naturalearthdata.com/downloads/10m-cultural-vectors/10m-admin-1-states-provinces/)、[湖泊和水库](https://www.naturalearthdata.com/downloads/10m-physical-vectors/10m-lakes/)与冰架。
- 核对时区分地物原名、别名及其覆盖范围。南北太平洋、南北大西洋以赤道为分界，依据[国际海道测量组织 S-23 第三版正文说明](https://iho.int/uploads/user/pubs/standards/s-23/S-23_Ed3_1953_EN.pdf#page=6)。原图层的部分标注范围跨过赤道。仅当格子已标为上述四个洋区之一时，游戏才按未舍入的纬度校正南北名称。其他海域、原格子和游戏判定保持不变。参见 [NASA 对四川盆地的标注](https://science.nasa.gov/photojournal/sichuan-basin-china/)及[美国环保署的五大湖资料](https://www.epa.gov/greatlakes)。行政区名称以离线底图为准。区域标签不能用来推断具体城市。
- 名称复核示例包括 [UNESCO 的 Jeju Island](https://www.unesco.org/en/iggp/jeju-island-unesco-global-geopark?hub=67817)、[所罗门群岛的 Utupua Island](https://www.solomonencyclopaedia.net/biogs/E000325b.htm)、[不列颠哥伦比亚省地名库分别列出的 Upper Arrow Lake 与 Lower Arrow Lake](https://apps.gov.bc.ca/pub/bcgnws/names/43779.html)。
- 英文动物卡片采用通用名。鸟类、海豹和鲸类的参考资料见上方「形态与地区」。另参照 [Arctic Tern](https://www.audubon.org/field-guide/bird/arctic-tern)、[Ocean Sunfish](https://animaldiversity.org/accounts/Mola_mola/)、[Fennec Fox](https://animaldiversity.org/accounts/Vulpes_zerda/)、[Capybara](https://animals.sandiegozoo.org/animals/capybara)、[Reindeer](https://animals.sandiegozoo.org/animals/reindeer-caribou) 和 [Polar Bear](https://animals.sandiegozoo.org/animals/polar-bear)。海鸟、鲸鱼、海豹、湖鱼、山羊等泛称沿用原有范围，未擅自指定物种或拉丁学名。

- Chinese and English names use the same layers and feature IDs. Source layers include Natural Earth regions and marine areas, countries and regions, first-level administrative divisions, lakes and reservoirs, and ice shelves.
- Checks distinguish original names, alternative names and the areas they cover. The equator separates the North and South Pacific and the North and South Atlantic, following the cited notes in the third edition of IHO S-23. Some original label polygons cross the equator. Only cells already assigned to one of these four regions use unrounded latitude to select the hemisphere. Other waters, source cells and game outcomes are unchanged. Other references include NASA’s label for the Sichuan Basin and the US Environmental Protection Agency’s material on the Great Lakes. Administrative names come from the bundled map. Regional labels do not identify individual cities.
- Examples of name checks include UNESCO’s entry for Jeju Island, the Solomon Islands reference for Utupua Island and the separate entries for Upper Arrow Lake and Lower Arrow Lake in the British Columbia geographical names database.
- English animal cards use common names. References for birds, seals and whales appear under “Characters and regions”. Additional references cover the Arctic Tern, ocean sunfish, fennec fox, capybara, reindeer and polar bear. Generic labels such as seabird, whale, seal, lake fish and goat remain broad. They do not imply a particular species or scientific name.

地图文件加载后，所有地名查询都在浏览器本地完成。以上数据署名与许可链接适用于两种语言。

Once the map files have loaded, all place name lookups run locally in your browser. The data credits and license links above apply to both languages.

## 本地构建 / Building from source

源码仓库中的 `src/atlas.js` 含完整的离线图层。重建图层需要 Python 3.10 以上、NumPy 和 Pillow，由 `tools/build_atlas.py` 读取或下载原始数据。重建时会核对原始表的编号及内容摘要，匹配后才复用已有标签，核对失败即停止。`python tools/build_english.py` 只校验 `src/atlas.js` 与 `src/placenames.js` 中已筛选的双语标签及其固定编号，不会自动生成译名。游玩、测试和打包单文件版都无需另行下载原始数据。下载并完整解压游戏本体或源码后，可在浏览器中离线游玩。

The source repository includes the full map layers in `src/atlas.js`. Rebuilding these layers requires Python 3.10 or later, NumPy and Pillow. The script `tools/build_atlas.py` reads or downloads the source data. Before reusing labels, the build checks the source table IDs and content hashes. It stops on a mismatch. The command `python tools/build_english.py` checks the selected bilingual labels and stable IDs in `src/atlas.js` and `src/placenames.js`. It does not generate translations. Playing, testing and packaging the standalone HTML file require no separate download of the original datasets. Once you download and extract the game or source archive, you can play offline in your browser.
