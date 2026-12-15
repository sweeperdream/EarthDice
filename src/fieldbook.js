// The keys and the order of existing lines within each entry are part of the save format.
// New punch lines go at the end of the corresponding array.
'use strict';
const FieldBook = (() => {
  const species = {
    gull:{"group":"海鸟","name":"海鸟","range":"各地近岸","desc":"白羽，橙嘴，正往岸上飞。你在它下方。","classic":3,"lines":["陆地近在眼前。很遗憾，针尖仍在水里。","离上岸只差一点点，一点也算。","恭喜获得岸景房。房子在水里。","岸线申请保持原位。请您自行靠岸。","经复核，您与陆地的距离正在以陆地静止的速度保持不变。","本船没有靠岸计划。本船是一只鸟。","海岸近在咫尺。咫尺不属于陆地。","已为您预留靠岸名额。请自备码头。"]},
    puffin:{"group":"海鸟","name":"大西洋海鹦","range":"北大西洋海岸","desc":"白脸，黑背，三角形的彩色大嘴，橙色小脚。","classic":0,"lines":["登岛手续齐全。缺一座岛。","它嘴里有七条鱼。已超出随身行李限额。","航班已落地。乘客仍在水中。","悬崖上有空房。电梯正在进化。","经查，该鸟的嘴已包含全部救生配色。"]},
    tufted:{"group":"海鸟","name":"簇绒海鹦","range":"北太平洋海岸","desc":"黑色短外套，眼后垂着两缕金色长羽。","classic":0,"lines":["海风很大。发型意见更大。","两侧金色部分为原装，理发师已排除嫌疑。","照片符合证件要求。仅刘海超出国境。","该岛实行靠脸登岛。您这张脸不在名单里。","本次降落由发型先行探路。"]},
    booby:{"group":"海鸟","name":"蓝脚鲣鸟","range":"东太平洋暖岸","desc":"褐色披肩，尖喙，一双蓝得很郑重的蹼足。","classic":0,"lines":["双脚清洗三次仍为蓝色。排除牛仔裤。","脚印可追溯至上一只脚。","舞会仅限蓝鞋入场。它没穿鞋，符合规定。","海水不是它踩蓝的。调查到此结束。","鞋套发了两只。退回原因是影响相亲。"]},
    tropic:{"group":"海鸟","name":"白尾热带鸟","range":"热带岛岸","desc":"白翅压着墨线，身后拖着两条长长的白尾羽。","classic":0,"lines":["尾羽已抵达。本人刚才来过。","两条白线均为实线，请勿超鸟。","本航班自带两条航迹，起飞前即已生成。","行李提取处还剩两根羽毛。失主说连着呢。","尾部正在过海关，头部已入境。"]},
    albatross:{"group":"海鸟","name":"漂泊信天翁","range":"南半球西风带","desc":"粉色长喙，黑边长翼，滑翔时几乎占满整张票。","classic":0,"lines":["本次滑翔暂无经停。经停需要地面。","翼展符合标准。候机厅正在扩建。","顺风绕行一周，已回到问题本身。","飞行记录显示，它上一班也是这一班。","两侧机翼分属不同座位，请勿调换。"]},
    tern:{"group":"海鸟","name":"北极燕鸥","range":"北方高纬海岸","desc":"黑帽、红嘴、剪刀尾。登记地址随季节变更。","classic":0,"lines":["常住地址一栏，填了夏天。","往返票已开。目的地是另一个夏天。","经停赤道时，围巾由左手换到右手。","该旅客有两个暑假，均在出差。","导航提示一直向南。它问哪一年到。"]},
    seal:{"group":"海豹","name":"海豹","range":"高纬冷海","desc":"灰蓝圆脑袋，浅色嘴套，胡须充当随身仪表。","classic":3,"lines":["请先领取一件合身的脂肪外套。","地球准备了冰镇海水，没准备浴巾。","今天的海风非常适合长胡须。","因鼓掌不便，本次欢迎仪式改为点头。","漂浮姿势已通过验收。工作内容也是漂浮。","晒台正在融化，请带着晒台一起走。","本次潜水的水分含量符合预期。","趴着和躺着之间，仍有技术分歧。"]},
    harp:{"group":"海豹","name":"格陵兰海豹","range":"北大西洋浮冰","desc":"深色脸罩，银白身体，背上带一对弯弯的琴形斑。","classic":0,"lines":["背上的竖琴经调试，仍是一块花纹。","本场独奏曲目为海面静音。","浮冰按套出租，不保证明天仍在本区。","已签收一张白床单。退潮时发现是浮冰。","本豹没有搬家。房子往南走了。"]},
    ringed:{"group":"海豹","name":"环斑海豹","range":"北冰洋冰缘","desc":"短吻、小脑袋，深灰皮毛上散着几圈浅色圆环。","classic":0,"lines":["身上共有五个圈。没有一个能当救生圈。","呼吸孔已挂牌。请勿在门口停车。","定位成功。蓝点周围的圈是它本人的。","破冰工作进展顺利，目前仅够一个鼻子。","圆环出厂时已印好，禁止套圈兑奖。"]},
    spotted:{"group":"海豹","name":"斑海豹","range":"北太平洋冷海","desc":"浅灰毛皮上撒着深色碎斑，脸圆，胡须向两侧张开。","classic":0,"lines":["本次盘点暂停。斑点翻身了。","地图上的岛突然下潜。测绘队已改画海豹。","复印件与原件不符。原件多了一个点。","抽样检查了三个点，均属于同一只豹。","请按斑点点名。到场一只，答到四十次。"]},
    leopard:{"group":"海豹","name":"豹海豹","range":"南极周边冷海","desc":"头长而扁，口线向后延伸，浅色喉下布满深色斑纹。","classic":0,"lines":["虽然名字里有两次豹，现场只有一只。","微笑是嘴的形状。请勿据此判断服务态度。","对岸的企鹅撤回了一条定位。","食堂今日供应情况，企鹅要求保密。","它说只是路过。企鹅申请更换路线。"]},
    elephant:{"group":"海豹","name":"南象海豹","range":"亚南极海域","desc":"厚重的棕色身躯，成年雄性的鼻子向前垂下来。","classic":0,"lines":["鼻子已完成登岛，主体仍在办理手续。","沙滩还剩一个空位，按面积能坐十二人。","本次称重采用分段施工。","它翻了个身。海滩使用规划随之调整。","海象缺席。南象海豹拒绝代签。"]},
    whale:{"group":"鲸类","name":"鲸鱼","range":"温带开阔海域","desc":"圆头，浅腹，呼气时头顶出现一小簇水汽。","classic":4,"lines":["海洋签收了你。陆地还在派送途中。","最近的邻居用声呐打招呼。","你有一整片海景，唯独没有房子。","地球再次拒绝提供地板。","海景房验收通过。房的部分另行验收。","请在下一个路口左转。正在寻找路口。","地板已找到，安装在海底。电梯尚未获批。","附近没有公交站。鲸过本站，暂不停靠。","已为您申请靠窗座位。四周均为窗外。"]},
    gray:{"group":"鲸类","name":"灰鲸","range":"北太平洋温凉水域","desc":"斑驳灰背，背脊有一排矮小的突起。","classic":0,"lines":["背上的乘客未购票，藤壶称自己是装修。","灰色来自原厂。清洗部门同意结案。","迁徙路线沿海岸延伸，与上岸无关。","沿途承接了三批藤壶，均为单程。","拍摄证件照时，藤壶拒绝离场。"]},
    humpback:{"group":"鲸类","name":"座头鲸","range":"温带与南方冷海","desc":"长胸鳍像两只白袖子，头上有一排小疙瘩。","classic":0,"lines":["已录入鲸歌。曲名暂定为水下施工。","全曲时长超过了本次屏息时长。","它挥了挥胸鳍。三排听众都说在叫自己。","演唱会没有散场。观众只是上去换气。","本海域禁止鸣笛。歌唱另有规定。"]},
    sperm:{"group":"鲸类","name":"抹香鲸","range":"暖海与外洋深水","desc":"额头高而方，下颌细窄，头部占了很大的篇幅。","classic":0,"lines":["额头内空间充足，暂不对外出租。","申请潜至一楼。海底说这里是负一千楼。","声呐收到了回执。回执说这里还是水。","电梯下行。请先确认您确实是一头鲸。","一条鱿鱼取消了与您的会面。"]},
    orca:{"group":"鲸类","name":"虎鲸","range":"南北冷水域","desc":"高耸的三角背鳍，黑白相间，眼睛在白斑前下方。","classic":0,"lines":["黑白打印效果良好，彩色墨盒未动用。","经核对，白斑没有眨眼。请看前面一点。","小组作业已分工。鱼群申请旁听。","背鳍先到，会议提前进入紧张阶段。","服装要求为正装。它从出生起就在准备。"]},
    beluga:{"group":"鲸类","name":"白鲸","range":"北极及邻近海域","desc":"通体乳白，额头圆润，颈部线条柔和。","classic":0,"lines":["雪地合影中少了一位。放大后找到了。","白色背景证件照审核失败，只剩两只眼睛。","请勿揉捏额头。那不是呼叫铃。","录音已送交鸟类科。鸟类科原件退回。","已确认白鲸在场。请更换深色背景。"]},
    narwhal:{"group":"鲸类","name":"独角鲸","range":"北极的大西洋一侧","desc":"灰白斑纹，长牙呈螺旋状，从上唇向前伸出。","classic":0,"lines":["随身物品申报为一颗牙。长度属实。","全长已量完。去掉牙还需再量一次。","排队间隔请从牙尖算起。","本次合影请横屏拍摄，牙还在画面外。","它没有携带指挥棒。它是在打哈欠。"]},
    turtle:{"group":"水中居民","name":"海龟","range":"温暖海域","desc":"圆润的绿色龟甲，四只宽鳍肢正在慢慢划水。","classic":3,"lines":["海水刚好，陆地暂时缺席。","这片蓝色很漂亮，直到你需要站起来。","上岸申请已提交，洋流正在处理。","已到家。家庭住址随背甲同步更新。","本次航行自带屋顶，依然缺少地板。","龟速行驶属实，符合该车型设计要求。","经房管部门核实，它有房，且一直在搬家。","门牌号请写在背上。它很少在家门口等。"]},
    ray:{"group":"水中居民","name":"蝠鲼","range":"热带印度洋与西太平洋","desc":"宽阔的三角翼，头前卷着两片小鳍，尾巴细长。","classic":0,"lines":["经核实，海底飞毯没有载客资质。","它在水下飞。航空部门将材料退给了渔业部门。","铺得很平。海床仍然请勿踩踏。","本次航行无窗。整张毯子都在窗外。","两侧同时挥手，属于正常巡航。"]},
    fly:{"group":"水中居民","name":"飞鱼","range":"低纬暖洋","desc":"银蓝细身，胸鳍像一对展开的透明小翅膀。","classic":0,"lines":["离开水面三秒，仍未取得陆地户籍。","起飞地点和迫降地点是同一片海。","空乘服务尚未开始，航班已正常溅落。","关于是否属于鸟类的申请，已落水撤回。","它短暂脱离了海洋。海洋在前方等它。"]},
    sun:{"group":"水中居民","name":"翻车鱼","range":"中低纬外海","desc":"银色圆盘、上下两扇高鳍，尾端像被整齐裁过。","classic":0,"lines":["车辆完好。翻车是登记姓名。","证件照正反面均已提交。两张都是侧面。","前半截已到齐。后半截经查从未发货。","本次事故没有车辆参与。","它躺在海面上。天气预报新增一小块阴影。"]},
    fish:{"group":"水中居民","name":"湖鱼","range":"湖泊与水库","desc":"一身橙鳞，小巧的扇尾。被陆地包围的水也是水。","classic":3,"lines":["穿过了整片大陆，精准掉进湖里。","四周都能找到岸。您选中了水面。","湖水也算水。地球坚持按规则办事。","四面都是陆地。您投中了中间的例外。","已从行程中取消海洋。湖泊另行收费。","到最近水面的距离为零。测量员也在水里。","岸边可办理登岸手续。请先上岸。","本湖谢绝海运。您怎么来的？"]},
    penguin:{"group":"陆地与冰原","name":"企鹅","range":"南极冰区","desc":"黑背，白肚皮，橙色短脚。队列从冰面延伸至海边。","classic":3,"lines":["南极权限已开通。请主动排成一列。","冰箱很大，食堂在海里。","这次有地板。只是地板非常滑。","着装符合晚宴要求。晚宴在水下。","本次飞行取消。该决定在很久以前已生效。","列队人数为零，企鹅数另计。","此处向北的出口很多，请任选一个。","企鹅群同意接纳您。请自备黑裤子。"]},
    bear:{"group":"陆地与冰原","name":"北极熊","range":"北方冰原","desc":"圆耳朵、浅色毛和黑鼻头。导航没有提供企鹅选项。","classic":3,"lines":["地球提供了冰原，保暖需要自理。","请不要在这里寻找野生企鹅。","本区域适合自带毛毯的住客。","企鹅不在本服务区。跨极调度尚未批准。","远处一个黑点正在接近。现已确认是鼻子。","白色地毯铺设完成，暂时找不到施工人员。","脚印已核验。去程四排，返程尚未登记。","冰箱门没关。经查，附近没有门。"]},
    camel:{"group":"陆地与冰原","name":"骆驼","range":"荒漠与干旱区","desc":"长颈，双峰，迎着风沙眯起了眼睛。","classic":3,"lines":["恭喜上岸。现在你开始想念水了。","本地沙子充足，遮阳伞暂缺。","欢迎换乘下一班单峰或双峰专线。","海水供应已全部取消。您上次要求的。","沙量充足。关于沙滩还缺海的问题已转办。","今日降水概率很低。昨日报表可继续使用。","两个驼峰均未接入自来水管网。","已找到海市。蜃楼暂不办理入住。"]},
    fennec:{"group":"陆地与冰原","name":"耳廓狐","range":"撒哈拉一带","desc":"沙色小脸，耳廓大得几乎占了半张票。","classic":0,"lines":["收听范围覆盖全村。本地没有村。","耳朵进入夏令时，身体仍在洞里。","听见了三公里外有人翻身。也是一只狐。","散热设施占地较大，请勿折叠。","风声很清楚。风没有进一步说明。"]},
    goat:{"group":"陆地与冰原","name":"山羊","range":"山地与高原","desc":"弯角，浅色额头。地平线在这里倾斜得相当明显。","classic":3,"lines":["你有很好的视野，也有很陡的邻居。","此地平面图很好看，侧面图就未必。","有地板。地板倾斜。","直线距离八百米，垂直方向也算直线。","道路坡度已复核，建议换一张侧视图。","当地平地按平方米计价。目前有半个。","您已抵达山脚。山的另一只脚在对面。","楼梯尚未修建。山羊称没有必要。"]},
    deer:{"group":"陆地与冰原","name":"驯鹿","range":"高纬陆地","desc":"枝杈状双角向两侧张开，鼻尖是认路的第一站。","classic":3,"lines":["北风比邻居先到了。","地球赠送了一对信号接收角。","这个季节适合向南走走。","双天线已展开。仍然收不到外卖。","路牌挂在角上。导航正跟着您移动。","迁徙队伍很长，请确认自己没有排错季节。","经查，雪橇不属于本次随机配件。","前方驯鹿较多。您也在统计范围内。"]},
    frog:{"group":"陆地与冰原","name":"树蛙","range":"低纬陆地","desc":"亮绿色皮肤，突出的圆眼睛，脚趾有小小的吸盘。","classic":3,"lines":["你找到了绿色频道，请用鸣叫回复。","上岸成功。人类似乎绕道走了。","气温许可，暂时使用弹跳通勤。","降落地点为二楼。树没有一楼的概念。","夜间噪声调查中。请暂停鸣叫，配合排查。","气象站报告湿度适宜。报告纸已湿透。","本地公交按叶片停靠，末班已跳走。","叫声采样完成。回声要求单独署名。"]},
    capy:{"group":"陆地与冰原","name":"水豚","range":"南美洲低地","desc":"棕色方鼻、圆耳，泡在水里仍显得有条不紊。","classic":0,"lines":["紧急会议召开三小时。水豚认为不急。","现场情绪稳定。甚至没有情绪。","本次集体照新增三只鸟，水豚未提出异议。","已观察十五分钟。下一步继续等它动。","它批准了您的靠近。审批过程为没有离开。"]},
    roo:{"group":"陆地与冰原","name":"袋鼠","range":"澳大利亚内陆","desc":"长耳、粗尾巴和两只大脚，正在做起跳前的准备。","classic":0,"lines":["随身行李已入袋，行李探头表示满意。","一步跨过了停车线。监控没有拍到中间过程。","里程表按落地次数计费，乘客表示划算。","地面接触间歇性中断。技术认定为跳跃。","第三个支点已安装在身后，请勿当作扶手。"]},
    fox:{"group":"陆地与冰原","name":"狐狸","range":"普通陆地","desc":"橙红三角耳，奶白色脸颊。附近暂未观察到便利店。","classic":3,"lines":["上岸了，离人声还有一段路。","这里有土。至于便利店，地图没有答应。","脚下很踏实，四周很安静。","村口监控拍到一个影子。是您自己的。","有路。经查是狐狸走出来的，也就是您。","最近一户人家的鸡认识您，户主尚未表态。","独居证明需要两位邻居签字。","森林里有脚步声。您停下后，它也停了。"]},
    human:{"group":"陆地与冰原","name":"普通人类","range":"人口密集区","desc":"发型和眼睛各不相同。至于橙色上衣，可能是统一发的。","classic":3,"lines":["终于找到了人类！现在需要考虑房租了。","欢迎回到人类社会。早高峰正在加载。","人类真的存在。你甚至有机会排队了。","发现人类。对方也在找停车位。","最近的人离您零米。经核实，那是您本人。","本次终于抵达居民区。请先登记来访事由。","您已进入文明社会。前方还有十七人排队。","找到人类后，系统要求证明您不是机器人。"]}
  };
  // The numbers refer to the two original games, never the current player's counter.
  const origins={
    basin: {"mode":"polar","round":99,"place":"四川盆地","dice":"13125","text":"最早试玩五颗骰子的「极地传送门」时，我们对着地图查了 105 个落点。第 98 轮还在南极边缘，第 99 轮落进四川盆地。这是当时唯一一次判为人口密集区的落点。第 100 轮又回了南极。行李确实来不及拿。"},
    first: {"mode":"fair","round":1,"place":"北太平洋","dice":"151165442343","text":"旧版用五颗骰子，按经纬度等间隔分格。这样抽点不够公平。越靠近两极，格子面积越小，每格被抽中的机会却一样。\n新版用十二颗骰子，改按面积等分球面。第一掷落进北太平洋，第二掷落进南印度洋。公平已经实现，干燥还没有。"},
    kenya: {"mode":"fair","round":34,"place":"肯尼亚西部高地","dice":"444136412315","text":"最早试玩十二颗骰子的「公平地球」时，我们靠看地图判断落点。第 32 轮落在委内瑞拉，能看到聚落，还算不上人口密集。第 33 轮又掉进南太平洋。直到第 34 轮落在肯尼亚西部高地，我们才第一次记下“命中人口密集区”。"}
  };
  const byRoll=new Map(Object.entries(origins).map(([key,s])=>[s.dice,key]));
  const secrets = [
    ["basin","老地方","重现「极地传送门」作者试玩的第 99 轮。","极地传送门掷出 1 3 1 2 5","四川盆地来电。第九十九轮寄存的行李还在。"],
    ["first","首航记录","重现「公平地球」作者试玩的第 1 轮。","公平地球掷出 151165 442343","首次试航非常成功。关于上岸，请另立项目。"],
    ["kenya","第三十四份回执","重现「公平地球」作者试玩的第 34 轮。","公平地球掷出 444136 412315","肯尼亚确认收到一名人类。前面三十三份寻人启事作废。"],
    ["one","全票通过","所有骰子都投了最低票。","每颗骰子都是 1","全体一致同意。经逐票核查，没人知道同意什么。"],
    ["six","满分答卷","每颗骰子都交出了最高点数。","每颗骰子都是 6","已取得理论最高分。经查，本项目不计分。"],
    ["stairs","楼梯验收","五颗骰子，自左向右逐级上升。","极地传送门中五个点数依次递增，每次加一","楼梯验收合格。楼的选址仍在讨论。"],
    ["mirror","原路返回","从左读和从右读一样，至少用两个点数。","骰点正读反读相同，且不全相同","返程与去程完全一致。差旅费只报一半。"],
    ["copy","一式两份","公平地球，经度部门抄了纬度部门。","前六颗和后六颗的点数逐一相同，整串倒过来读则不同","两部门独立提交了同一份报告。已独立存档两次。"],
    ["nemo","尼莫附近","在南太平洋最不方便叫外卖的地方附近寻找。","落在尼莫点周围约 250 千米内的海上","已为您搜索附近的人。正在扩大“附近”的定义。"],
    ["origin","零号来信","赤道和本初子午线在几内亚湾一带握手。","落在赤道与本初子午线交点周围约 250 千米内","收件地址为零，零。快递员坚持您漏填了地址。"],
    ["date","地图接缝","试试 180° 经线两侧各半度的范围。","落点距 180° 经线不足 0.5° 经度","地图已翻到背面。发现背面仍是正面。"],
    ["belt","骑缝章","公平地球，在南北半球交接处各找半度。","距赤道不足 0.5° 纬度，避开「零号来信」和「地图接缝」的范围","南北两处窗口都能受理。两处窗口都建议您去对面。"]
  ];
  const forms={}, quotes={}, groups=[...new Set(Object.values(species).map(s=>s.group))];
  for(const [k,s] of Object.entries(species)){
    forms[k]=[s.name,s.range];
    s.ids=s.lines.map((text,i)=>{
      const id=k+'.'+i;
      quotes[id]={id,source:k,text,number:Object.keys(quotes).length+1};
      return id;
    });
  }
  function addSecret([key,title,hint,rule,text]){
    const id='gold.'+key;
    quotes[id]={id,title,hint,rule,text,story:origins[key],number:Object.keys(quotes).length+1,gold:true};
  }

  secrets.forEach(addSecret);

  // Append after the original 232 entries to keep the three story clues at 221–223.
  function appendLine(key,text){
    const s=species[key],id=key+'.'+s.ids.length;
    s.lines.push(text);s.ids.push(id);
    quotes[id]={id,source:key,text,number:Object.keys(quotes).length+1};
  }
  for(const text of [
    '经确认，该生物与你属于同一物种。是否打招呼由你自行决定。',
    '当地居民对你从天而降的行为表示了合理的疑惑。',
    '这是一个人类。根据目前掌握的资料，你也是。',
    '你成功找到了人类。接下来需要解决语言障碍。',
    '该人类拥有独立的生活、工作和烦恼。请勿将其带回图鉴。',
    '两次降落在同一地点，并不能保证遇见同一个人。人类具有一定的自主移动能力。'
  ])appendLine('human',text);

  // Append in publication order so previously printed numbers never move.
  const visitor=['visitor','等错了人','棕色的卷发，方框眼镜。他好像在等谁。','遇见留着棕色卷发、戴方框眼镜的普通人类',
    '成功找到人类。对方看了你一眼，问 Claude 怎么没来。'];
  secrets.push(visitor);
  addSecret(visitor);
  // A development anecdote, not another replayable dice combination.
  quotes['gold.visitor'].anecdote={
    place:'公平地球 · 加利福尼亚州',look:[2,5,3,0,2],
    paragraphs:[
      '测试随机头像那天，负责写代码和跑测试的AI一口气掷了 1,000 次。才到第 2 轮，它就在加利福尼亚州遇见了第一个人类。',
      '我看着那头棕色卷发和那副方框眼镜，忍不住问它：“你觉不觉得这人很像达里奥·阿莫代伊？”',
      '让 GPT 满世界找人，头一个就碰上了像「Claude 他爸」的。于是，我们给这位路人加了句台词。'
    ],
    systemNote:'经调查，该人类在自己的彩蛋被编写之前，就已经满足了全部触发条件。系统决定追认其为彩蛋。'
  };

  // Shared by both dice modes. The ledger checks the threshold on random rolls only.
  const limit=320;
  const absence=['absence','文明暂时缺席',
    '如果长时间没有找到人类，可以考虑重新评估人类在地球上的普遍程度。',
    '连续 '+limit+' 次随机投掷未遇见人类。切换模式继续累计，手动输入和回看不影响计数。',
    '连续 '+limit+' 次未发现人类。经核实，地球没有义务在每个落点安排接待人员。'];
  secrets.push(absence);
  addSecret(absence);
  quotes['gold.absence'].limit=limit;
  appendLine('narwhal','本次投掷未能找到人类。经征询当地居民意见，本次投掷非常成功。');

  function scramble(n){
    n=Math.imul(n^(n>>>16),0x7feb352d);
    n=Math.imul(n^(n>>>15),0x846ca68b);
    return (n^(n>>>16))>>>0;
  }
  // Habitat-inspired encounters, not species distribution maps. No extra dice are rolled.
  function ocean(lat,lon,near,checkCoast){
    const a=Math.abs(lat),pac=lon>=120||lon<=-105;
    const atl=lon>-95&&lon<42;
    const cell=(Math.floor((lat+90)*12)*4320+Math.floor((lon+180)*12));
    const p=scramble(cell)%100;
    const shore=near||checkCoast(lat,lon,165);
    if(near||(shore&&p<44)){
      if(lat>=68)return 'tern';
      if(lat>=44&&atl)return 'puffin';
      if(lat>=41&&pac)return 'tufted';
      if(lat>=-29&&lat<=30&&lon>=-125&&lon< -76&&
         (lat<8||lon< -89)&&!(lat>=0&&lon>=-81))return 'booby';
      if(lat<=-42&&lat>=-65)return 'albatross';
      if(a<24)return 'tropic';
      return 'gull';
    }
    if(lat>=65){
      if(lon>=-103&&lon<=12&&p<54)return 'narwhal';
      if(p<48)return 'ringed';
      return p<87?'beluga':'tern';
    }
    if(lat>=48){
      if(atl&&p<48)return 'harp';
      if(pac&&p<48)return 'spotted';
      if(pac&&shore&&p<77)return 'gray';
      if(lat>=58&&p>=80)return 'beluga';
      return p<70?'seal':'orca';
    }
    if(lat<=-48){
      if(lat<=-61)return p<51?'leopard':p<73?'orca':'seal';
      if(p<32)return 'elephant';
      if(p<61)return 'albatross';
      return p<82?'orca':'humpback';
    }
    if(lat>=26&&pac&&shore)return 'gray';
    if(lat<=-34)return p<36?'albatross':p<82?'humpback':'whale';
    if(a<23.44){
      if(p>=39&&p<66)return 'turtle';
      if(lon>=36&&p<27)return 'ray';
      if(p<66)return 'fly';
      return p<86?'sperm':'sun';
    }
    return p<38?'whale':p<65?'sperm':p<88?'sun':'humpback';
  }
  function terrestrial(lat,lon,type,place,base){
    if(place.includes('澳大利亚')&&lat< -11&&lat> -39&&lon>112&&lon<155)return 'roo';
    if(lat>14&&lat<33&&lon> -17.5&&lon<34&&type==='Desert')return 'fennec';
    if(lat>=-33&&lat<9&&lon>=-69&&lon<=-35&&['frog','fox'].includes(base))return 'capy';
    return base;
  }

  function special(mode,dice,point){
    const str=dice.join(''),{lat,lon}=point;
    const original=byRoll.get(str);
    if(original&&origins[original].mode===mode)return original;
    if(/^1+$/.test(str))return 'one';
    if(/^6+$/.test(str))return 'six';
    if(mode==='polar'&&(str==='12345'||str==='23456'))return 'stairs';
    if(new Set(dice).size>1&&str===str.split('').reverse().join(''))return 'mirror';
    if(mode==='fair'&&new Set(dice).size>1&&str.slice(0,6)===str.slice(6))return 'copy';
    const km=(x,y)=>111.2*Math.hypot(lat-x,(lon-y)*Math.cos(x*Math.PI/180));
    if(point.kind==='water'&&km(-48.876667,-123.393333)<250)return 'nemo';
    if(km(0,0)<250)return 'origin';
    if(Math.abs(lon)>179.5)return 'date';
    if(Math.abs(lat)<.5)return 'belt';
    return '';
  }
  function dispatch(mode,dice,point,options){
    const s=species[point.form],ids=s.ids;
    const h=dice.reduce((n,d)=>(Math.imul(n,31)+d)>>>0,17);
    const extra=special(mode,dice,point),gold=extra?'gold.'+extra:'';
    // Preserve the selected line when revealing a separate secret.
    let id=options.legacy?ids[h%s.classic]:gold;
    if(!id&&ids.includes(options.quote))id=options.quote;
    if(!id){
      const start=scramble(h)%ids.length;
      id=ids[start];
      if(options.seen){
        for(let j=0;j<ids.length;j++){
          const candidate=ids[(start+j)%ids.length];
          if(!options.seen(candidate)){id=candidate;break;}
        }
        if(options.previous===id)id=ids[(ids.indexOf(id)+1)%ids.length];
      }
    }
    return {qid:id,quip:quotes[id].text,egg:quotes[id].gold?quotes[id]:null,bonus:options.legacy?gold:''};
  }
  return {forms,quotes,species,groups,secrets,dispatch,ocean,terrestrial};
})();