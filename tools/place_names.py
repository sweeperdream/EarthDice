"""Chinese display names for the pinned Natural Earth releases. No city lookup."""

# Only the traditional variants present in these files. Generated output is portable.
SIMPLIFIED = str.maketrans(
    '亞倫傑內凱別勞區呂喬國園圓圖執壩奧孫實寧專屬島峽嶺幹幾庫廣徹愛憲懷揚撫擇擔會東棟極欽歐歷沖溫滯漢潟澤濕濟濱灣烏煙熱爾瑪環瓊當盧磯窩窪約納紐紹維縣繩羅義聖聶脈臘臺興舊茲華萊萬葉蓋薩藍蘇蘭虛號裏裡親訥誕諾謝貝費賈賓賴賽贊達遜邁邊錫鎮鏈門開關陸隱隸霧靈韋頂頓領顛馬駱髏魚魯鮮鹽麗麥黃齊龍',
    '亚伦杰内凯别劳区吕乔国园圆图执坝奥孙实宁专属岛峡岭干几库广彻爱宪怀扬抚择担会东栋极钦欧历冲温滞汉泻泽湿济滨湾乌烟热尔玛环琼当卢矶窝洼约纳纽绍维县绳罗义圣聂脉腊台兴旧兹华莱万叶盖萨蓝苏兰虚号里里亲讷诞诺谢贝费贾宾赖赛赞达逊迈边锡镇链门开关陆隐隶雾灵韦顶顿领颠马骆髅鱼鲁鲜盐丽麦黄齐龙')

def lake_name(feat):
    # The original Po Hu feature in Anhui is separate from Poyang Hu in Jiangxi.
    if feat['name'] == 'Po Hu':
        return '泊湖'
    return feat['name_zh'].translate(SIMPLIFIED)


PHYSICAL = {
    'Sakhalin': '萨哈林岛（库页岛）', 'Stanovoy Range': '斯塔诺夫山脉（外兴安岭）',
    'Taiwan': '台湾岛', 'Vale Of Kashmir': '克什米尔谷地',
    'Paracel Islands': '西沙群岛', 'Spratly Islands': '南沙群岛',
    'Kaliningrad': '库尔斯泻湖',
    'North Pacific Ocean': '北太平洋', 'South Pacific Ocean': '南太平洋',
    'North Atlantic Ocean': '北大西洋', 'South Atlantic Ocean': '南大西洋',
    'Southern Ocean': '南大洋', 'Caspian Sea': '里海',
    'Ganges Plain': '恒河平原', 'Indochina Peninsula': '中南半岛',
    'Guiana Highlands': '圭亚那高原', 'Canadian Shield': '加拿大地盾',
    'Ethiopian Highlands': '埃塞俄比亚高原', 'Gobi Desert': '戈壁沙漠',
    'Mu Us Desert': '毛乌素沙地', 'Pampas': '潘帕斯草原',
    'Sahel': '萨赫勒地带', 'Great Plains': '北美大平原',
    'Negev Desert': '内盖夫沙漠', 'Serengeti Plains': '塞伦盖蒂平原',
    'N.I. Volcanic Plateau': '北岛火山高原', 'Atherton Tableland': '阿瑟顿高原',
    'Borohoro Mts.': '博罗科努山', 'Desierto De Atacama': '阿塔卡马沙漠',
    'Rocky Mountains': '落基山脉', 'Coastal Plain': '北美沿海平原',
    'Central Lowland': '北美中央低地', 'East Antarctica': '东南极洲',
    'West Antarctica': '西南极洲', 'Caspian Depression': '里海沿岸低地',
    'Andes': '安第斯山脉', 'Karelia': '卡累利阿地区', 'Llanos': '奥里诺科平原',
}
SHELVES = {
    'Ross': '罗斯', 'Ronne': '龙尼', 'Filchner': '菲尔希纳', 'Amery': '埃默里',
    'Shackleton': '沙克尔顿', 'Getz': '盖茨', 'Larsen': '拉森', 'West': '西部',
    'Fimbul': '芬布尔', 'Wilkins': '威尔金斯', 'Riiser-Larsen': '里瑟-拉森',
}
SUBREGION = {
    'Eastern Asia':'东亚', 'South-Eastern Asia':'东南亚', 'Central Asia':'中亚',
    'Western Asia':'西亚', 'Southern Asia':'南亚', 'Northern Europe':'北欧',
    'Southern Europe':'南欧', 'Eastern Europe':'东欧', 'Western Europe':'西欧',
    'Southern Africa':'非洲南部', 'Eastern Africa':'东非', 'Western Africa':'西非',
    'Middle Africa':'中非地区', 'Northern Africa':'北非', 'South America':'南美洲',
    'Central America':'中美洲', 'Northern America':'北美洲', 'Caribbean':'加勒比地区',
    'Antarctica':'南极洲', 'Australia and New Zealand':'大洋洲',
    'Melanesia':'美拉尼西亚', 'Micronesia':'密克罗尼西亚群岛', 'Polynesia':'波利尼西亚',
}


# Natural Earth row codes are lookup keys only. Parent text is part of
# the display record, including on water and when there is no landform.
# The English parent is compiled into PLACE_NAMES.zones.
PRESENTATION = {
    # code: display name, parent (Chinese and English), English display name
    'TWN': ('台湾省', '中国', 'China', 'Taiwan Province'),
    'HKG': ('香港特别行政区', '中国', 'China', 'Hong Kong SAR'),
    'MAC': ('澳门特别行政区', '中国', 'China', 'Macao SAR'),
    'PGA': ('南沙群岛', '中国', 'China', 'Nansha Qundao'),
    'SCR': ('黄岩岛', '中国', 'China', 'Huangyan Dao'),
    'KOS': ('科索沃地区', '塞尔维亚', 'Serbia', 'Kosovo'),
    'SOL': ('索马里兰地区', '索马里', 'Somalia', 'Somaliland'),
    'CYN': ('塞浦路斯北部', '塞浦路斯', 'Cyprus', 'Northern Cyprus'),
    'KAS': ('锡亚琴冰川', '克什米尔', 'Kashmir', 'Siachen Glacier'),
    'CNM': ('联合国缓冲区', '塞浦路斯', 'Cyprus', 'UN buffer zone'),
}
# Local keys for individual source polygons. No point-in-rectangle rules.
LOCAL = {
    'kinmen': ('金门岛', '中国 · 福建省', 'Fujian Province · China', 'Kinmen Island'),
    'penghu': ('澎湖列岛', '中国 · 台湾省', 'Taiwan Province · China', 'Penghu Islands'),
    'diaoyu': ('钓鱼岛及其附属岛屿', '中国 · 台湾省', 'Taiwan Province · China', 'Diaoyu Dao and its affiliated islands'),
    'xisha': ('西沙群岛', '中国', 'China', 'Xisha Qundao'),
    'zangnan': ('藏南地区', '中国 · 西藏自治区', 'Xizang Autonomous Region · China', 'Zangnan'),
    'kashmir': ('克什米尔', '南亚', 'Southern Asia', 'Kashmir'),
    'crimea': ('克里米亚半岛', '黑海北岸', 'Northern Black Sea coast', 'Crimean Peninsula'),
}
# Use the region as context for terrain, without assigning Kashmir to
# either side of the line of control. These are approximate source shapes.
AREA_KEYS = {
    ('TWN','Kinmen'): 'kinmen', ('TWN','Penghu'): 'penghu',
    ('IND','Arunachal Pradesh'): 'zangnan',
    ('IND','Jammu and Kashmir'): 'kashmir', ('IND','Ladakh'): 'kashmir',
    ('PAK','Northern Areas'): 'kashmir', ('PAK','Azad Kashmir'): 'kashmir',
    ('RUS','Crimea'): 'crimea', ('RUS','Sevastopol'): 'crimea',
}


def primary(feat):
    zh = feat['name_zh'].translate(SIMPLIFIED)
    if feat['featurecla'] == 'Admin-0 country':
        code = feat['adm0_a3']
        if code in PRESENTATION:
            name, parent, _, _ = PRESENTATION[code]
            return [name, code, '', parent]
        short = {'CHN':'中国','PRK':'朝鲜','KOR':'韩国','ARE':'阿联酋',
                 'COG':'刚果（布）','COD':'刚果（金）','BIH':'波黑'}.get(code, zh)
        return [short, feat['adm0_a3'],
                SUBREGION.get(feat['subregion'], '')]
    name = PHYSICAL.get(feat['name'].title(), zh)
    return [name.replace('安地斯山脉', '安第斯山脉'), feat['featurecla']]


# Use a larger parent where the source breaks up an administrative region
# into many local authorities. The compiler applies its area limit to the union.
PARENTS = {
    'FRA': {
        'Auvergne-Rhône-Alpes':'奥弗涅-罗讷-阿尔卑斯大区','Bourgogne-Franche-Comté':'勃艮第-弗朗什孔泰大区',
        'Bretagne':'布列塔尼大区','Centre-Val de Loire':'中央-卢瓦尔河谷大区',
        'Corse':'科西嘉岛','Grand Est':'大东部大区','Hauts-de-France':'上法兰西大区',
        'Normandie':'诺曼底大区','Nouvelle-Aquitaine':'新阿基坦大区','Occitanie':'奥克西塔尼大区',
        'Pays de la Loire':'卢瓦尔河地区大区',"Provence-Alpes-Côte-d'Azur":'普罗旺斯-阿尔卑斯-蓝色海岸大区',
        'Île-de-France':'法兰西岛大区','Guyane française':'法属圭亚那',
    },
    'ITA': {
        'Abruzzo':'阿布鲁佐大区','Apulia':'普利亚大区','Basilicata':'巴西利卡塔大区',
        'Calabria':'卡拉布里亚大区','Campania':'坎帕尼亚大区','Emilia-Romagna':'艾米利亚-罗马涅大区',
        'Friuli-Venezia Giulia':'弗留利-威尼斯朱利亚大区','Lazio':'拉齐奥大区','Liguria':'利古里亚大区',
        'Lombardia':'伦巴第大区','Marche':'马尔凯大区','Molise':'莫利塞大区','Piemonte':'皮埃蒙特大区',
        'Sardegna':'撒丁岛','Sicily':'西西里岛','Toscana':'托斯卡纳大区','Trentino-Alto Adige':'特伦蒂诺-上阿迪杰大区',
        'Umbria':'翁布里亚大区',"Valle d'Aosta":'奥斯塔河谷大区','Veneto':'威尼托大区',
    },
    'UGA': {'Central':'乌干达中部','Eastern':'乌干达东部','Northern':'乌干达北部','Western':'乌干达西部'},
    'MWI': {'Central':'马拉维中部','Southern':'马拉维南部','Northern':'马拉维北部'},
    'NZL': {'North Island':'北岛','South Island':'南岛'},
    'GNB': {'Leste':'几内亚比绍东部','Norte':'几内亚比绍北部','Sul':'几内亚比绍南部'},
}


def province(feat):
    code = feat['adm0_a3']
    name = feat['name_zh'].translate(SIMPLIFIED)
    if (code,feat['name']) in AREA_KEYS:
        return ''
    kind = feat['type_en'].lower()
    parent = PARENTS.get(code, {}).get(feat['region'])
    if parent:
        return parent
    # Some Natural Earth admin-1 units predate major reforms. Use broad
    # geographic descriptions in place of the retired Kenyan provinces.
    if code == 'KEN':
        return {'裂谷省':'肯尼亚裂谷地区', '东部省':'肯尼亚东部', '东北省':'肯尼亚东北部',
                '滨海省':'肯尼亚沿海地区', '尼扬扎省':'维多利亚湖东岸地区',
                '西部省':'肯尼亚西部', '中部省':'肯尼亚中部'}.get(name, '')
    if code == 'CHN' and kind == 'municipality':
        return {'East China':'华东地区', 'North China':'华北地区',
                'Southwest China':'西南地区'}.get(feat['region'], '')
    if not name or any(k in kind for k in ('city','municipal','capital','town','borough','urban')):
        return ''
    if any(k in name for k in ('市','首都','城区','县','都区','都会','首府')):
        return ''
    if code == 'CHN':
        return name
    if code == 'CAN' and not name.endswith(('省', '地区')):
        return name + ('地区' if name in ('育空','努纳武特') else '省')
    if code in ('BRA','DEU','NGA') and kind == 'state' and not name.endswith('州'):
        return name + '州'
    # Require a region-level label. Skip small local authorities even if
    # the data provider happens to list them as first-order divisions.
    if name.endswith(('省','州','大区','边疆区','共和国','自治区','地区','领地','邦','行政区','群岛','区','盟')):
        return name
    return ''


# Conservative cores only, in (longitude, latitude). These labels fill gaps
# in the global layer. They describe a neighbourhood, never an exact boundary.
# Do not alter the terrain class used by the game or override a named range.
CORES = [
    ('CHN', '珠江三角洲', [(112.55,23.12),(113.1,23.32),(113.75,23.18),(114.05,23.05),
                          (113.75,22.45),(113.3,22.13),(112.88,22.35)]),
    ('CHN', '长江三角洲', [(119.45,32.18),(120.4,32.5),(121.9,32.17),(122.05,31.22),
                          (121.2,30.5),(120.1,30.38),(119.85,31.05)]),
    ('CHN', '江汉平原', [(111.9,30.35),(112.7,30.88),(113.7,31.1),(114.45,30.64),
                        (114.14,30.14),(113.3,29.77),(112.26,30.0)]),
    ('CHN', '洞庭湖平原', [(111.75,29.12),(112.21,29.74),(113.09,29.68),
                          (113.18,28.84),(112.35,28.7)]),
    ('CHN', '鄱阳湖平原', [(115.58,28.69),(116.02,29.63),(116.63,29.26),
                          (116.69,28.65),(116.1,28.27)]),
    ('KEN', '肯尼亚西部高地', [(34.94,0.26),(35.24,0.08),(35.53,0.4),
                            (35.39,0.88),(35.07,0.9)]),
]
