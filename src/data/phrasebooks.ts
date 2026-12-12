import type { Phrase } from '../types'

export const phraseCategories = ['点餐忌口', '问路交通', '拍摄沟通', '住宿应急', '自定义']
const [food, transit, photo, help] = phraseCategories
type PhraseRow = [category: string, zh: string, id: [string, string], km: [string, string], th: [string, string]]

// 发音为便于对照朗读的近似转写，指读时以当地原文为准。
const rows: PhraseRow[] = [
  [food, '你好', ['Halo.', 'HA-lo'], ['សួស្តី។', 'suos-dei'], ['สวัสดี', 'sa-wat-dii']],
  [food, '谢谢', ['Terima kasih.', 'te-RI-ma KA-sih'], ['អរគុណ។', 'aw-kun'], ['ขอบคุณ', 'khop khun']],
  [food, '不要辣', ['Jangan pedas, ya.', 'JA-ngan PE-das ya'], ['សូមកុំដាក់ម្ទេស។', 'soom kom dak mtes'], ['ขอแบบไม่เผ็ด', 'kho baep mai phet']],
  [food, '我不吃花生', ['Saya tidak makan kacang tanah.', 'SA-ya TI-dak MA-kan KA-chang TA-nah'], ['ខ្ញុំមិនញ៉ាំសណ្តែកដីទេ។', 'khnyom min nham sandaek dei te'], ['ฉันไม่กินถั่วลิสง', 'chan mai kin thua li-song']],
  [food, '请给我水', ['Minta air putih, ya.', 'MIN-ta A-ir PU-tih ya'], ['សុំទឹកសុទ្ធមួយដប។', 'som tuk sot muoy dop'], ['ขอน้ำเปล่าหนึ่งขวด', 'kho nam plao nueng khuat']],
  [food, '请不要加冰', ['Tolong jangan pakai es.', 'TO-long JA-ngan PA-kai es'], ['សូមកុំដាក់ទឹកកក។', 'soom kom dak tuk kak'], ['ไม่ใส่น้ำแข็งนะ', 'mai sai nam khaeng na']],
  [transit, '多少钱', ['Berapa harganya?', 'be-RA-pa har-GA-nya'], ['តើថ្លៃប៉ុន្មាន?', 'tae thlai pon-man'], ['ราคาเท่าไหร่', 'ra-kha thao-rai']],
  [transit, '请带我去这里', ['Tolong antar saya ke sini.', 'TO-long AN-tar SA-ya ke SI-ni'], ['សូមជូនខ្ញុំទៅទីនេះ។', 'soom joon khnyom tov ti nih'], ['ช่วยพาไปที่นี่หน่อย', 'chuai pha pai thi ni noi']],
  [transit, '洗手间在哪里', ['Toiletnya di mana?', 'TOI-let-nya di MA-na'], ['បង្គន់នៅឯណា?', 'bang-kon nov ae na'], ['ห้องน้ำอยู่ที่ไหน', 'hong nam yu thi nai']],
  [transit, '请停车', ['Tolong berhenti di sini.', 'TO-long ber-HEN-ti di SI-ni'], ['សូមឈប់នៅទីនេះ។', 'soom chhop nov ti nih'], ['จอดตรงนี้ได้เลย', 'chot trong ni dai loei']],
  [photo, '可以拍照吗', ['Boleh saya foto di sini?', 'BO-leh SA-ya FO-to di SI-ni'], ['តើខ្ញុំអាចថតរូបនៅទីនេះបានទេ?', 'tae khnyom ach thot rup nov ti nih ban te'], ['ถ่ายรูปตรงนี้ได้ไหม', 'thai rup trong ni dai mai']],
  [photo, '我可以给您拍张照片吗', ['Boleh saya memotret Anda?', 'BO-leh SA-ya me-MO-tret AN-da'], ['តើខ្ញុំអាចថតរូបអ្នកបានទេ?', 'tae khnyom ach thot rup neak ban te'], ['ขอถ่ายรูปคุณได้ไหม', 'kho thai rup khun dai mai']],
  [photo, '这里可以用三脚架吗', ['Boleh pakai tripod di sini?', 'BO-leh PA-kai TRI-pod di SI-ni'], ['តើខ្ញុំអាចប្រើជើងកាមេរ៉ានៅទីនេះបានទេ?', 'tae khnyom ach prae cheung kamera nov ti nih ban te'], ['ใช้ขาตั้งกล้องตรงนี้ได้ไหม', 'chai kha tang klong trong ni dai mai']],
  [help, '我有预订', ['Saya sudah pesan kamar.', 'SA-ya SU-dah PE-san KA-mar'], ['ខ្ញុំបានកក់បន្ទប់រួចហើយ។', 'khnyom ban kak bantop ruoch haey'], ['จองห้องพักไว้แล้ว', 'chong hong phak wai laeo']],
  [help, '可以帮我叫辆车吗', ['Bisa tolong panggilkan taksi?', 'BI-sa TO-long PANG-gil-kan TAK-si'], ['តើអ្នកអាចជួយហៅតាក់ស៊ីឱ្យខ្ញុំបានទេ?', 'tae neak ach chuoy hav tak-si aoy khnyom ban te'], ['ช่วยเรียกแท็กซี่ให้หน่อยได้ไหม', 'chuai riak thaek-si hai noi dai mai']],
  [help, '请帮帮我', ['Tolong bantu saya.', 'TO-long BAN-tu SA-ya'], ['សូមជួយខ្ញុំផង។', 'soom chuoy khnyom phong'], ['ช่วยด้วย', 'chuai duai']],
  [help, '我需要医生', ['Saya perlu dokter.', 'SA-ya PER-lu DOK-ter'], ['ខ្ញុំត្រូវការគ្រូពេទ្យ។', 'khnyom trov ka kru pet'], ['ต้องการพบหมอ', 'tong kan phop mo']],
]
const locales = [['ID', 'id'], ['KH', 'km'], ['TH', 'th']] as const
export const southeastPhrases: Phrase[] = rows.flatMap(([category, zh, ...local], index) =>
  locales.map(([country, language], langIndex) => ({
    country, language, category, zh, text: local[langIndex][0], pronunciation: local[langIndex][1],
    favorite: false, syncId: 'phrase-seed-' + country + '-' + index, updatedAt: 0,
  })))

type LocalRow = [key: string, category: string, zh: string, text: string, pronunciation: string]
function cards(country: string, language: string, lines: LocalRow[]): Phrase[] {
  return lines.map(([key, category, zh, text, pronunciation]) => ({
    country, language, category, zh, text, pronunciation, favorite: false,
    syncId: 'phrase-seed-' + country + '-' + key, updatedAt: 0,
  }))
}

const english: LocalRow[] = [
  ['photo', photo, '可以拍照吗', 'May I take photos here?', 'may eye tayk FOH-tohz heer'],
  ['portrait', photo, '我可以给您拍张照片吗', 'May I take your portrait?', 'may eye tayk yor POR-trit'],
  ['tripod', photo, '这里可以用三脚架吗', 'Can I use a tripod here?', 'kan eye yooz a TRY-pod heer'],
  ['flash', photo, '我会关闭闪光灯', 'I’ll turn off the flash.', 'ile turn off thuh flash'],
  ['menu', food, '请给我菜单', 'Could I see the menu, please?', 'kud eye see thuh MEN-yoo pleez'],
  ['nuts', food, '这道菜含花生吗', 'Does this contain peanuts?', 'duz this kuhn-TAYN PEE-nuts'],
  ['water', food, '请给我水', 'Water, please.', 'WAW-ter pleez'],
  ['bill', food, '请结账', 'Could I have the bill, please?', 'kud eye hav thuh bil pleez'],
  ['last', transit, '末班车是几点', 'When is the last bus?', 'wen iz thuh last bus'],
  ['bag', help, '可以寄存行李吗', 'Can I leave my bags here?', 'kan eye leev my bagz heer'],
]

export const majorPhrases = [
  ...cards('JP', 'ja', [
    ['photo', photo, '可以拍照吗', 'ここで写真を撮ってもいいですか？', 'Koko de shashin o totte mo ii desu ka'],
    ['portrait', photo, '我可以给您拍张照片吗', 'お写真を撮らせていただけますか？', 'Oshashin o torasete itadakemasu ka'],
    ['tripod', photo, '这里可以用三脚架吗', '三脚を使ってもいいですか？', 'Sankyaku o tsukatte mo ii desu ka'],
    ['flash', photo, '我会关闭闪光灯', 'フラッシュは使いません。', 'Furasshu wa tsukaimasen'],
    ['menu', food, '请给我菜单', 'メニューをお願いします。', 'Menyū o onegai shimasu'],
    ['water', food, '请给我水', 'お水をください。', 'Omizu o kudasai'],
    ['bill', food, '请结账', 'お会計をお願いします。', 'Okaikei o onegai shimasu'],
    ['last', transit, '末班电车是几点', '終電は何時ですか？', 'Shūden wa nanji desu ka'],
    ['here', transit, '请带我去这里', 'ここまでお願いします。', 'Koko made onegai shimasu'],
    ['bag', help, '可以寄存行李吗', '荷物を預けてもいいですか？', 'Nimotsu o azukete mo ii desu ka'],
    ['thanks', help, '谢谢', 'ありがとうございます。', 'Arigatō gozaimasu'],
  ]),
  ...cards('KR', 'ko', [
    ['photo', photo, '可以拍照吗', '여기서 사진을 찍어도 될까요?', 'Yeogiseo sajineul jjigeodo doelkkayo'],
    ['portrait', photo, '我可以给您拍张照片吗', '사진 한 장 찍어 드려도 될까요?', 'Sajin han jang jjigeo deuryeodo doelkkayo'],
    ['tripod', photo, '这里可以用三脚架吗', '여기서 삼각대를 써도 될까요?', 'Yeogiseo samgakdaereul sseodo doelkkayo'],
    ['flash', photo, '我会关闭闪光灯', '플래시는 끌게요.', 'Peullaesineun kkeulgeyo'],
    ['mild', food, '不要辣', '맵지 않게 해 주세요.', 'Maepji anke hae juseyo'],
    ['water', food, '请给我水', '물 주세요.', 'Mul juseyo'],
    ['bill', food, '请结账', '계산해 주세요.', 'Gyesanhae juseyo'],
    ['last', transit, '末班车是几点', '막차가 몇 시예요?', 'Makchaga myeot siyeyo'],
    ['here', transit, '请带我去这里', '여기로 가 주세요.', 'Yeogiro ga juseyo'],
    ['bag', help, '可以寄存行李吗', '짐을 맡겨도 될까요?', 'Jimeul matgyeodo doelkkayo'],
    ['thanks', help, '谢谢', '감사합니다.', 'Gamsahamnida'],
  ]),
  ...['US', 'GB', 'IS'].flatMap(country => cards(country, 'en', english)),
  ...cards('FR', 'fr', [
    ['photo', photo, '可以拍照吗', 'Je peux prendre des photos ici ?', 'zhuh puh prahndr day fo-to ee-see'],
    ['portrait', photo, '我可以给您拍张照片吗', 'Puis-je vous prendre en photo ?', 'pwee zhuh voo prahndr ahn fo-to'],
    ['tripod', photo, '这里可以用三脚架吗', 'Je peux utiliser un trépied ici ?', 'zhuh puh ü-tee-lee-zay un tray-pyay ee-see'],
    ['menu', food, '请给我菜单', 'La carte, s’il vous plaît.', 'la kart seel voo pleh'],
    ['water', food, '请给我一壶水', 'Une carafe d’eau, s’il vous plaît.', 'ün ka-raf doh seel voo pleh'],
    ['bill', food, '请结账', 'L’addition, s’il vous plaît.', 'la-dee-syon seel voo pleh'],
    ['station', transit, '火车站在哪里', 'Où est la gare ?', 'oo eh la gar'],
    ['bag', help, '可以寄存行李吗', 'Je peux laisser mes bagages ici ?', 'zhuh puh leh-say may ba-gazh ee-see'],
  ]),
  ...cards('IT', 'it', [
    ['photo', photo, '可以拍照吗', 'Posso fare foto qui?', 'POS-so FA-re FO-to kwee'],
    ['portrait', photo, '我可以给您拍张照片吗', 'Posso farle una foto?', 'POS-so FAR-le OO-na FO-to'],
    ['tripod', photo, '这里可以用三脚架吗', 'Posso usare il treppiede qui?', 'POS-so oo-ZA-re eel trep-PYE-de kwee'],
    ['menu', food, '请给我菜单', 'Il menù, per favore.', 'eel me-NOO per fa-VO-re'],
    ['water', food, '请给我一瓶水', 'Una bottiglia d’acqua, per favore.', 'OO-na bot-TEE-lya DAK-kwa per fa-VO-re'],
    ['bill', food, '请结账', 'Il conto, per favore.', 'eel KON-to per fa-VO-re'],
    ['ticket', transit, '车票在哪里打票', 'Dove posso convalidare il biglietto?', 'DO-ve POS-so kon-va-lee-DA-re eel bee-LYET-to'],
    ['bag', help, '可以寄存行李吗', 'Posso lasciare qui i bagagli?', 'POS-so la-SHA-re kwee ee ba-GA-lyee'],
  ]),
  ...cards('CH', 'de', [
    ['photo', photo, '可以拍照吗', 'Darf ich hier fotografieren?', 'darf ikh heer fo-to-gra-FEE-ren'],
    ['tripod', photo, '这里可以用三脚架吗', 'Darf ich hier ein Stativ benutzen?', 'darf ikh heer ayn shtah-TEEF be-NOOT-sen'],
    ['water', food, '请给我水', 'Wasser, bitte.', 'VA-ser BI-te'],
    ['bill', food, '请结账', 'Die Rechnung, bitte.', 'dee REKH-noong BI-te'],
    ['last', transit, '末班缆车是几点', 'Wann fährt die letzte Seilbahn?', 'van fert dee LETS-te ZILE-bahn'],
    ['bag', help, '可以寄存行李吗', 'Kann ich mein Gepäck hier lassen?', 'kan ikh mine ge-PEK heer LA-sen'],
  ]),
  ...cards('TR', 'tr', [
    ['menu', food, '请给我菜单', 'Menüyü alabilir miyim?', 'me-nü-yü a-la-bi-LEER mee-yeem'],
    ['nuts', food, '我对花生过敏', 'Yer fıstığına alerjim var.', 'yer fuh-stuh-uh-na a-ler-ZHEEM var'],
    ['spice', food, '请不要放辣椒', 'Lütfen acı biber koymayın.', 'LÜT-fen a-juh bee-ber koy-ma-yuhn'],
    ['bill', food, '请结账', 'Hesap lütfen.', 'he-SAP LÜT-fen'],
    ['meter', transit, '请打开计价器', 'Taksimetreyi açar mısınız?', 'tak-see-met-re-yee a-CHAR muh-suh-nuhz'],
    ['ferry', transit, '渡轮码头在哪里', 'Vapur iskelesi nerede?', 'va-POOR ees-ke-le-see ne-re-de'],
    ['photo', photo, '这里可以拍照吗', 'Burada fotoğraf çekebilir miyim?', 'boo-ra-da fo-to-raf che-ke-bee-LEER mee-yeem'],
    ['portrait', photo, '可以给您拍张照片吗', 'Fotoğrafınızı çekebilir miyim?', 'fo-to-ra-fuh-nuh-zuh che-ke-bee-LEER mee-yeem'],
    ['tripod', photo, '可以用三脚架吗', 'Tripod kullanabilir miyim?', 'tree-pod kool-la-na-bee-LEER mee-yeem'],
    ['bag', help, '可以把行李寄存在这里吗', 'Valizimi burada bırakabilir miyim?', 'va-lee-zee-mee boo-ra-da buh-ra-ka-bee-LEER mee-yeem'],
    ['room', help, '我有预订', 'Rezervasyonum var.', 're-zer-vas-yo-noom var'],
    ['ambulance', help, '请叫救护车', 'Lütfen ambulans çağırın!', 'LÜT-fen am-boo-LANS cha-uh-ruhn'],
  ]),
  ...cards('GR', 'el', [
    ['menu', food, '请给我菜单', 'Το μενού, παρακαλώ.', 'to me-NOO pa-ra-ka-LO'],
    ['milk', food, '我对牛奶过敏', 'Έχω αλλεργία στο γάλα.', 'E-kho a-ler-YEE-a sto GHA-la'],
    ['weight', food, '这是每公斤的价格吗', 'Είναι η τιμή ανά κιλό;', 'EE-ne ee tee-MEE a-NA kee-LO'],
    ['bill', food, '请结账', 'Τον λογαριασμό, παρακαλώ.', 'ton lo-gha-ree-az-MO pa-ra-ka-LO'],
    ['port', transit, '港口在哪里', 'Πού είναι το λιμάνι;', 'poo EE-ne to lee-MA-nee'],
    ['ferry', transit, '船几点开', 'Τι ώρα φεύγει το πλοίο;', 'tee O-ra FEV-yee to PLEE-o'],
    ['photo', photo, '这里允许拍照吗', 'Επιτρέπονται οι φωτογραφίες εδώ;', 'e-pee-TRE-pon-de ee fo-to-ghra-FEE-es e-THO'],
    ['portrait', photo, '可以给您拍张照片吗', 'Μπορώ να σας βγάλω μια φωτογραφία;', 'bo-RO na sas VGHA-lo mya fo-to-ghra-FEE-a'],
    ['tripod', photo, '可以用三脚架吗', 'Μπορώ να χρησιμοποιήσω τρίποδο;', 'bo-RO na khree-see-mo-pee-EE-so TREE-po-tho'],
    ['bag', help, '可以把行李寄存在这里吗', 'Μπορώ να αφήσω εδώ τις αποσκευές μου;', 'bo-RO na a-FEE-so e-THO tees a-po-ske-VES moo'],
    ['room', help, '我有预订', 'Έχω κράτηση.', 'E-kho KRA-tee-see'],
    ['ambulance', help, '请叫救护车', 'Καλέστε ασθενοφόρο, παρακαλώ!', 'ka-LE-ste as-the-no-FO-ro pa-ra-ka-LO'],
  ]),
]

export const seedPhrases = [...southeastPhrases, ...majorPhrases]
