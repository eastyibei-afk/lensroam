import type { City, Country, Spot } from '../../types'

const city = (name: string, lat: number, lon: number, timeZone: string, utcOffset: number): City =>
  ({ name, lat, lon, timeZone, utcOffset })
const lithium = '出发前向承运航司确认无人机和锂电池的运输限制；备用锂电池随身携带并单独保护端子，超过 100 Wh 先问航司。'
const batterySource = { label: 'IATA 锂电池携带指南', url: 'https://www.iata.org/batteries' }

export const southeastAsiaDeep: Country[] = [
  {
    code: 'ID', name: '印度尼西亚', english: 'Indonesia', continent: '亚洲', flag: '🇮🇩',
    language: 'id', currency: 'IDR', rate: 0.00045, plug: 'C/F', level: 'deep', notes: '',
    cities: [
      city('巴厘岛', -8.6500, 115.2167, 'Asia/Makassar', 8),
      city('日惹', -7.8014, 110.3645, 'Asia/Jakarta', 7),
      city('庞越', -7.7543, 113.2159, 'Asia/Jakarta', 7),
      city('拉布安巴焦', -8.4964, 119.8877, 'Asia/Makassar', 8),
      city('布罗莫火山', -7.9425, 112.9530, 'Asia/Jakarta', 7),
      city('科莫多', -8.589, 119.491, 'Asia/Makassar', 8),
    ],
    guide: '衣｜巴厘岛海边穿透气速干衣，雨季给相机备防雨罩；布罗莫观景台凌晨风冷，带抓绒和防风层，火山砂路穿防滑鞋。入巴厘寺庙按要求穿沙龙、系腰带，留意入口的参访限制。\n'
      + '食｜吃炒饭可先说 tidak pedas（不辣）；沙嗲、加多加多常含花生酱，有忌口先问酱料。买有封盖的水，冰块来源不明就点去冰。餐厅先看账单有无服务费，小费随意，给司机或向导可备小面额印尼盾。\n'
      + '住｜乌布优先选车辆可到门口的住处，约好凌晨开门和打包早餐；布罗莫住塞莫罗拉旺或按约定的吉普线路选村庄，确认热水与取暖。出海前住拉布安巴焦码头附近，把船名和接送时间存图。\n'
      + '行｜用 Grab 或 Gojek，机场按官方上车点叫车；跨岛独立航班留转场时间，日惹查火车可用 Access by KAI，离线地图保存集合点。官方换汇点先确认净到手 IDR，当面点钞并留水单；ATM 或刷卡询问手续费，核对币种后再确认。',
    visa: '按护照、拍摄目的和入境口岸在印尼移民局查询适用签证；需要 e-VOA 时用官方入口。保存电子签证、住宿和返程证明。赴巴厘岛另查 Love Bali 旅游税；商业拍摄先核对签证和许可。',
    rules: lithium + '\n印尼小型无人机查 CASR 107（PM 63/2021）及空域管理 PM 37/2020。用 SIDOPI-GO 核对机体登记、遥控飞手资质和具体飞行批准；旅行者先向 DGCA 确认境外证件及申请资格。机场、受管制空域需按主管部门审批。\n'
      + '布罗莫先查公园航拍规定、预约项目及火山活动封闭公告；园区准入、航拍手续与民航空域要求分别确认。科莫多另查公园航拍许可入口及民航批准；巴厘寺庙须问场地方，仪式、野生动物和游客上方不飞。入寺三脚架、补光灯和商业摄制先询问；人物特写先征得本人同意，避开祈祷队伍和祭品。',
    emergency: '将护照与保险联系方式分开保存；出海把行程和船方联系方式留给同行。警察 110，医疗急救 119，搜救 115。',
    sources: [
      { label: '印尼移民局电子签证', url: 'https://evisa.imigrasi.go.id/' },
      { label: '巴厘岛旅游税 Love Bali', url: 'https://lovebali.baliprov.go.id/' },
      { label: '印尼交通部 CASR 107', url: 'https://peraturan.bpk.go.id/Download/343778/Permenhub%20Nomor%2063%20Tahun%202021.pdf' },
      { label: '印尼民航 SIDOPI-GO', url: 'https://imsis-djpu.kemenhub.go.id/SidopiGO/Web/' },
      { label: '布罗莫国家公园规定', url: 'https://bromotenggersemeru.id/peraturan/bromo' },
      { label: '印尼旅游局乌鲁瓦图指南', url: 'https://www.indonesia.travel/id/id/travel-ideas/pilgrimage/pura-uluwatu' },
      { label: '婆罗浮屠官方票务', url: 'https://ticket.injourneydestination.id/id/' },
      { label: '科莫多国家公园航拍许可', url: 'https://tnkomodo.ksdae.kehutanan.go.id/izin-terbang-drone/' },
      batterySource,
    ],
  },
  {
    code: 'KH', name: '柬埔寨', english: 'Cambodia', continent: '亚洲', flag: '🇰🇭',
    language: 'km', currency: 'KHR', rate: 0.0018, plug: 'A/C/G', level: 'deep', notes: '',
    cities: [
      city('暹粒', 13.3633, 103.8564, 'Asia/Phnom_Penh', 7),
      city('金边', 11.5564, 104.9282, 'Asia/Phnom_Penh', 7),
      city('西哈努克市', 10.6253, 103.5234, 'Asia/Phnom_Penh', 7),
      city('马德望', 13.0957, 103.2022, 'Asia/Phnom_Penh', 7),
      city('高龙岛', 10.6666, 103.2738, 'Asia/Phnom_Penh', 7),
    ],
    guide: '衣｜进吴哥和金边王宫穿遮肩、过膝的衣物，石阶湿滑穿有抓地力的鞋。雨季用快干衣和防水袋，古迹石面不坐、不攀。\n'
      + '食｜点鱼类阿莫克前核对鱼露、虾酱和花生；饮用封口瓶装水，泡饮及冰块先问水源。司机和向导的小费可自愿另给，先分清服务费和小费。\n'
      + '住｜暹粒约日出车时问前台能否打包早餐、提前开门；金边挑可从主路进入的酒店，高龙岛核对酒店对应码头、接船安排和夜间供电。\n'
      + '行｜市区用 PassApp 或 Grab 约车，吴哥包车明确小圈、大圈和超时价。暹粒机场和市区之间提前规划接驳，高龙岛船票核对码头及返程。市场准备小额瑞尔或平整美元，付钱前确认币种、报价和找零。',
    visa: '按护照和入境口岸核对签证、豁免或落地签适用条件。需要电子签证时从 eVisa 官网办理；另按 e-Arrival 官网时限填报电子入境卡，保存签证、入境回执与返程信息。',
    rules: lithium + '\n柬埔寨国防部要求全国无人机飞行须事先获批。携入前向海关确认设备及用途涉及的申报或入境要求。吴哥考古公园禁止游客自行飞行；确有拍摄项目，事前取得 APSARA 与国家主管机关书面许可，按获准地点、日期与空域操作。金边王宫和机场周边还须核对场地规定。\n'
      + '吴哥三脚架和专业摄制按 APSARA 许可及现场指令执行；可优先准备手持方案。拍僧侣、居民或礼拜须先问；不要触碰僧侣、佛像及浮雕，幼童肖像需监护人同意，禁拍区域把镜头收好。',
    emergency: '敏感证件避免随意交给司机；上岛提前记下住宿和船方电话。警察 117，医疗急救 119。',
    sources: [
      { label: '柬埔寨官方电子签证', url: 'https://www.evisa.gov.kh/' },
      { label: '柬埔寨电子入境卡', url: 'https://arrival.gov.kh/' },
      { label: '柬埔寨国家通讯社转述国防部指令', url: 'https://www.akp.gov.kh/post/detail/357648' },
      { label: 'APSARA 吴哥参访守则与联系入口', url: 'https://apsaraauthority.gov.kh/our-work/tourism-info/' },
      { label: 'APSARA 吴哥无人机公告', url: 'https://apsaraauthority.gov.kh/2022/02/17/%E1%9E%9F%E1%9F%81%E1%9E%85%E1%9E%80%E1%9F%92%E1%9E%8F%E1%9E%B8%E1%9E%87%E1%9E%BC%E1%9E%93%E1%9E%8A%E1%9F%86%E1%9E%8E%E1%9E%B9%E1%9E%84-%E1%9E%9F%E1%9F%92%E1%9E%8F%E1%9E%B8%E1%9E%96%E1%9E%B8-%E1%9E%A7%E1%9E%A7%E1%9E%A7-%E1%9F%A1/' },
      { label: 'Angkor Enterprise 通票与开放信息', url: 'https://www.angkorenterprise.gov.kh/en/available-tickets' },
      batterySource,
    ],
  },
  {
    code: 'TH', name: '泰国', english: 'Thailand', continent: '亚洲', flag: '🇹🇭',
    language: 'th', currency: 'THB', rate: 0.2, plug: 'A/B/C', level: 'deep', notes: '',
    cities: [
      city('曼谷', 13.7563, 100.5018, 'Asia/Bangkok', 7),
      city('清迈', 18.7883, 98.9853, 'Asia/Bangkok', 7),
      city('普吉', 7.8881, 98.3975, 'Asia/Bangkok', 7),
      city('甲米', 8.0863, 98.9063, 'Asia/Bangkok', 7),
    ],
    guide: '衣｜大皇宫穿遮肩上衣和长裤或长裙，寺院入殿按指示脱鞋；海边备轻便雨衣，清迈山上晨拍加一层。\n'
      + '食｜冬阴功和青木瓜沙拉可请店家不加辣；鱼露、虾酱、花生常作调味，过敏应把禁忌给店员看并确认能否避免交叉接触。喝封口瓶装水，冰源不明则去冰。先看账单是否含服务费，给小费可随意。\n'
      + '住｜曼谷住 BTS 或 MRT 步行可到处，跨河晨拍先核船班；清迈古城问清提前开门和接车点，甲米若住莱利，确认末班长尾船和上下船行李防水。\n'
      + '行｜Grab、Bolt 叫车比价，曼谷用 BTS SkyTrain 与 MRT 官方线路；兜售者声称景点休息时先查官网。曼谷机场换汇看净到账和手续费，市场备小面额泰铢，刷卡确认泰铢结算选项。',
    visa: '在泰国电子签证官网按护照、停留时间和拍摄用途核对签证或免签条件。按移民局 TDAC 官网规定在含抵达当日在内的三日窗口内提交电子入境卡，保存确认回执和酒店地址。',
    rules: lithium + '\n航拍先查 NBTC（无线电设备登记）和 CAAT（航空登记）。带相机的无人机按主管部门要求办理双登记；通过 CAAT UAS Portal 核对机体、飞手证书、考试与第三者责任保险要求；NBTC 核对外国申请人所需文件与时限。\n'
      + '登记后查 UAS Portal 空域和临时禁飞公告，曼谷 VT R1、机场周边、军事或国家公园区域按主管部门和园方规则另办许可。王室及宗教场所先问能否使用三脚架、闪光灯或拍摄内部，禁拍厅遵守标识。人物拍摄先询问，避开信众跪拜路线。',
    emergency: '旅游警察 1155，医疗急救 1669。把酒店地址的泰文截图留在手机，并保留保险电话。',
    sources: [
      { label: '泰国电子签证', url: 'https://www.thaievisa.go.th/' },
      { label: '泰国移民局 TDAC', url: 'https://tdac.immigration.go.th/' },
      { label: 'CAAT 无人机登记与空域文件', url: 'https://www.caat.or.th/en/qa-drone-license/' },
      { label: 'CAAT 双登记指南', url: 'https://www.caat.or.th/wp-content/uploads/2025/09/Important-things-to-know-before-using-drones-ENG.pdf' },
      { label: 'NBTC 无人机服务', url: 'https://anyregis.nbtc.go.th/' },
      { label: '曼谷大皇宫参访须知', url: 'https://www.royalgrandpalace.th/en/visit/practical-information' },
      batterySource,
    ],
  },
]

type SpotRow = [country: string, city: string, name: string, lat: number, lon: number, light: string, ticket: string, notes: string]
const angkor = '凭吴哥通票入园，官方常规一日票 37 美元。该寺开放时段以现场为准。'
const rows: SpotRow[] = [
  ['ID', '巴厘岛', '乌鲁瓦图海崖', -8.82913, 115.08506, '日落', '寺区购票，凯卡克舞演出另购票。', '从南部包车提前到，沿开放步道找海崖斜线，逆光以崖顶寺庙作剪影。器材收好，远离崖边及猴群。'],
  ['ID', '巴厘岛', '德格拉朗梯田', -8.43362, 115.28054, '清晨', '不同入口收费不同，秋千等项目另付。', '从乌布北上，入口开放后沿步道拍对岸田埂，侧光突出稻田层次。遇农作先征得同意。'],
  ['ID', '庞越', '布罗莫观景点', -7.9037, 112.9521, '日出', '提前查国家公园在线票和路况，吉普另付。', '坐吉普到 Penanjakan 1，天亮前抵达。用中长焦把布罗莫、巴托克与远峰压进同一画面。'],
  ['ID', '日惹', '婆罗浮屠', -7.6079, 110.2038, '上午', '园区票和登塔产品分别核对，查时段与配额。', '从日惹包车往马格朗，沿开放路径寻找浮屠重复线条。以入场票实际时段安排光线。'],
  ['ID', '拉布安巴焦', '帕达尔岛南观景台', -8.67833, 119.55598, '早晨', '科莫多国家公园门票与船费分列，订船前核对包含项。', '从拉布安巴焦乘获准船只上岛，沿开放台阶走到南侧观景点，用广角纳入三湾；光照强，携水。'],
  ['ID', '巴厘岛', '萨努尔海滩', -8.69382, 115.26660, '日出', '公共海滨步道通常免费，停车和服务另付。', '从萨努尔海滨步道往 Pantai Karang，在岸上用亭子或停泊船只作前景；先看潮位。'],
  ['KH', '暹粒', '吴哥窟', 13.41250, 103.86667, '日出', angkor, '提前买票，跟司机约西门。在西轴北侧水池找塔影与倒影，随季节和水位换位置。'],
  ['KH', '暹粒', '巴戎寺', 13.44130, 103.85890, '早晨', angkor, '从吴哥通王城南门入，按开放动线选修复围栏外视角，用中长焦压出多层石雕面孔。'],
  ['KH', '暹粒', '塔布笼寺', 13.43500, 103.88917, '清晨', angkor, '小圈突突车到开放入口，清晨人少，沿护栏内人行道拍树根和石墙的细节。'],
  ['KH', '暹粒', '巴肯山', 13.42418, 103.85601, '日落', angkor, '从山脚走指定步道，山顶限流宜提前到；日落可拍林海层次，长焦取远处塔尖。'],
  ['KH', '金边', '金边王宫', 11.56361, 104.93139, '上午', '开放时段现场购票，皇家活动可能影响开放。', '沿河滨步行到入口，先在外广场拍屋脊和行人，再按开放范围入内，留意殿内禁拍提示。'],
  ['KH', '高龙岛', '高龙岛海滩', 10.68303, 103.29380, '晨光', '公共岸线通常无需门票，快船及度假区设施可能收费。', '目的地选 Long Set Pier，步行沿东南岸。用湿沙、系船绳和近岸浅浪引导视线，查当日潮位。'],
  ['TH', '曼谷', '郑王庙', 13.74361, 100.48889, '日落／蓝调', '寺区入内购票，河对岸公共观景处通常免票。', '日落从东岸 Tha Tien 一带取景，避开封闭栈桥和私域；把过河船作为画面前景。'],
  ['TH', '曼谷', '大皇宫', 13.75000, 100.49139, '上午', '外籍游客购大皇宫与玉佛寺联票，查官网当日开放。', 'MRT Sanam Chai 站步行前往，开门先拍外院金顶与回廊，室内依标识收起相机。'],
  ['TH', '清迈', '清迈古城', 18.78694, 98.98639, '上午', '古城街道免费，柴迪隆寺入口另收门票。', '坐双条车到柴迪隆寺，沿可走步道用残塔砖纹和金色饰带做冷暖对比。'],
  ['TH', '清迈', '素贴山', 18.80477, 98.92158, '清晨', '双龙寺入口按游客票务收费，缆车票另查。', '从清迈大学附近坐双条车，到寺门沿开放阶梯拍龙身透视，金塔避开香客主通道。'],
  ['TH', '普吉', '普吉老城', 7.88470, 98.39084, '晨光', '他朗路公共街道免费，博物馆和店内取景另问。', '从市区步行到 Thalang Road，沿骑楼拍彩色窗框，用早晨街道影子建立纵深。'],
  ['TH', '甲米', '莱利海滩', 8.01224, 98.83751, '日落', '莱利西海滩一般免门票，长尾船按码头和时段收费。', '从奥南坐长尾船到西滩，订好返航再拍日落，用石灰岩崖壁与船只形成画面两侧。'],
]
export const seedSpots: Spot[] = rows.map(([country, cityName, name, lat, lon, light, ticket, notes], index) => ({
  country, city: cityName, name, lat, lon, light, ticket, notes, done: false, syncId: 'spot-seed-' + index, updatedAt: 0,
}))
