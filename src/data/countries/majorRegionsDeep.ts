import type { City, Country } from '../../types'
import { globalCountries } from './globalCountries'

const city = (name: string, lat: number, lon: number, timeZone: string): City => ({ name, lat, lon, timeZone })
const link = (label: string, url: string) => ({ label, url })
const schengen = '按护照和主要目的地查申根签证。短期停留通常按申根全区任意 180 天内合计不超过 90 天计算，同时遵守签证注明的天数及入境次数。'
const euVisa = link('申根停留计算器', 'https://home-affairs.ec.europa.eu/policies/schengen/schengen-visas/short-stay-calculator_en')
const easa = link('EASA 境外飞手指南', 'https://www.easa.europa.eu/en/faq/116519')
const registration = '来自 EASA 区外，使用带相机的非玩具无人机，即使不足 250 克通常也须在首个计划飞行的成员国登记运营人。已有有效的成员国登记无需重复注册，另按机型和类别核查培训要求。'

// 复用原库的币种、插头和语言，保留原始占位值供迁移比对。
type Profile = Required<Pick<Country, 'cities' | 'guide' | 'visa' | 'rules' | 'emergency' | 'sources'>> & { language?: string }
const batteries = link('IATA 锂电池携带指南', 'https://www.iata.org/contentassets/6fea26dd84d24b26a7a1fd5788561d6e/passengers_travelling_with_lithium_batteries.pdf')
function profile(code: string, data: Profile): Country {
  const base = globalCountries.find(country => country.code === code)
  if (!base) throw new Error('缺少国家基础资料 ' + code)
  return { ...base, ...data, level: 'deep' }
}

export const majorRegionsDeep = [
  profile('JP', {
    cities: [
      city('东京', 35.6812, 139.7671, 'Asia/Tokyo'), city('京都', 35.0116, 135.7681, 'Asia/Tokyo'),
      city('大阪', 34.6937, 135.5023, 'Asia/Tokyo'), city('札幌', 43.0618, 141.3545, 'Asia/Tokyo'),
      city('河口湖', 35.4982, 138.7689, 'Asia/Tokyo'),
    ],
    guide: '衣｜京都寺院常要脱鞋，穿便于穿脱的鞋并备干净袜子。北海道冬拍用防滑鞋、薄内手套，进暖房前把冷相机装袋回温。\n'
      + '食｜东京车站买便当要预留排队时间。大阪点章鱼烧先问酱料，素食者注意乌冬汤底常有柴鱼。清早去河口湖，前夜备好早餐和饮水。\n'
      + '住｜东京选靠近首班车站口的住处，核对有电梯的出口。拍富士山倒影可住河口湖北岸，提前约好清晨用车，确认旅馆门禁。\n'
      + '行｜城市通勤用 Suica 或 ICOCA，长途特急另查车票和指定席。京都公交挤，背大包尽量坐地铁。去河口湖先订往返车票并核对末班车。',
    visa: '持中国普通护照赴日旅游，按居住地查日本使领馆受理范围、签证类型和递交方式。Visit Japan Web 可预填入境与海关资料，仍须备好有效旅行证件。受雇摄制另核入境资格。',
    rules: '日本国土交通省规定机身含电池达到 100 克（100g）须注册。通过 DIPS 2.0 办理，标注登记号并按规定启用 Remote ID，豁免条件见官网。DID 人口密集区、机场周边等受限空域未经许可不得飞行。\n京都祇园留意私巷禁入和禁拍标志，不跟拍艺伎、舞伎。寺庙殿内、佛像及三脚架按现场标识，拍摄仪式先征得许可。',
    emergency: '报警 110，消防、救护 119。报出附近车站、出口编号或建筑名称。',
    sources: [link('日本外务省签证', 'https://www.mofa.go.jp/j_info/visit/visa/'), link('国土交通省与 DIPS', 'https://www.mlit.go.jp/koku/info/en/'),
      link('飞行许可', 'https://www.mlit.go.jp/koku/permitapproval/en/'), link('京都拍摄礼仪', 'https://kyoto.travel/en/responsible-travel/')],
  }),
  profile('KR', {
    cities: [city('首尔', 37.5665, 126.978, 'Asia/Seoul'), city('济州岛', 33.4996, 126.5312, 'Asia/Seoul'), city('釜山', 35.1796, 129.0756, 'Asia/Seoul')],
    guide: '衣｜首尔冬季夜拍备防风外套和可触屏手套。济州岛阵雨、海风多，带帽雨衣比伞方便，釜山坡道宜穿防滑鞋。\n'
      + '食｜烤肉先问最低点单份数，汤饭的辣酱可请店家另放。泡菜可能含鱼露或虾酱，有忌口先指读确认。市场摊位备小额韩元。\n'
      + '住｜首尔按末班地铁选换乘站附近，留存韩文地址。釜山住广安里便于收夜景，济州岛拍日出可住城山一带，确认早班接送。\n'
      + '行｜用 Naver Map 或 KakaoMap 搜韩文地名并保存站牌。公交地铁可刷 T-money，上下车记得刷卡。WOWPASS 的消费余额和交通余额分开管理。',
    visa: '在韩国签证门户按国籍、停留时间与目的查询。济州岛直入政策有路线限制，若经首尔转机或继续前往釜山，应另核韩国本土入境条件。',
    rules: '首尔 P-73 为严格禁飞区，未经批准禁止飞行，范围会调整。按韩国国土交通部（MOLIT）规定在 Drone One Stop 核查空域、机体申报与操纵资格，分别确认飞行批准和航拍申请。\n济州机场周边也有限制。宫殿内布灯、架脚架或商业拍摄须先问管理方，街头人物近景先取得同意。',
    emergency: '报警 112，消防、急救 119。保存住宿的韩文道路名地址以便报位。',
    sources: [link('韩国签证门户', 'https://www.visa.go.kr/'), link('Drone One Stop', 'https://drone.onestop.go.kr/'), link('首尔 P-73 公告', 'https://news.seoul.go.kr/gov/archives/544982')],
  }),
  profile('US', {
    cities: [city('纽约', 40.7128, -74.006, 'America/New_York'), city('旧金山', 37.7749, -122.4194, 'America/Los_Angeles'),
      city('洛杉矶', 34.0522, -118.2437, 'America/Los_Angeles'), city('拉斯维加斯', 36.1699, -115.1398, 'America/Los_Angeles'),
      city('大峡谷', 36.0544, -112.1401, 'America/Phoenix')],
    guide: '衣｜旧金山桥边雾冷，备一层防风衣。拉斯维加斯到大峡谷南缘海拔变化大，清晨拍摄带保暖层，白天备遮阳帽。\n'
      + '食｜菜单常标税前价。桌边服务通常另给小费，先看账单有无 gratuity 或 service charge。进峡谷前补足水和路餐，核对园内餐厅营业时间。\n'
      + '住｜治安随街区和时段变化，订房前查当地警局分区信息及夜间回程。车里不留摄影包。拉斯维加斯比价要算进度假村费和停车费。\n'
      + '行｜纽约优先地铁，洛杉矶自驾多留堵车时间。租车逐项核对碰撞损失豁免、第三者责任险、免赔额和跨州条款。峡谷南缘与内华达州夏令时规则不同。',
    visa: 'ESTA 适用于符合免签计划条件的旅客。持中国护照及十年有效 B1、B2 或 B1/B2 签证者出发前核查 EVUS 登记状态。新闻采访、受委托摄制另向领馆确认签证类别。',
    rules: '纯娱乐飞行须通过 FAA 的 TRUST 测试并随身携带证明。娱乐机达到 250 克须向 FAA 注册，需注册的机体还应核对 Remote ID 要求，进入受控空域前先取得授权。境外注册机另查识别通知，非娱乐任务核对 Part 107。\n全美国家公园管理局（NPS）辖区通常禁止游客从园内陆地或水域起降、操控无人机，特殊许可除外。大峡谷按禁飞安排地面拍摄，另查当地空域限制。',
    emergency: '紧急报警、消防、急救拨 911。公路上报告路号、方向及最近的里程标。',
    sources: [link('EVUS', 'https://www.evus.gov/'), link('ESTA', 'https://esta.cbp.dhs.gov/'), link('FAA 娱乐飞行', 'https://www.faa.gov/uas/recreational_flyers'),
      link('FAA 注册', 'https://www.faa.gov/uas/getting_started/register_drone'), link('国家公园航拍限制', 'https://www.nps.gov/orgs/aviationprogram/uncrewed-aircraft-systems.htm')],
  }),
  profile('GB', {
    cities: [city('伦敦', 51.5074, -0.1278, 'Europe/London'), city('爱丁堡', 55.9533, -3.1883, 'Europe/London'), city('天空岛', 57.4125, -6.196, 'Europe/London')],
    guide: '衣｜苏格兰高地风雨多，穿带帽防水外层和防水靴。天空岛备两块镜布轮换，雨后先擦干包面再换镜头。\n'
      + '食｜伦敦餐厅先看是否已计服务费。高地酒馆厨房可能比酒吧早收，日落拍摄前先确认晚餐时间并备路餐。\n'
      + '住｜爱丁堡老城石梯多，订房先问电梯和车辆落客点。天空岛以波特里为补给点，旺季提前订房并确认晚到取钥匙方式。\n'
      + '行｜伦敦地铁用 Oyster 或 Contactless，进出站用同一张卡或同一设备。英国靠左行驶，高地单车道在会车处让行，不占用会车处停车拍照。',
    visa: '英国有独立入境要求。按护照和活动查询访客签证或 ETA，另核转机安排。受邀拍摄准备邀请函、工作内容和器材清单。',
    rules: '按英国 CAA 开放类规定，100 克起需 Flyer ID。100 克至不足 250 克带相机的机型还需 Operator ID，250 克起通常两者都要。核对机型等级、运营人编号标注与飞行限制区。\n伦敦市区先查空域与场地许可。天空岛悬崖附近遵守保护区和鸟类繁殖期限制，地面也不要越过围栏。',
    emergency: '紧急情况拨 999 或 112。高地遇险报最近步道名和定位坐标。',
    sources: [link('英国入境查询', 'https://www.gov.uk/check-uk-visa'), link('CAA 注册与考试', 'https://www.caa.co.uk/drones/open-category/getting-started-with-drones-and-model-aircraft/registering-to-fly-drones-and-model-aircraft/'), link('伦敦交通局', 'https://tfl.gov.uk/')],
  }),
  profile('FR', {
    cities: [city('巴黎', 48.8566, 2.3522, 'Europe/Paris'), city('尼斯', 43.7102, 7.262, 'Europe/Paris'),
      city('普罗旺斯', 43.836, 5.984, 'Europe/Paris'), city('霞慕尼', 45.9237, 6.8694, 'Europe/Paris')],
    guide: '衣｜巴黎街拍穿适合石板路的鞋。普罗旺斯夏日备宽檐帽，霞慕尼上山前按山顶预报加保暖层，带防紫外线眼镜。\n'
      + '食｜进餐厅先打招呼并等候带位，午晚餐之间可能停灶。想喝自来水可点 une carafe d’eau，核对账单的 service compris。\n'
      + '住｜巴黎优先选夜间可直达的街区，地铁和露台防盗，背包放在视线内。符合退税条件的购物当场索单，离开欧盟前按海关指引验单，托运行李里的商品先备查。\n'
      + '行｜巴黎用 Navigo 前核对票种、有效日期及机场线路。尼斯沿海可坐区域列车，普罗旺斯乡间先找合法停车点，不踩入作物或私田。',
    visa: schengen + ' 通过 France-Visas 确认住宿、保险及行程材料，赴海外领地另查适用范围。',
    rules: registration + ' 在法国办理时查 AlphaTango 和官方地理限制图。巴黎市区对游客无人机禁飞，开放类休闲飞行不得飞越城镇公共空间。\n埃菲尔铁塔夜景灯光受版权保护，个人纪念与专业使用有别，专业使用夜间亮灯影像应预先联系运营方取得授权。',
    emergency: '紧急情况拨 112。报出街道、门牌和所在区，山地同时提供坐标。',
    sources: [link('France-Visas', 'https://france-visas.gouv.fr/'), euVisa, easa, link('AlphaTango', 'https://alphatango.aviation-civile.gouv.fr/'),
      link('法国民航开放类指南', 'https://www.ecologie.gouv.fr/sites/default/files/documents/Guide_categorie_Ouverte.pdf'), link('铁塔影像授权', 'https://www.toureiffel.paris/en/business/use-image-of-eiffel-tower')],
  }),
  profile('IT', {
    cities: [city('罗马', 41.9028, 12.4964, 'Europe/Rome'), city('佛罗伦萨', 43.7696, 11.2558, 'Europe/Rome'),
      city('威尼斯', 45.4408, 12.3155, 'Europe/Rome'), city('奥蒂塞伊', 46.5743, 11.671, 'Europe/Rome')],
    guide: '衣｜罗马教堂备遮肩过膝衣物，威尼斯石桥潮湿时穿防滑鞋。多洛米蒂山脊日出前风冷，带薄羽绒和防雨罩。\n'
      + '食｜先看菜单上的 Coperto（按人收取的餐桌费），再核对是否含服务费。咖啡在吧台喝和入座可能不同价，山屋留意厨房关门时间。\n'
      + '住｜威尼斯按码头到酒店需要过几座桥选房。奥蒂塞伊先问缆车季节、首末班和停车安排，日出前无法乘缆车时改拍谷底。\n'
      + '行｜区域火车纸票按票面要求在上车前打票，电子票核对车次和生效规则。罗马、佛罗伦萨老城设 ZTL 限行区，未获许可别驶入，住区内先让酒店确认车牌授权。',
    visa: schengen + ' 在意大利签证门户按居住地查受理领馆，跨国自驾随身备妥租约和住宿证明。',
    rules: registration + ' 按 ENAC 要求在 D-Flight 核对运营人注册、识别码、责任保险和地理区限飞条件。\n罗马斗兽场等古迹周边有禁飞或限飞区，未确认许可前按禁飞处理。考古园区、教堂内的三脚架、闪光灯和商业摄制分别询问场方。',
    emergency: '紧急情况拨 112。在山区报告步道编号、缆车站名或最近山屋。',
    sources: [link('意大利签证门户', 'https://vistoperitalia.esteri.it/'), euVisa, easa, link('ENAC 开放类要求', 'https://www.enac.gov.it/sicurezza-aerea/droni/categoria-aperta-open-category/requisiti-generali-per-operare-nella/'), link('D-Flight', 'https://www.d-flight.it/web-app/')],
  }),
  profile('CH', {
    cities: [city('苏黎世', 47.3769, 8.5417, 'Europe/Zurich'), city('因特拉肯', 46.6863, 7.8632, 'Europe/Zurich'),
      city('格林德瓦', 46.6242, 8.0414, 'Europe/Zurich'), city('采尔马特', 46.0207, 7.7491, 'Europe/Zurich'), city('卢塞恩', 47.0502, 8.3093, 'Europe/Zurich')],
    guide: '衣｜高海拔山站与湖区温差大，按内层排汗、中层保暖、外层防风搭配。雪地带墨镜，备用电池放贴身内袋。\n'
      + '食｜在 Coop 或 Migros 超市补给面包、水果和饮水，查好周日营业时间。清晨上山前一晚备好早餐，山顶餐饮按瑞郎估算。\n'
      + '住｜因特拉肯东站方便换乘，拍艾格峰晨光可前移到格林德瓦。采尔马特优先选能步行到登山铁路的住处，先问行李接送。\n'
      + '行｜SBB 查站台、换乘和施工信息。逐段比较 Swiss Travel Pass 与单买票的费用，山地铁路和缆车有的仅打折。自驾去采尔马特通常在塔什换火车。',
    visa: schengen + ' 瑞士加入申根但有独立海关，跨境携带专业器材时另查临时进口和申报要求。',
    rules: registration + ' 向瑞士联邦民航局 FOCA 核对登记、保险和无人机地图，另查临时空域通告。\n联邦野生动物保护地等自然保护区存在禁飞规定，州和地方还可另设限制。避开救援直升机和滑翔伞活动，山站架设设备先问运营方。',
    emergency: '紧急情况拨 112。报山站名、步道方向与海拔，尽可能提供坐标。',
    sources: [link('瑞士移民局', 'https://www.sem.admin.ch/sem/en/home/themen/einreise.html'), euVisa, easa, link('FOCA 空域与保护区', 'https://www.bazl.admin.ch/en/geographical-flight-restrictions'), link('SBB', 'https://www.sbb.ch/')],
  }),
  profile('IS', {
    cities: [city('雷克雅未克', 64.1466, -21.9426, 'Atlantic/Reykjavik'), city('维克镇', 63.4186, -19.006, 'Atlantic/Reykjavik'),
      city('杰古沙龙冰河湖', 64.048, -16.179, 'Atlantic/Reykjavik')],
    guide: '衣｜海岸风大，穿防水外套、雨裤和防滑靴。瀑布水雾会很快打湿镜片，备吸水布，雨中尽量不换镜头。\n'
      + '食｜多数商家支持无现金支付，自助油站提前确认银行卡密码和预授权。南岸长途出发前补齐路餐和燃油，查好下一处补给点。\n'
      + '住｜从维克镇到冰河湖可分段住宿，给恶劣天气留一晚机动时间。偏远民宿提前保存路线和入住说明，确认是否提供晚餐。\n'
      + '行｜每日查 SafeTravel.is 和路况。内陆 F 路仅在开放时按路段要求用合规四驱车，核对租约涉水限制。强风开门要抓牢，确认车门风损是否承保。勿在公路上停车追极光。',
    visa: schengen + ' 冰岛经其他申根国转机时，预留首次入境检查时间。带齐南岸住宿订单、租车和返程资料。',
    rules: registration + ' 冰岛交通管理局（ICETRA）公布本国飞行规则，另查机场、保护地和季节限制。\n瀑布、黑沙滩和国家公园以禁飞标牌、园区分区及临时通告为准。杰古沙龙冰河湖先查瓦特纳冰川国家公园规定，勿惊扰海豹与筑巢鸟群。',
    emergency: '紧急救援拨 112。提供道路编号、行驶方向和定位，出发前把路线留给联系人。',
    sources: [link('冰岛签证', 'https://island.is/en/get-a-visa'), euVisa, easa, link('ICETRA 飞行规则', 'https://island.is/en/drone-rules'),
      link('瓦特纳冰川国家公园', 'https://www.vatnajokulsthjodgardur.is/en/thenationalpark/drone-rules'), link('SafeTravel', 'https://safetravel.is/'), link('道路状况', 'https://umferdin.is/en')],
  }),
  profile('TR', {
    cities: [
      { name: '伊斯坦布尔', lat: 41.01, lon: 28.98, timeZone: 'Europe/Istanbul', utcOffset: 3 },
      { name: '格雷梅（卡帕多奇亚）', lat: 38.6431, lon: 34.8289, timeZone: 'Europe/Istanbul', utcOffset: 3 },
      { name: '棉花堡', lat: 37.9164, lon: 29.1187, timeZone: 'Europe/Istanbul', utcOffset: 3 },
      { name: '费特希耶', lat: 36.621, lon: 29.1164, timeZone: 'Europe/Istanbul', utcOffset: 3 },
    ],
    guide: '衣｜清真寺内脱鞋，遮肩过膝，女士备头巾。卡帕多奇亚清晨与午后温差大，分层穿衣。棉花堡石灰华开放步道须赤脚，带鞋袋。\n'
      + '食｜先看明码标价的菜单，问清烤鱼按份还是按重量计价，确认桌上小菜和服务费是否另收。里拉随换随用，留小额现金。\n'
      + '住｜格雷梅订洞穴酒店先问露台清晨能否进入、是否遮挡山谷。费特希耶出海前核对集合码头与接送范围。\n'
      + '行｜伊斯坦布尔用 Istanbulkart 搭乘公交、地铁和渡轮。通过 BiTaksi 或 Uber 叫出租车，上车确认打表。核对 IST / SAW 双机场代码，跨城转机留足时间。',
    visa: '通过土耳其官方电子签入口 e-Visa 按护照签发国、证件类型和出行日期核查免签或签证政策、护照有效期及附加条件。受雇摄制另向使领馆核实入境资格。',
    rules: '境外携带无人机入境审批严格，出发前向海关核实机型与入境文件，未获所需批准可能被海关暂扣。另查土耳其民航局 SHGM 的 IHA 系统，按外籍飞手流程申请飞行许可。未经明确批准，卡帕多奇亚热气球空域和伊斯坦布尔市区按禁飞处理。\n清真寺内不用闪光灯和三脚架，礼拜时暂停拍摄，拍人先征得同意。博物馆通票不含专业拍摄许可。',
    emergency: '报警、消防和急救拨 112。报出城市、街道及附近地标。',
    sources: [link('土耳其 e-Visa', 'https://www.evisa.gov.tr/en/'), link('SHGM IHA', 'https://iha.shgm.gov.tr/public/index?language=2'),
      link('SHGM 无人机入境', 'https://web.shgm.gov.tr/en/s/2227-importation-of-unmanned-aerial-vehicle'), link('Müze 博物馆通票', 'https://muze.gov.tr/'), batteries],
  }),
  profile('GR', {
    language: 'el',
    cities: [
      { name: '雅典', lat: 37.98, lon: 23.73, timeZone: 'Europe/Athens', utcOffset: 2 },
      { name: '圣托里尼（伊亚）', lat: 36.4618, lon: 25.3753, timeZone: 'Europe/Athens', utcOffset: 2 },
      { name: '米科诺斯', lat: 37.4467, lon: 25.3289, timeZone: 'Europe/Athens', utcOffset: 2 },
      { name: '迈泰奥拉（卡兰巴卡）', lat: 39.7062, lon: 21.6268, timeZone: 'Europe/Athens', utcOffset: 2 },
    ],
    guide: '衣｜爱琴海反光强、海风大，带墨镜、防风外套和偏振镜。雅典卫城石面光滑，穿防滑鞋。迈泰奥拉修道院遮肩，男士穿长裤，女士备过膝长裙。\n'
      + '食｜海岛餐厅点鲜鱼先确认菜单按份、每百克还是每公斤标价，请店员称重并写下总价再下单。\n'
      + '住｜圣托里尼悬崖酒店常有长段台阶，车辆只能抵达路口。提前约好接应点，问清行李搬运费，摄影包随身带。\n'
      + '行｜雅典地铁上下车时防扒，背包移到胸前。跳岛船班可能因强风停航，出发前查船公司通知，返程航班前留一个机动日。',
    visa: schengen + ' 核查护照有效期、旅行医疗保险覆盖范围，随身备好住宿订单、岛间交通凭证与返程机票。',
    rules: registration + ' 按 EASA 欧盟规则确认是否须完成 A1/A3 培训与考试。希腊民航局 HCAA 要求每次飞行前查 DAGR 空域限制。未经主管部门明确许可，雅典卫城、其他考古遗址和迈泰奥拉修道院区域严禁飞无人机。\n考古遗址通常禁止自行架设三脚架，商业拍摄及专业器材须事先申请许可。修道院内看禁拍标志，尊重礼仪。',
    emergency: '紧急求助拨 112。海岛上说明岛名、村镇和最近可通车的路口。',
    sources: [euVisa, easa, link('HCAA 飞行规定', 'https://hcaa.gov.gr/en/where-you-are-allowed-fly-uas-greece'),
      link('DAGR 空域地图', 'https://dagr.hasp.gov.gr/#map_page'), link('希腊官方考古票务', 'https://hhticket.gr/'), batteries],
  }),
]
