/* =====================================================================
   FUTBOLCU KARİYER SİMÜLATÖRÜ (Gelişmiş & Düzeltilmiş Sürüm)
   1) VERİLER  2) ARAÇLAR & SES  3) OYUN MANTIĞI & 2D MAÇ MOTORU
   4) ARAYÜZ & KAYIT YÖNETİMİ  5) BAŞLATMA
   ===================================================================== */
'use strict';

/* ===================== 1) VERİLER ===================== */
const clubs = s => s.split('|').map(x => { const [n, p] = x.split(':'); return [n, +p]; });

const LEAGUES = [
  { id:'tr1', name:'Trendyol 1. Lig', country:'tr', flag:'🇹🇷', prestige:1, wage:150000, up:'tsl',
    clubs:clubs('Antalyaspor:66|Kayserispor:66|Fatih Karagümrük:65|Bursaspor:65|Bodrum FK:64|Sivasspor:63|Esenler Erokspor:63|Iğdır FK:62|Pendikspor:62|Bandırmaspor:61|Keçiörengücü:60|Sarıyer:60|Boluspor:59|Manisa FK:59|İstanbulspor:59|Ümraniyespor:58|Vanspor:58|Batman Petrolspor:57|Mardin 1969:56|Muğlaspor:55') },
  { id:'tsl', name:'Süper Lig', country:'tr', flag:'🇹🇷', prestige:3, wage:1000000, europe:true, down:'tr1',
    clubs:clubs('Galatasaray:83|Fenerbahçe:82|Beşiktaş:79|Trabzonspor:78|Başakşehir:74|Samsunspor:73|Göztepe:72|Gaziantep FK:69|Konyaspor:69|Rizespor:69|Alanyaspor:69|Kasımpaşa:68|Kocaelispor:68|Eyüpspor:67|Gençlerbirliği:67|Amedspor:67|Erzurumspor:66|Çorum FK:66') },
  { id:'eng2', name:'Championship', country:'eng', flag:'🏴󠁧󠁢󠁥󠁮󠁧󠁿', prestige:2, wage:800000, up:'eng',
    clubs:clubs('Southampton:74|West Ham:76|Burnley:73|Wolves:73|Middlesbrough:72|Sheffield United:72|West Brom:70|Norwich City:70|Birmingham:70|Wrexham:70|Millwall:70|Watford:69|Derby County:69|Stoke City:69|Swansea:69|Bristol City:69|QPR:68|Blackburn:68|Preston:68|Portsmouth:67|Charlton:66|Cardiff City:66|Bolton:65|Lincoln City:64') },
  { id:'eng', name:'Premier League', country:'eng', flag:'🏴󠁧󠁢󠁥󠁮󠁧󠁿', prestige:5, wage:4200000, europe:true, down:'eng2',
    clubs:clubs('Arsenal:89|Manchester City:89|Liverpool:88|Chelsea:85|Manchester United:84|Aston Villa:83|Newcastle:83|Tottenham:82|Brighton:80|Nottingham Forest:79|Bournemouth:79|Crystal Palace:79|Brentford:78|Fulham:78|Everton:78|Leeds United:76|Sunderland:76|Ipswich Town:74|Coventry City:74|Hull City:73') },
  { id:'esp', name:'La Liga', country:'esp', flag:'🇪🇸', prestige:5, wage:2800000, europe:true,
    clubs:clubs('Real Madrid:90|Barcelona:90|Atlético Madrid:85|Villarreal:81|Athletic Bilbao:81|Real Betis:80|Real Sociedad:79|Sevilla:77|Valencia:76|Celta Vigo:77|Osasuna:75|Rayo Vallecano:75|Getafe:74|Espanyol:74|Alavés:73|Levante:72|Elche:72|Deportivo La Coruña:72|Málaga:71|Racing Santander:71') },
  { id:'ita', name:'Serie A', country:'ita', flag:'🇮🇹', prestige:4, wage:2400000, europe:true,
    clubs:clubs('Inter:88|Napoli:84|Milan:83|Juventus:83|Roma:82|Atalanta:81|Como:80|Lazio:79|Bologna:79|Fiorentina:77|Torino:75|Udinese:74|Genoa:74|Sassuolo:74|Parma:73|Cagliari:72|Lecce:71|Venezia:71|Monza:71|Frosinone:70') },
  { id:'ger', name:'Bundesliga', country:'ger', flag:'🇩🇪', prestige:4, wage:2600000, europe:true,
    clubs:clubs('Bayern Münih:90|Borussia Dortmund:84|Bayer Leverkusen:83|RB Leipzig:82|VfB Stuttgart:80|Eintracht Frankfurt:79|Freiburg:77|Hoffenheim:77|Borussia Mönchengladbach:75|Werder Bremen:74|Mainz 05:74|Augsburg:74|Union Berlin:74|1. FC Köln:73|Hamburg:73|Schalke 04:72|Paderborn:69|Elversberg:69') },
  { id:'fra', name:'Ligue 1', country:'fra', flag:'🇫🇷', prestige:4, wage:1800000, europe:true,
    clubs:clubs('Paris Saint-Germain:91|Marseille:81|Monaco:80|Lille:79|Lyon:79|Lens:79|Rennes:78|Strasbourg:77|Nice:76|Paris FC:74|Toulouse:74|Brest:73|Lorient:71|Auxerre:71|Angers:69|Le Havre:69|Troyes:68|Le Mans:66') },
  { id:'ned', name:'Eredivisie', country:'ned', flag:'🇳🇱', prestige:3, wage:700000, europe:true,
    clubs:clubs('PSV:82|Feyenoord:80|Ajax:79|AZ Alkmaar:76|Twente:75|Utrecht:73|NEC:72|Heerenveen:69|Sparta Rotterdam:69|Groningen:69|Go Ahead Eagles:69|Fortuna Sittard:66|PEC Zwolle:65|Willem II:64|ADO Den Haag:64|Cambuur:63|Excelsior:63|Telstar:62') },
  { id:'por', name:'Liga Portugal', country:'por', flag:'🇵🇹', prestige:3, wage:650000, europe:true,
    clubs:clubs('Porto:83|Benfica:83|Sporting CP:83|Braga:77|Vitória Guimarães:72|Famalicão:71|Gil Vicente:69|Estoril:68|Santa Clara:68|Rio Ave:68|Moreirense:67|Arouca:66|Casa Pia:66|Estrela Amadora:65|Nacional:65|Marítimo:65|Alverca:64|Académico Viseu:62') },
  { id:'sau', name:'Saudi Pro League', country:'sau', flag:'🇸🇦', prestige:3, wage:4500000,
    clubs:clubs('Al-Hilal:83|Al-Nassr:82|Al-Ahli:81|Al-Ittihad:80|Al-Qadsiah:77|Neom SC:73|Al-Ettifaq:72|Al-Shabab:72|Al-Taawoun:70|Al-Fateh:68|Al-Khaleej:68|Al-Fayha:66|Al-Kholood:65|Al-Riyadh:65|Al-Hazem:64|Abha:63|Al-Faisaly:62|Al-Diriyah:62') },
  { id:'bra', name:'Brasileirão', country:'bra', flag:'🇧🇷', prestige:3, wage:800000,
    clubs:clubs('Flamengo:81|Palmeiras:81|Cruzeiro:76|Botafogo:76|Fluminense:75|São Paulo:75|Atlético Mineiro:75|Corinthians:74|Internacional:74|Grêmio:74|Bahia:74|Santos:73|Vasco da Gama:72|Bragantino:72|Athletico Paranaense:71|Vitória:69|Mirassol:70|Coritiba:68|Chapecoense:65|Remo:64') },
  { id:'usa', name:'MLS', country:'usa', flag:'🇺🇸', prestige:2, wage:900000,
    clubs:clubs('Inter Miami:76|LAFC:74|LA Galaxy:70|Seattle Sounders:72|Columbus Crew:71|FC Cincinnati:72|Philadelphia Union:71|Vancouver Whitecaps:73|San Diego FC:71|Atlanta United:69|New York City FC:70|New York Red Bulls:69|Orlando City:69|Nashville SC:70|Charlotte FC:69|Minnesota United:70|Toronto FC:66|CF Montréal:65|DC United:64|New England Revolution:65|Chicago Fire:69|Sporting KC:65|Austin FC:67|FC Dallas:67|Houston Dynamo:67|Real Salt Lake:67|Colorado Rapids:66|Portland Timbers:68|San Jose Earthquakes:68|St. Louis City:66') }
];
const LEAGUE = Object.fromEntries(LEAGUES.map(l => [l.id, l]));
const CUP_NAMES = { tr:'Ziraat Türkiye Kupası', eng:'FA Cup', esp:'Kral Kupası', ita:'Coppa Italia', ger:'DFB Pokal', fra:'Fransa Kupası', ned:'KNVB Kupası', por:'Portekiz Kupası', sau:'Kral Kupası', bra:'Copa do Brasil', usa:'US Open Cup' };

const DERBIES = [
  ['Galatasaray','Fenerbahçe'],['Galatasaray','Beşiktaş'],['Fenerbahçe','Beşiktaş'],['Trabzonspor','Fenerbahçe'],['Bursaspor','Beşiktaş'],
  ['Real Madrid','Barcelona'],['Real Madrid','Atlético Madrid'],['Sevilla','Real Betis'],['Athletic Bilbao','Real Sociedad'],
  ['Manchester City','Manchester United'],['Liverpool','Everton'],['Liverpool','Manchester United'],['Arsenal','Tottenham'],
  ['Inter','Milan'],['Roma','Lazio'],['Juventus','Torino'],['Bayern Münih','Borussia Dortmund'],['Paris Saint-Germain','Marseille'],
  ['Ajax','Feyenoord'],['Benfica','Porto'],['Benfica','Sporting CP'],['Al-Hilal','Al-Nassr'],['Flamengo','Fluminense'],['Palmeiras','Corinthians'],['LAFC','LA Galaxy']
];

const NATIONS = [
  ['tr','Türkiye','🇹🇷',79,'uefa'],['eng','İngiltere','🏴󠁧󠁢󠁥󠁮󠁧󠁿',87,'uefa'],['fra','Fransa','🇫🇷',89,'uefa'],['esp','İspanya','🇪🇸',89,'uefa'],
  ['ger','Almanya','🇩🇪',85,'uefa'],['ita','İtalya','🇮🇹',82,'uefa'],['por','Portekiz','🇵🇹',86,'uefa'],['ned','Hollanda','🇳🇱',84,'uefa'],
  ['bel','Belçika','🇧🇪',82,'uefa'],['cro','Hırvatistan','🇭🇷',82,'uefa'],['nor','Norveç','🇳🇴',81,'uefa'],['aze','Azerbaycan','🇦🇿',65,'uefa'],
  ['bra','Brezilya','🇧🇷',87,'conmebol'],['arg','Arjantin','🇦🇷',89,'conmebol'],['uru','Uruguay','🇺🇾',81,'conmebol'],['col','Kolombiya','🇨🇴',81,'conmebol'],
  ['mar','Fas','🇲🇦',83,'caf'],['sen','Senegal','🇸🇳',81,'caf'],['nga','Nijerya','🇳🇬',79,'caf'],['egy','Mısır','🇪🇬',76,'caf'],
  ['jpn','Japonya','🇯🇵',80,'afc'],['kor','Güney Kore','🇰🇷',77,'afc'],['sau','Suudi Arabistan','🇸🇦',70,'afc'],['usa','ABD','🇺🇸',77,'concacaf']
].map(([id,name,flag,str,conf]) => ({ id, name, flag, str, conf }));
const NATION = Object.fromEntries(NATIONS.map(n => [n.id, n]));
const CONTINENTAL = { uefa:'EURO', conmebol:'Copa América', caf:'Afrika Uluslar Kupası', afc:'Asya Kupası', concacaf:'Gold Cup' };

const POSITIONS = {
  FW:{ name:'Forvet',    w:{tec:.50,phy:.30,men:.20}, goal:.36,  assist:.14, yc:.10, rc:.010 },
  MF:{ name:'Orta Saha', w:{tec:.45,phy:.20,men:.35}, goal:.15,  assist:.27, yc:.17, rc:.012 },
  CB:{ name:'Stoper',    w:{tec:.20,phy:.45,men:.35}, goal:.06,  assist:.05, yc:.21, rc:.022 },
  GK:{ name:'Kaleci',    w:{tec:.25,phy:.30,men:.45}, goal:0,    assist:.008,yc:.04, rc:.005 }
};
const FEET = ['Sağ','Sol','İki'];
const ROLES = { youth:'Altyapı', rot:'Rotasyon', first:'İlk 11', star:'Yıldız' };
const MONTHS = ['Ağustos','Eylül','Ekim','Kasım','Aralık','Ocak','Şubat','Mart','Nisan','Mayıs'];

const GAME_MODES = [
  { id:'normal', name:'Standart Kariyer', desc:'Dengeli gerçekçi simülasyon' },
  { id:'zero',   name:'Sıfırdan Zirveye', desc:'Düşük başlangıç, yüksek tavan' },
  { id:'ironman',name:'Sakatlıksız Evren', desc:'Sakatlık riski minimum' },
  { id:'oneclub',name:'Tek Kulüp Sadakati', desc:'Aynı kulüpte kalınca ekstra bonus' }
];

const TRAINING = [
  { id:'shot', icon:'🎯', name:'Şut',         desc:'Teknik + Bitiricilik', fx:{tec:.35, sho:1.3, fit:-5} },
  { id:'phys', icon:'🏋️', name:'Fizik',       desc:'Güç ve dayanıklılık',  fx:{phy:.60, fit:-8} },
  { id:'pass', icon:'🎼', name:'Pas',         desc:'Teknik + Vizyon',      fx:{tec:.35, pas:1.3, fit:-4} },
  { id:'tact', icon:'🧠', name:'Taktik',      desc:'Zihinsel + TD güveni', fx:{men:.55, coach:2, fit:-2} },
  { id:'rest', icon:'🛌', name:'Dinlen',      desc:'Kondisyon + Moral',    fx:{fit:22, health:4, moral:3, happy:2} },
  { id:'phsy', icon:'💆', name:'Fizyoterapi', desc:'Sağlık & tedavi',      fx:{fit:12, health:14}, cost:.01, heal:true }
];

const LIFE_ACTIONS = [
  { id:'social', icon:'📱', name:'Paylaşım yap',     desc:'Takipçi kazan',   fx:{fame:1, followers:.08}, risk:{p:.08, msg:'Paylaşımın tepki çekti!', fx:{moral:-8, fame:2, coach:-4}} },
  { id:'holiday',icon:'🏝️', name:'Kısa tatil',       desc:'Mutluluk +',      fx:{happy:12, moral:8, fit:8}, cost:.04 },
  { id:'party',  icon:'🎉', name:'Gece eğlencesi',   desc:'Riskli keyif',    fx:{happy:10, fit:-10}, cost:.01, risk:{p:.25, msg:'Gece kulübünden fotoğrafların basına sızdı!', fx:{coach:-10, fame:3, moral:-5}} },
  { id:'kids',   icon:'🤝', name:'Hastane ziyareti', desc:'Kalpleri kazan',  fx:{fame:2, happy:7, moral:5, family:2} },
  { id:'study',  icon:'📚', name:'Ders / dil kursu', desc:'Zihinsel +',      fx:{men:.5, happy:1}, cost:.008 },
  { id:'fans',   icon:'✍️', name:'İmza günü',        desc:'Taraftar sevgisi',fx:{fame:2, followers:.05, fit:-3, moral:4} }
];

const ASSETS = [
  { id:'flat',   cat:'Ev',    icon:'🏢', name:'Modern Daire',          price:250000,   upkeep:600,   happy:6,  fame:0 },
  { id:'villa',  cat:'Ev',    icon:'🏡', name:'Havuzlu Villa',         price:1800000,  upkeep:5000,  happy:12, fame:3 },
  { id:'mansion',cat:'Ev',    icon:'🏰', name:'Boğaz Yalısı',          price:12000000, upkeep:35000, happy:20, fame:8 },
  { id:'hatch',  cat:'Araba', icon:'🚗', name:'Sportif Hatchback',     price:45000,    upkeep:250,   happy:4,  fame:0 },
  { id:'sport',  cat:'Araba', icon:'🏎️', name:'Spor Araba',            price:280000,   upkeep:1800,  happy:8,  fame:3 },
  { id:'hyper',  cat:'Araba', icon:'🚀', name:'Hiper Otomobil',        price:2500000,  upkeep:9000,  happy:12, fame:8 },
  { id:'chef',   cat:'Ekip',  icon:'👨‍🍳', name:'Özel Aşçı',            price:20000,    upkeep:3000,  happy:3,  fame:0, bonus:'Her ay sağlık ve kondisyon +' },
  { id:'pt',     cat:'Ekip',  icon:'💪', name:'Özel Antrenör',         price:60000,    upkeep:7000,  happy:0,  fame:0, bonus:'Gelişim hızı %15 artar' },
  { id:'physio', cat:'Ekip',  icon:'🩺', name:'Kişisel Fizyoterapist', price:80000,    upkeep:6000,  happy:0,  fame:0, bonus:'Sakatlık riski düşer' },
  { id:'mental', cat:'Ekip',  icon:'🧘', name:'Zihinsel Koç',          price:30000,    upkeep:4000,  happy:4,  fame:0, bonus:'Moral dengede kalır' },
  { id:'jet',    cat:'Lüks',  icon:'✈️', name:'Özel Jet Üyeliği',      price:3000000,  upkeep:40000, happy:10, fame:10 }
];

const INVESTMENTS = [
  { id:'bank',  icon:'🏦', name:'Mevduat',          ret:.05, vol:.01 },
  { id:'estate',icon:'🏘️', name:'Gayrimenkul',      ret:.09, vol:.08 },
  { id:'stock', icon:'📈', name:'Borsa',            ret:.11, vol:.25 },
  { id:'resto', icon:'🍽️', name:'Restoran Zinciri', ret:.13, vol:.40 },
  { id:'crypto',icon:'🪙', name:'Kripto',           ret:.18, vol:.75 }
];
const INVEST_AMOUNTS = [10000, 100000, 1000000];

const SPONSORS = [
  { id:'kebap', name:'Usta Döner Evi',    icon:'🥙', fame:5,  pay:15000 },
  { id:'water', name:'Pınarbaşı Su',      icon:'💧', fame:15, pay:60000 },
  { id:'boot',  name:'VoltaKick Krampon', icon:'👟', fame:28, pay:250000 },
  { id:'bank2', name:'Anka Bank',         icon:'💳', fame:40, pay:600000 },
  { id:'tel',   name:'NovaCell',          icon:'📶', fame:52, pay:1200000 },
  { id:'air',   name:'Bulut Airways',     icon:'🛫', fame:65, pay:2500000 },
  { id:'auto',  name:'Astra Motors',      icon:'🚙', fame:75, pay:4500000 },
  { id:'world', name:'Titan Sportswear',  icon:'🏆', fame:88, pay:12000000 }
];

const AGENTS = [
  { id:'cousin', name:'Kuzen Menajer',     cut:.03, power:0, desc:'Ucuz ama bağlantısı zayıf' },
  { id:'pro',    name:'Profesyonel Ajans', cut:.08, power:1, desc:'Dengeli seçim' },
  { id:'super',  name:'Süper Menajer',     cut:.12, power:2, desc:'Daha çok ve daha iyi teklif', fame:35 }
];

const RELATIONS = [
  { id:'coach',  icon:'👔', name:'Teknik Direktör', perk:'Forma şansını artırır' },
  { id:'agent',  icon:'💼', name:'Menajer',         perk:'Transfer tekliflerini etkiler' },
  { id:'captain',icon:'©️', name:'Takım Kaptanı',   perk:'Soyunma odası morali' },
  { id:'family', icon:'👨‍👩‍👦', name:'Aile',            perk:'Mutluluk kaynağı' },
  { id:'partner',icon:'💞', name:'Partner',         perk:'Mutluluk ve moral' }
];
const REL_ACTIONS = [
  { id:'praise', name:'Öv' }, { id:'support', name:'Destek iste' }, { id:'gift', name:'Hediyeye boğ' }, { id:'fight', name:'Tartış' }
];

const TRAITS = {
  finisher:{ name:'Gol Makinesi',  desc:'50 kariyer golü',                test:s => s.career.goals >= 50 },
  maestro: { name:'Maestro',       desc:'50 kariyer asisti',              test:s => s.career.assists >= 50 },
  iron:    { name:'Demir Adam',    desc:'150 maç oynamak',                test:s => s.career.matches >= 150 },
  clutch:  { name:'Soğukkanlı',    desc:'5 kritik anı kazanmak',          test:s => s.career.clutch >= 5 },
  leader:  { name:'Lider',         desc:'Kaptan olmak',                   test:s => !!s.flags.isCaptain },
  wall:    { name:'Aşılmaz Duvar', desc:'40 gol yemeden maç (GK/Stoper)', test:s => (s.p.pos==='GK'||s.p.pos==='CB') && s.career.cs >= 40 }
};

const ACHIEVEMENTS = [
  ['debut','İlk Maç','A takımda forma giy',s=>s.career.matches>=1],
  ['goal','İlk Gol','Ağları havalandır',s=>s.career.goals>=1],
  ['g100','100 Gol Kulübü','100 kariyer golü',s=>s.career.goals>=100],
  ['g300','Gol Kralları Kralı','300 kariyer golü',s=>s.career.goals>=300],
  ['m300','Emektar','300 maç',s=>s.career.matches>=300],
  ['cap','Ay Yıldız / Milli Gurur','İlk milli maç',s=>s.career.caps>=1],
  ['cap100','Yüzler Kulübü','100 milli maç',s=>s.career.caps>=100],
  ['trophy','İlk Kupa','Bir kupa kaldır',s=>s.career.trophies.length>=1],
  ['ucl','Devler Ligi Kralı','Şampiyonlar Ligi kazan',s=>s.career.trophies.some(t=>t.n==='Şampiyonlar Ligi')],
  ['wc','Dünyanın Zirvesi','Dünya Kupası kazan',s=>s.career.trophies.some(t=>t.n==='Dünya Kupası')],
  ['ballon','Altın Top','Dünyanın en iyisi ol',s=>s.career.awards.some(a=>a.n==='Altın Top')],
  ['o80','Yıldız Oyuncu','80 OVR',s=>s.p.ovr>=80],
  ['o90','Dünya Klası','90 OVR',s=>s.p.ovr>=90],
  ['mil','Milyoner','1M € nakit',s=>s.p.money>=1e6],
  ['rich','İmparator','50M € nakit',s=>s.p.money>=5e7],
  ['fame','Küresel İkon','95 şöhret',s=>s.p.fame>=95],
  ['love','Mutlu Yuva','Evlen',s=>s.married],
  ['charity','Altın Kalp','Toplam 500K € bağış',s=>(s.flags.donated||0)>=5e5],
  ['abroad','Gurbetçi','Yurt dışında oyna',s=>s.flags.abroad],
  ['legend','Tek Forma Efsanesi','Aynı kulüpte 8 sezon',s=>(s.flags.loyal||0)>=8]
];

const EVENTS = [
  { id:'fix', icon:'🕴️', title:'Şike Teklifi', w:2, cond:s=>s.career.matches>5,
    text:'Tanımadığın biri otoparkta yanaşıyor: "Hafta sonu kötü oyna, zarf senin."',
    choices:[
      { t:'Hemen federasyona bildir', fx:{fame:6,coach:10,moral:6,men:1}, msg:'Dürüstlüğün manşet oldu.' },
      { t:'Görmezden gel', fx:{moral:-3}, msg:'Adam uzaklaştı ama aklın onda kaldı.' },
      { t:'Kabul et 💰', odds:.45, win:{fx:{wageX:1.5,moral:-12,happy:-8}, msg:'Para geldi, vicdanın rahat değil.'}, lose:{fx:{ban:25,fame:-25,coach:-40,captain:-30,family:-30,moral:-30,wageX:-.5}, msg:'Yakalandın! Ağır ceza ve büyük rezalet.'} }
    ]},
  { id:'bet', icon:'🎰', title:'Bahis Reklamı', w:2, cond:s=>s.p.fame>15,
    text:'Yasadışı bir bahis sitesi yüzü olman için servet öneriyor.',
    choices:[
      { t:'Reddet', fx:{men:.6,family:5}, msg:'Ailen seninle gurur duydu.' },
      { t:'İmzala', odds:.5, win:{fx:{wageX:.6,fame:3}, msg:'Parayı aldın, şimdilik kimse ses çıkarmadı.'}, lose:{fx:{ban:12,fame:-15,coach:-15,wageX:-.3}, msg:'Disipline sevk edildin: men cezası!'} }
    ]},
  { id:'tabloid', icon:'📸', title:'Magazin Skandalı', w:3, cond:s=>s.p.fame>20,
    text:'Bir magazin sitesi gece 4\'te çekilmiş fotoğraflarını yayınladı.',
    choices:[
      { t:'Özür dile', fx:{coach:4,fame:-2,moral:-4}, msg:'Ortalık yatıştı.' },
      { t:'Dava aç', odds:.55, win:{fx:{money:40000,moral:6}, msg:'Davayı kazandın, tazminat aldın.'}, lose:{fx:{money:-15000,fame:4,moral:-8}, msg:'Dava uzadı, haber daha çok yayıldı.'} },
      { t:'Umursama', fx:{fame:5,coach:-10,partner:-12}, msg:'Gündemde kaldın, hoca memnun değil.' }
    ]},
  { id:'coachfight', icon:'😤', title:'Hocayla Gerginlik', w:3, cond:s=>s.rel.coach<65 && s.contract.role!=='youth',
    text:'Teknik direktör seni herkesin önünde sert şekilde eleştirdi.',
    choices:[
      { t:'Sakince dinle', fx:{coach:9,men:.8,moral:-3}, msg:'Olgunluğun dikkatini çekti.' },
      { t:'Karşılık ver', odds:.3, win:{fx:{coach:8,captain:8,moral:10}, msg:'Cesaretin saygı gördü!'}, lose:{fx:{coach:-18,moral:-6,ban:2}, msg:'Kadro dışı bırakıldın.'} },
      { t:'Basına konuş', fx:{coach:-20,fame:6,agent:4}, msg:'Kriz büyüdü, menajerin telefonları çaldı.' }
    ]},
  { id:'comeback', icon:'🩹', title:'Sakatlık Sonrası Dönüş', w:0, cond:s=>s.flags.justBack,
    text:'Doktor yeşil ışık yaktı. Nasıl döneceksin?',
    choices:[
      { t:'Yavaş ve kontrollü', fx:{health:12,fit:8,moral:4}, msg:'Sağlam bir dönüş yaptın.' },
      { t:'Hemen tam tempo', odds:.6, win:{fx:{moral:12,coach:8,fame:2}, msg:'Muhteşem dönüş! Tribün ayakta.'}, lose:{fx:{injury:2,health:-10,moral:-12}, msg:'Aynı bölge tekrar sakatlandı!'} }
    ]},
  { id:'sponsor', icon:'🎬', title:'Reklam Çekimi', w:3, cond:s=>s.p.fame>25,
    text:'Bir marka tek günlük reklam filmi için seni istiyor. Antrenman günüyle çakışıyor.',
    choices:[
      { t:'Çekime git', fx:{wageX:.15,fame:4,coach:-7,followers:.1}, msg:'Reklam her yerde dönüyor.' },
      { t:'İzin günü ayarlat', odds:.6, win:{fx:{wageX:.1,fame:3,agent:5}, msg:'Menajerin işi çözdü.'}, lose:{fx:{agent:-4}, msg:'Marka başkasıyla anlaştı.'} },
      { t:'Antrenman önemli', fx:{coach:6,tec:.4}, msg:'Hoca profesyonelliğini övdü.' }
    ]},
  { id:'captain', icon:'©️', title:'Kaptanlık Teklifi', w:4, cond:s=>!s.flags.isCaptain && s.p.age>=24 && s.rel.captain>=65 && s.rel.coach>=55,
    text:'Hoca pazubandı sana vermek istiyor.',
    choices:[
      { t:'Onur duyarım', fx:{men:2,fame:5,moral:10}, flag:'isCaptain', msg:'Artık takımın kaptanısın!' },
      { t:'Henüz hazır değilim', fx:{captain:8}, msg:'Alçakgönüllülüğün takdir gördü.' }
    ]},
  { id:'lynch', icon:'💬', title:'Sosyal Medya Linci', w:3, cond:s=>s.p.fame>15,
    text:'Kötü bir maçın ardından binlerce öfkeli yorum yağıyor.',
    choices:[
      { t:'Telefonu kapat', fx:{moral:2,men:.6,followers:-.02}, msg:'Kafanı toparladın.' },
      { t:'Sert yanıt ver', fx:{fame:4,followers:.12,coach:-8,moral:-6}, msg:'Kavga gündem oldu.' },
      { t:'Sahada cevap vereceğim', fx:{moral:6,coach:4,fame:1}, msg:'Taraftar mesajını sevdi.' }
    ]},
  { id:'brawl', icon:'🥊', title:'Antrenmanda Kavga', w:2, cond:()=>true,
    text:'Takım arkadaşın sert bir müdahaleyle seni yere serdi.',
    choices:[
      { t:'El sıkış', fx:{captain:8,men:.5}, msg:'Kaptan olgunluğunu gördü.' },
      { t:'Üstüne yürü', fx:{captain:-12,coach:-10,moral:4}, msg:'Araya zor girdiler.' },
      { t:'Aynısıyla karşılık ver', odds:.6, win:{fx:{captain:-4,moral:6}, msg:'Kimse sana bulaşmak istemiyor.'}, lose:{fx:{injury:1,coach:-10}, msg:'Kendini sakatladın.'} }
    ]},
  { id:'family', icon:'🏠', title:'Aile Seni Çağırıyor', w:3, cond:()=>true,
    text:'Annen aradı: "Ne zamandır gelmiyorsun, sofrada yerin boş."',
    choices:[
      { t:'Hafta sonu git', fx:{family:14,happy:8,fit:-4,moral:6}, msg:'Ev yemeği ilaç gibi geldi.' },
      { t:'Para yolla', fx:{money:-5000,family:4}, msg:'Teşekkür ettiler ama seni özlüyorlar.' },
      { t:'Çok yoğunum', fx:{family:-14,happy:-5,tec:.3}, msg:'Telefonda sessizlik oldu.' }
    ]},
  { id:'meet', icon:'💘', title:'Yeni Bir Tanışma', w:4, cond:s=>s.rel.partner===null && s.p.age>=18,
    text:'Bir davette tanıştığın biriyle saatlerce sohbet ettin. Numarasını istiyor musun?',
    choices:[
      { t:'Evet, iste', odds:.75, win:{fx:{partner:55,happy:14,moral:8}, msg:'Güzel bir ilişki başladı!'}, lose:{fx:{moral:-4}, msg:'Kibarca reddedildin.'} },
      { t:'Şu an futbol', fx:{men:.5,coach:3}, msg:'Kariyer önceliğin.' }
    ]},
  { id:'marry', icon:'💍', title:'Evlilik Zamanı mı?', w:4, cond:s=>!s.married && s.rel.partner>=75 && s.p.age>=22,
    text:'İlişkiniz çok iyi gidiyor. Teklif etmeyi düşünüyorsun.',
    choices:[
      { t:'Diz çök 💍', fx:{money:-30000,happy:20,moral:15,partner:15,fame:3}, flag:'married', msg:'"Evet!" Düğün manşetlerde.' },
      { t:'Biraz daha bekle', fx:{partner:-6}, msg:'Konu şimdilik kapandı.' }
    ]},
  { id:'child', icon:'👶', title:'Aileye Yeni Üye', w:3, cond:s=>s.married && (s.kids||0)<3,
    text:'Müjde! Bebek bekliyorsunuz.',
    choices:[
      { t:'Harika haber!', fx:{happy:18,moral:12,family:10,partner:10,fit:-6}, flag:'kid', msg:'Ailen büyüdü. Uykusuz geceler başlıyor.' }
    ]},
  { id:'doping', icon:'💊', title:'Şüpheli Takviye', w:2, cond:()=>true,
    text:'Spor salonundan biri "mucize" bir takviye öneriyor. İçeriği belli değil.',
    choices:[
      { t:'Kesinlikle hayır', fx:{men:.7,health:3}, msg:'Doğru karar.' },
      { t:'Kulüp doktoruna sor', fx:{coach:5,health:5}, msg:'Doktor yasaklı madde içerdiğini söyledi. Ucuz atlattın.' },
      { t:'Kullan', odds:.5, win:{fx:{phy:2.5,health:-15}, msg:'Güçlendin ama sağlığın zarar gördü.'}, lose:{fx:{ban:30,fame:-20,coach:-30,moral:-25,health:-10}, msg:'Doping testi pozitif! Uzun men cezası.'} }
    ]},
  { id:'mentor', icon:'🧑‍🏫', title:'Genç Yetenek', w:3, cond:s=>s.p.age>=29,
    text:'Altyapıdan yeni çıkan bir genç senden yardım istiyor.',
    choices:[
      { t:'Kanatlarının altına al', fx:{captain:12,men:1.2,happy:6,coach:6}, msg:'Genç oyuncu seni idol olarak gösteriyor.' },
      { t:'Formamı kaptırmam', fx:{captain:-8,moral:2}, msg:'Soyunma odasında soğuk rüzgâr.' }
    ]},
  { id:'press', icon:'🎤', title:'Provokatif Soru', w:3, cond:s=>s.career.matches>3,
    text:'Gazeteci soruyor: "Takımda en iyisi sensin, diğerleri sana yetişemiyor mu?"',
    choices:[
      { t:'"Biz bir takımız"', fx:{captain:8,coach:5}, msg:'Takım arkadaşların memnun.' },
      { t:'"Haklısınız"', fx:{fame:7,captain:-14,coach:-6,followers:.1}, msg:'Manşetlik açıklama!' },
      { t:'Gülüp geç', fx:{fame:1,moral:2}, msg:'Kriz çıkmadı.' }
    ]},
  { id:'speed', icon:'🚓', title:'Gece Sürüşü', w:2, cond:s=>s.assets.some(a=>['sport','hyper'].includes(a)),
    text:'Boş yolda yeni araban seni hız yapmaya davet ediyor.',
    choices:[
      { t:'Kurallara uy', fx:{men:.4,family:3}, msg:'Eve sağ salim vardın.' },
      { t:'Gaza bas', odds:.65, win:{fx:{happy:5,money:-800}, msg:'Radara yakalandın, ceza ödedin.'}, lose:{fx:{injury:3,health:-22,fame:-6,coach:-20,money:-60000}, msg:'Kaza yaptın! Sakatlandın.'} }
    ]},
  { id:'advisor', icon:'🧾', title:'"Garantili" Yatırım', w:2, cond:s=>s.p.money>50000,
    text:'Bir tanıdık üç ayda parayı ikiye katlayacağını söylüyor.',
    choices:[
      { t:'Uzak dur', fx:{men:.5}, msg:'Paran güvende.' },
      { t:'Nakdinin %30\'unu ver', odds:.25, win:{fx:{moneyPct:.45,happy:8}, msg:'İnanılmaz ama tuttu!'}, lose:{fx:{moneyPct:-.3,moral:-12,happy:-10}, msg:'Dolandırıldın.'} }
    ]},
  { id:'charity', icon:'🎗️', title:'Yardım Maçı', w:2, cond:s=>s.p.fame>10,
    text:'Deprem bölgesi için düzenlenen yardım maçına davetlisin.',
    choices:[
      { t:'Oyna ve bağış yap', fx:{wageX:-.05,fame:7,happy:10,fit:-5}, flag:'donate', msg:'Herkes seni alkışladı.' },
      { t:'Sadece oyna', fx:{fame:4,happy:5,fit:-5}, msg:'Güzel bir gündü.' },
      { t:'Katılma', fx:{fame:-2}, msg:'Yokluğun fark edildi.' }
    ]},
  { id:'agentpoach', icon:'💼', title:'Rakip Menajer', w:2, cond:s=>s.agent!=='super' && s.p.ovr>68,
    text:'Ünlü bir menajer seni portföyüne katmak istiyor.',
    choices:[
      { t:'Süper menajere geç', fx:{agent:-10,fame:3}, flag:'superAgent', msg:'Artık büyük masalarda temsil ediliyorsun.' },
      { t:'Sadık kal', fx:{agent:15,men:.4}, msg:'Menajerin bunu unutmayacak.' }
    ]},
  { id:'latepay', icon:'⏳', title:'Maaşlar Gecikti', w:4, cond:s=>LEAGUE[leagueOf(s.contract.club)].prestige<=1,
    text:'Kulüp iki aydır ödeme yapamıyor. Soyunma odası gergin.',
    choices:[
      { t:'Sabret', fx:{captain:8,coach:8,moral:-6}, msg:'Kulüp sadakatini not etti.' },
      { t:'Resmi şikayet', fx:{wageX:.15,coach:-10,fame:-1}, msg:'Alacağını aldın, ilişkiler soğudu.' }
    ]},
  { id:'legend', icon:'🐐', title:'Efsaneden Ders', w:2, cond:s=>s.p.age<=23,
    text:'Kulüp efsanesi antrenmanı izliyor: "Kal, sana bir şeyler göstereyim."',
    choices:[
      { t:'Saatlerce çalış', fx:{tec:1.6,men:1,fit:-12}, msg:'Paha biçilemez bir ders aldın.' },
      { t:'Kısaca dinle', fx:{men:.7,moral:4}, msg:'Güzel tavsiyeler aldın.' }
    ]},
  { id:'videogame', icon:'🎮', title:'Oyun Kapağı', w:3, cond:s=>s.p.fame>=75,
    text:'Dünyaca ünlü bir futbol oyunu seni kapağa koymak istiyor.',
    choices:[
      { t:'Elbette!', fx:{wageX:.3,fame:8,followers:.25,happy:8}, msg:'Yüzün milyonlarca evde.' },
      { t:'Daha yüksek ücret iste', odds:.6, win:{fx:{wageX:.6,fame:8,followers:.2}, msg:'Pazarlığı kazandın.'}, lose:{fx:{agent:-5}, msg:'Kapağa rakibin çıktı.'} }
    ]},
  { id:'gaming', icon:'🕹️', title:'Uykusuz Gece', w:2, cond:s=>s.p.age<=24,
    text:'Maçtan önceki gece arkadaşların oyun turnuvasına çağırıyor.',
    choices:[
      { t:'Erken yat', fx:{fit:8,coach:3}, msg:'Dinç uyandın.' },
      { t:'Bir el daha...', fx:{happy:7,fit:-14,coach:-5}, msg:'Antrenmanda esneyip durdun.' }
    ]},
  { id:'docu', icon:'🎥', title:'Belgesel Teklifi', w:2, cond:s=>s.p.fame>=60,
    text:'Bir dijital platform hayatını belgesel yapmak istiyor.',
    choices:[
      { t:'Kameralara kapını aç', fx:{wageX:.25,fame:9,followers:.2,partner:-8,fit:-4}, msg:'Belgesel rekor izlendi.' },
      { t:'Özel hayat özel kalır', fx:{partner:8,family:8,happy:5}, msg:'Huzurunu korudun.' }
    ]},
  { id:'pain', icon:'⚡', title:'Kasıkta Ağrı', w:3, cond:s=>s.p.fit<70,
    text:'Isınmada bir ağrı hissettin. Büyük bir maç yaklaşıyor.',
    choices:[
      { t:'Doktora söyle', fx:{health:10,fit:12,coach:2}, msg:'Kısa dinlenmeyle atlattın.' },
      { t:'Dişini sık', odds:.55, win:{fx:{coach:10,captain:8,moral:8}, msg:'Kahraman gibi oynadın.'}, lose:{fx:{injury:2,health:-15}, msg:'Kas yırtığı!'} }
    ]},
  { id:'newcoach', icon:'🔄', title:'Teknik Direktör Değişti', w:2, cond:s=>s.contract.role!=='youth',
    text:'Yönetim hocayla yolları ayırdı. Yeni teknik direktör ilk antrenmanda herkesi izliyor.',
    choices:[
      { t:'Ekstra efor göster', fx:{setCoach:62,fit:-10,tec:.3}, msg:'İlk izlenim harika.' },
      { t:'Normal devam et', fx:{setCoach:50}, msg:'Kendini kanıtlaman gerekecek.' },
      { t:'Eski hocayı öv', fx:{setCoach:35,captain:6,fame:2}, msg:'Yeni hoca bunu duydu.' }
    ]},
  { id:'language', icon:'🗣️', title:'Yeni Ülke, Yeni Dil', w:4, cond:s=>LEAGUE[leagueOf(s.contract.club)].country!==s.p.nation,
    text:'Soyunma odasında konuşulanları anlamakta zorlanıyorsun.',
    choices:[
      { t:'Özel ders al', fx:{money:-4000,men:1.2,captain:10,coach:6}, msg:'Uyumun hızlandı.' },
      { t:'Futbolun dili yeter', fx:{captain:-6,happy:-5}, msg:'Biraz yalnız kaldın.' }
    ]},
  { id:'fanclash', icon:'📣', title:'Taraftar Tepkisi', w:2, cond:s=>s.p.moral<55,
    text:'Tesis çıkışında bir grup taraftar yolunu kesiyor.',
    choices:[
      { t:'İnip konuş', odds:.7, win:{fx:{fame:4,moral:10,captain:4}, msg:'Samimiyetin havayı değiştirdi.'}, lose:{fx:{moral:-10,happy:-6}, msg:'Tartışma büyüdü.'} },
      { t:'Camı kapat, geç', fx:{moral:-4,fame:-2}, msg:'Video kısa sürede yayıldı.' }
    ]},
  { id:'dualnat', icon:'🛂', title:'Çifte Vatandaşlık Daveti', w:3, cond:s=>!s.flags.natLocked && s.p.age<=22 && s.career.caps===0 && s.p.ovr>=72,
    text:'İkinci vatandaşlığın olan ülke federasyonu seni A Milli Takıma davet etmek istiyor.',
    choices:[
      { t:'Mevcut ülkeme sadığım', fx:{fame:4,moral:6}, flag:'natLocked', msg:'Kararın ülkende büyük sevinçle karşılandı.' },
      { t:'Ülke değiştir', fx:{fame:2,moral:4}, flag:'switchNat', msg:'Yeni milli takım formasıyla sahaya çıkmaya hazırsın!' }
    ]}
];

/* ===================== 2) ARAÇLAR & WEB AUDIO SES ===================== */
const $ = q => document.querySelector(q);
const rnd = (a, b) => a + Math.random() * (b - a);
const ri = (a, b) => Math.floor(rnd(a, b + 1));
const chance = p => Math.random() < p;
const pick = a => a[Math.floor(Math.random() * a.length)];
const clamp = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v));
const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));
const poisson = l => { const L = Math.exp(-l); let k = 0, p = 1; do { k++; p *= Math.random(); } while (p > L && k < 12); return k - 1; };
const fmt = v => {
  const a = Math.abs(v), s = v < 0 ? '-' : '';
  if (a >= 1e9) return s + (a / 1e9).toFixed(2) + 'B €';
  if (a >= 1e6) return s + (a / 1e6).toFixed(a >= 1e7 ? 1 : 2) + 'M €';
  if (a >= 1e3) return s + Math.round(a / 1e3) + 'K €';
  return s + Math.round(a) + ' €';
};
const num = v => v >= 1e6 ? (v / 1e6).toFixed(1) + 'M' : v >= 1e3 ? Math.round(v / 1e3) + 'K' : String(Math.round(v));
const hue = s => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 360, 7);
const badge = n => `<span class="badge" style="background:hsl(${hue(n)} 55% 32%)">${esc(n.replace(/^(Al-|1\. )/, '').slice(0, 3).toLocaleUpperCase('tr'))}</span>`;

let audioCtx = null;
function playSfx(type) {
  if (S && S.settings && S.settings.mute) return;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!audioCtx) audioCtx = new AC();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain); gain.connect(audioCtx.destination);
    if (type === 'whistle') {
      osc.type = 'sine'; osc.frequency.setValueAtTime(2800, now); osc.frequency.exponentialRampToValueAtTime(2400, now + 0.18);
      gain.gain.setValueAtTime(0.08, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      osc.start(now); osc.stop(now + 0.2);
    } else if (type === 'kick') {
      osc.type = 'triangle'; osc.frequency.setValueAtTime(160, now); osc.frequency.exponentialRampToValueAtTime(45, now + 0.12);
      gain.gain.setValueAtTime(0.18, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
      osc.start(now); osc.stop(now + 0.13);
    } else if (type === 'goal') {
      osc.type = 'sawtooth'; osc.frequency.setValueAtTime(330, now); osc.frequency.setValueAtTime(440, now + 0.12); osc.frequency.setValueAtTime(660, now + 0.24);
      gain.gain.setValueAtTime(0.1, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
      osc.start(now); osc.stop(now + 0.55);
    } else if (type === 'post') {
      osc.type = 'square'; osc.frequency.setValueAtTime(520, now); osc.frequency.exponentialRampToValueAtTime(180, now + 0.25);
      gain.gain.setValueAtTime(0.12, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
      osc.start(now); osc.stop(now + 0.26);
    }
  } catch (e) { /* ses engellendi */ }
}

/* ===================== 3) OYUN MANTIĞI ===================== */
const SAVE_KEY = 'futbolKariyer_v2';
const SLOT_KEY = i => `${SAVE_KEY}_slot_${i}`;
const HOF_KEY = 'futbolKariyer_efsaneler';
let S = null;
let tab = 'home';
let busy = false;
let tableLeague = null;

const store = {
  get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* depolama kapalı */ } },
  del(k) { try { localStorage.removeItem(k); } catch (e) { /* yok say */ } }
};
const save = () => {
  if (!S) return;
  S.savedAt = new Date().toLocaleString('tr-TR');
  store.set(SAVE_KEY, S);
  if (S.slot) store.set(SLOT_KEY(S.slot), S);
};

/* ---------- Kulüp yardımcıları ---------- */
function leagueOf(club) {
  for (const id in S.world) if (S.world[id].some(c => c[0] === club)) return id;
  return 'tr1';
}
function strOf(club) {
  for (const id in S.world) { const c = S.world[id].find(x => x[0] === club); if (c) return c[1]; }
  return 62;
}
const leagueAvg = id => S.world[id].reduce((a, c) => a + c[1], 0) / S.world[id].length;
const seasonLabel = () => `${S.year}/${String(S.year + 1).slice(2)}`;

/* ---------- Oyuncu hesapları ---------- */
function calcOvr(p) {
  const w = POSITIONS[p.pos].w;
  return Math.round(clamp(p.tec * w.tec + p.phy * w.phy + p.men * w.men, 1, 99));
}
function marketValue() {
  const p = S.p, a = p.age;
  const ageM = a <= 21 ? 1.5 : a <= 24 ? 1.3 : a <= 28 ? 1 : a <= 30 ? .7 : a <= 32 ? .42 : a <= 34 ? .22 : .08;
  return Math.round(Math.max(25000, 150000 * Math.exp((p.ovr - 50) / 6) * ageM * (.8 + p.fame / 250)) / 1000) * 1000;
}
function injuryRisk() {
  const p = S.p;
  if (S.gameMode === 'ironman') return 2;
  let r = 8 + (100 - p.fit) * .45 + (100 - p.health) * .3 + Math.max(0, p.age - 29) * 3;
  if (S.assets.includes('physio')) r *= .65;
  if (S.traits.includes('iron')) r *= .7;
  return Math.round(clamp(r, 2, 95));
}
function wageFor(club, role) {
  const lid = leagueOf(club), L = LEAGUE[lid], p = S.p;
  if (role === 'youth') return Math.round((12000 + L.prestige * 9000) / 1000) * 1000;
  const mult = { rot:.6, first:1, star:1.7 }[role];
  const loyalBonus = (S.gameMode === 'oneclub' && (S.flags.loyal || 0) >= 3) ? 1.25 : 1;
  const w = L.wage * Math.exp((p.ovr - leagueAvg(lid)) / 9) * Math.exp((strOf(club) - leagueAvg(lid)) / 24) * mult * loyalBonus * (.9 + p.fame / 300);
  return Math.round(clamp(w, L.wage * .12, 90e6) / 1000) * 1000;
}
const roleFor = club => {
  const d = S.p.ovr - strOf(club);
  if (S.p.age <= 18 && d < -12) return 'youth';
  return d >= 3 ? 'star' : d >= -4 ? 'first' : 'rot';
};
const clauseFor = wage => Math.round(Math.max(marketValue() * rnd(1.8, 2.8), wage * 5) / 1000) * 1000;

function log(text, type = '') {
  S.log.unshift({ t: text, k: type, d: `${MONTHS[Math.min(S.month, 9)]} ${seasonLabel()}` });
  if (S.log.length > 100) S.log.length = 100;
}

function applyFx(fx) {
  const p = S.p;
  for (const [k, v] of Object.entries(fx || {})) {
    if (['tec','phy','men'].includes(k)) {
      const gain = v > 0 && p.ovr >= p.potential ? v * .2 : v;
      p[k] = clamp(p[k] + gain, 1, 99);
    }
    else if (['fit','moral','health','happy','fame','sho','pas'].includes(k)) p[k] = clamp(p[k] + v);
    else if (['coach','agent','captain','family'].includes(k)) S.rel[k] = clamp(S.rel[k] + v);
    else if (k === 'partner') {
      if (S.rel.partner === null) { if (v > 20) S.rel.partner = v; }
      else S.rel.partner = clamp(S.rel.partner + v);
    }
    else if (k === 'setCoach') S.rel.coach = v;
    else if (k === 'money') p.money += v;
    else if (k === 'moneyPct') p.money += Math.round(Math.max(0, p.money) * v);
    else if (k === 'wageX') p.money += Math.round(S.contract.wage * v);
    else if (k === 'followers') p.followers = Math.max(0, Math.round(p.followers * (1 + v) + (v > 0 ? p.fame * 80 * v * 10 : 0)));
    else if (k === 'injury') S.injury = S.gameMode === 'ironman' ? 0 : Math.max(S.injury, v);
    else if (k === 'ban') S.ban += v;
  }
  p.ovr = calcOvr(p);
}

/* ---------- Yeni kariyer ---------- */
function newGame(o) {
  const nation = NATION[o.nation];
  const age = o.age === 'r' ? ri(16, 18) : +o.age;
  const gMode = o.gameMode || 'normal';
  const base = gMode === 'zero' ? 40 + ri(0, 4) : 46 + (age - 16) * 3 + ri(0, 7);
  const talent = gMode === 'zero' ? ri(91, 98) : chance(.12) ? ri(90, 96) : chance(.4) ? ri(83, 89) : ri(77, 83);
  const world = {};
  LEAGUES.forEach(l => world[l.id] = l.clubs.map(c => [...c]));
  S = {
    mode:'player',
    gameMode: gMode,
    slot: o.slot || 1,
    settings: { match2D: true, mute: false },
    p:{ name:o.name, age, nation:nation.id, pos:o.pos, foot:o.foot, jersey:ri(7, 29),
        tec:base + ri(-3, 6), phy:base + ri(-4, 4), men:base + ri(-5, 3), sho:ri(5, 20), pas:ri(5, 20),
        potential:talent, fit:90, moral:75, health:95, happy:70, fame:3, money:5000, followers:ri(200, 900), ovr:0 },
    world, year:2026, month:0, ap:3, injury:0, ban:0,
    rel:{ coach:50, agent:55, captain:45, family:80, partner:null }, married:false, kids:0,
    agent:'cousin', flags:{}, assets:[], invest:{}, sponsors:[], traits:[], ach:[], offers:[], log:[], history:[], seen:{},
    career:{ matches:0, goals:0, assists:0, yellow:0, red:0, motm:0, caps:0, natGoals:0, cs:0, clutch:0, trophies:[], awards:[], earnings:0, peakOvr:0, peakValue:0 },
    rival:{ name:`${pick(['Mateo','Lucas','Kerem','Jonas','Enzo','Youssef','Rafael','Luka','Deniz','Marco'])} ${pick(['Silva','Yıldız','Moreau','Berg','Rossi','Kaya','Santos','Novak','Diallo','Aydın'])}`, ovr:0, goals:0, trophies:0, pot:clamp(talent + ri(-4, 5), 78, 97) },
    euroQual:null
  };
  S.p.ovr = calcOvr(S.p);
  S.rival.ovr = S.p.ovr + ri(0, 3);
  let club = o.club;
  if (!club) {
    const pool = S.world[o.league].slice().sort((a, b) => a[1] - b[1]);
    club = pick(pool.slice(0, Math.ceil(pool.length * .6)))[0];
  }
  const role = strOf(club) - S.p.ovr > 10 ? 'youth' : 'rot';
  const wage = wageFor(club, role);
  S.contract = { club, wage, years:3, role, clause:clauseFor(wage) };
  S.freeAgent = false;
  S.flags.abroad = LEAGUE[leagueOf(club)].country !== S.p.nation;
  S.flags.loyal = 0;
  setupSeason();
  log(`✍️ ${club} ile ilk sözleşmeni imzaladın (${ROLES[role]} · #${S.p.jersey}). Yolun açık olsun, ${S.p.name}!`, 'gold');
  tab = 'home'; tableLeague = null;
  save(); render(); window.scrollTo(0, 0);
}

/* ---------- Sezon kurulumu ---------- */
const emptyRec = () => ({ m:0, g:0, a:0 });
function setupSeason() {
  const lid = leagueOf(S.contract.club), L = LEAGUE[lid];
  const order = S.world[lid].map(c => c[0]).sort(() => Math.random() - .5);
  const table = {};
  order.forEach(n => table[n] = { p:0, w:0, d:0, l:0, gf:0, ga:0, pts:0 });
  S.season = {
    league:lid, order, table,
    st:{ matches:0, goals:0, assists:0, yellow:0, red:0, motm:0, cs:0, rSum:0, youth:0, youthR:0 },
    comp:{ lig:emptyRec(), kupa:emptyRec(), avrupa:emptyRec(), milli:emptyRec() },
    cup:{ alive:true, round:0 },
    euro:L.europe ? euroFor(S.contract.club) : null
  };
}
function euroFor(club) {
  const lid = leagueOf(club), L = LEAGUE[lid];
  if (S.euroQual && S.euroQual.league === lid && S.euroQual.map[club] !== undefined) {
    const id = S.euroQual.map[club];
    return id ? { id, pts:0, played:0, alive:true, round:0 } : null;
  }
  const pos = S.world[lid].slice().sort((a, b) => b[1] - a[1]).findIndex(c => c[0] === club) + 1;
  const id = euroByPos(L, pos);
  return id ? { id, pts:0, played:0, alive:true, round:0 } : null;
}
function euroByPos(L, pos) {
  const big = L.prestige >= 4;
  if (pos <= (big ? 4 : L.id === 'tsl' ? 1 : 2)) return 'ucl';
  if (pos <= (big ? 5 : 3)) return 'uel';
  if (pos <= (big ? 6 : 4)) return 'uecl';
  return null;
}
const EURO_NAMES = { ucl:'Şampiyonlar Ligi', uel:'Avrupa Ligi', uecl:'Konferans Ligi' };
function euroOpponent(id, stage) {
  const [lo, hi] = { ucl:[76, 92], uel:[71, 82], uecl:[65, 77] }[id];
  const all = [];
  LEAGUES.filter(l => l.europe).forEach(l => S.world[l.id].forEach(c => {
    if (c[0] !== S.contract.club && c[1] >= lo + stage * 2 && c[1] <= hi) all.push(c);
  }));
  return all.length ? pick(all) : ['Avrupa Devi', hi - 2];
}

/* ---------- Lig simülasyonu ---------- */
const totalRounds = n => Math.min(2 * (n - 1), n === 30 ? 34 : 46);
function roundPairs(order, r) {
  const n = order.length, rot = order.slice(1), k = r % (n - 1);
  const arr = [order[0], ...rot.slice(k), ...rot.slice(0, k)];
  const flip = (r >= n - 1) !== (r % 2 === 1);
  const out = [];
  for (let i = 0; i < n / 2; i++) out.push(flip ? [arr[n - 1 - i], arr[i]] : [arr[i], arr[n - 1 - i]]);
  return out;
}
function monthRounds(m) {
  const R = totalRounds(S.season.order.length);
  const from = Math.floor(R * m / 10), to = Math.floor(R * (m + 1) / 10);
  return Array.from({ length: to - from }, (_, i) => from + i);
}
function score(a, b, home = 0) {
  return [
    poisson(clamp(1.3 * Math.exp((a + home - b) / 17), .15, 4.5)),
    poisson(clamp(1.3 * Math.exp((b - a - home) / 17), .15, 4.5))
  ];
}
function record(home, away, hg, ag) {
  const t = S.season.table;
  [[home, hg, ag], [away, ag, hg]].forEach(([n, f, a]) => {
    const r = t[n]; if (!r) return;
    r.p++; r.gf += f; r.ga += a;
    if (f > a) { r.w++; r.pts += 3; } else if (f === a) { r.d++; r.pts++; } else r.l++;
  });
}
function standings() {
  return Object.entries(S.season.table).sort(([an, a], [bn, b]) =>
    b.pts - a.pts || (b.gf - b.ga) - (a.gf - a.ga) || b.gf - a.gf || strOf(bn) - strOf(an));
}

/* ---------- Maç motoru & 2D Sahne ---------- */
function effOvr() {
  const p = S.p;
  return p.ovr + (p.moral - 65) * .07 + (p.fit - 75) * .08 + (S.traits.includes('leader') ? 1 : 0);
}
function willPlay(national) {
  if (S.injury > 0) return false;
  if (national) return chance(clamp(.6 + (effOvr() - NATION[S.p.nation].str) * .05, .25, .95));
  if (S.ban > 0 || S.contract.role === 'youth') return false;
  const base = { rot:.42, first:.82, star:.95 }[S.contract.role];
  let pr = base + (S.p.ovr - strOf(S.contract.club)) * .018 + (S.rel.coach - 55) * .004;
  if (S.p.fit < 45) pr -= .25;
  return chance(clamp(pr, .05, .97));
}
function performance(gf, ga, teamStr, oppStr) {
  const p = S.p, P = POSITIONS[p.pos], eff = effOvr();
  const sub = chance(S.contract.role === 'rot' ? .4 : .07);
  const mins = sub ? .4 : 1;
  const form = clamp(1 + (eff - teamStr) / 22, .45, 1.9) * mins;
  const gShare = clamp(P.goal * form * (1 + p.sho / 350 + (S.traits.includes('finisher') ? .1 : 0)), 0, .72);
  const aShare = clamp(P.assist * form * (1 + p.pas / 350 + (S.traits.includes('maestro') ? .1 : 0)), 0, .6);
  let goals = 0, assists = 0;
  for (let i = 0; i < gf; i++) {
    if (chance(gShare)) goals++;
    else if (chance(aShare)) assists++;
  }
  const yellow = chance(P.yc * mins) ? 1 : 0;
  const red = chance(P.rc * mins) ? 1 : 0;
  const defensive = p.pos === 'GK' || p.pos === 'CB';
  let rating = 6.7 + (eff - oppStr) * .022 + goals * .85 + assists * .5 + (gf > ga ? .3 : gf < ga ? -.3 : 0) + rnd(-.55, .55);
  if (defensive) rating += ga === 0 ? .75 : -ga * .12 + .2;
  if (red) rating -= 1.2;
  rating = Math.round(clamp(rating, 6, 10) * 10) / 10;
  return { goals, assists, yellow, red, rating, motm: rating >= 8.2 && chance(.65), cs: defensive && ga === 0 && !sub, sub };
}
function addStats(perf, comp) {
  const st = S.season.st, c = S.career;
  st.matches++; st.goals += perf.goals; st.assists += perf.assists; st.yellow += perf.yellow; st.red += perf.red; st.rSum += perf.rating;
  S.season.comp[comp].m++; S.season.comp[comp].g += perf.goals; S.season.comp[comp].a += perf.assists;
  c.matches++; c.goals += perf.goals; c.assists += perf.assists; c.yellow += perf.yellow; c.red += perf.red;
  if (perf.motm) { st.motm++; c.motm++; }
  if (perf.cs) { st.cs++; c.cs++; }
  if (comp === 'milli') { c.caps++; c.natGoals += perf.goals; }
  S.p.fit = clamp(S.p.fit - (perf.sub ? 2 : ri(4, 8) + (S.p.age > 31 ? 2 : 0)));
  S.p.moral = clamp(S.p.moral + (perf.rating >= 8 ? 3 : perf.rating < 6.4 ? -3 : 0));
  S.p.fame = clamp(S.p.fame + (perf.goals * .18 + (perf.motm ? .4 : 0)) * (LEAGUE[S.season.league].prestige / 4) * (1 - S.p.fame / 125));
  S.p.followers += Math.round((perf.goals * 900 + perf.assists * 400 + (perf.motm ? 1500 : 0)) * LEAGUE[S.season.league].prestige * (1 + S.p.fame / 20));
  if (perf.red) S.ban += 1;
}
const perfText = x => [x.goals ? `⚽${x.goals}` : '', x.assists ? `🅰️${x.assists}` : '', x.yellow ? '🟨' : '', x.red ? '🟥' : '', x.motm ? '⭐' : ''].filter(Boolean).join(' ');

/* ---------- 2D Oynanabilir Kritik An & Penaltı Canvas Motoru ---------- */
function play2DScenario({ title, prompt, mode, isKeeper }) {
  return new Promise(resolve => {
    const o = $('#overlay');
    o.innerHTML = `<div class="modal" role="dialog" aria-modal="true">
      <div class="icon">${mode === 'penalty' ? '🥅' : '⚡'}</div>
      <h3>${esc(title)}</h3>
      <div class="body">
        <p class="small">${esc(prompt)}</p>
        <canvas id="pitch2d" width="320" height="190" style="width:100%;max-width:340px;border-radius:10px;border:2px solid #2e6f40;touch-action:none;display:block;margin:8px auto;background:#166534"></canvas>
        <p id="hint2d" class="small muted center">${isKeeper ? 'Kaleyi korumak için sağa/sola dokun veya kaydır!' : 'Topa yön ve falso vermek için sahada parmağını kaydır (veya dokun)!'}</p>
        <div class="row" style="justify-content:center;margin-top:6px">
          <button class="btn sm" data-dir="left">⬅️ Sol Köşe</button>
          <button class="btn sm" data-dir="center">⬆️ Orta / Aşırtma</button>
          <button class="btn sm" data-dir="right">➡️ Sağ Köşe</button>
        </div>
      </div>
    </div>`;
    o.classList.add('show');
    playSfx('whistle');

    const cvs = $('#pitch2d');
    const ctx = cvs.getContext('2d');
    const W = cvs.width, H = cvs.height;
    let ball = { x: W / 2, y: H - 34, vx: 0, vy: 0, curve: 0 };
    let keeper = { x: W / 2, y: 26, targetX: W / 2 };
    let defenders = mode === 'penalty' ? [] : [
      { x: W * 0.36, y: 78, vx: 0.7 },
      { x: W * 0.64, y: 95, vx: -0.7 }
    ];
    let shotTaken = false, done = false, raf = null;
    let dragStart = null, dragCur = null;

    function drawPitch() {
      ctx.clearRect(0, 0, W, H);
      // Çim şeritleri
      for (let i = 0; i < 6; i++) {
        ctx.fillStyle = i % 2 === 0 ? '#15803d' : '#166534';
        ctx.fillRect(0, i * (H / 6), W, H / 6);
      }
      // Saha çizgileri
      ctx.strokeStyle = 'rgba(255,255,255,0.75)';
      ctx.lineWidth = 2;
      ctx.strokeRect(10, 14, W - 20, H - 20);
      // Ceza sahası
      ctx.strokeRect(W * 0.2, 14, W * 0.6, 68);
      // Kale
      ctx.fillStyle = 'rgba(255,255,255,0.2)';
      ctx.fillRect(W * 0.31, 4, W * 0.38, 10);
      ctx.strokeRect(W * 0.31, 4, W * 0.38, 10);

      // Nişan çizgisi
      if (dragStart && dragCur && !shotTaken) {
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = 3;
        ctx.setLineDash([5, 4]);
        ctx.beginPath();
        ctx.moveTo(ball.x, ball.y);
        const dx = dragCur.x - dragStart.x;
        const dy = dragCur.y - dragStart.y;
        ctx.lineTo(clamp(ball.x + dx * 1.4, 20, W - 20), clamp(ball.y + dy * 1.4, 10, H - 10));
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // Savunmacılar
      defenders.forEach(d => {
        ctx.fillStyle = '#ef4444';
        ctx.beginPath(); ctx.arc(d.x, d.y, 8, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.stroke();
      });

      // Kaleci
      ctx.fillStyle = '#facc15';
      ctx.beginPath(); ctx.arc(keeper.x, keeper.y, 9, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#111'; ctx.lineWidth = 1.5; ctx.stroke();

      // Oyuncu
      if (!isKeeper) {
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath(); ctx.arc(W / 2, H - 18, 9, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.stroke();
      }

      // Top
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(ball.x, ball.y, 6, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 1.5; ctx.stroke();
    }

    function finish(ok, msg) {
      if (done) return;
      done = true;
      cancelAnimationFrame(raf);
      playSfx(ok ? 'goal' : 'post');
      setTimeout(() => {
        o.classList.remove('show');
        o.innerHTML = '';
        resolve({ ok, msg });
      }, 650);
    }

    function launchShot(targetX, curve = 0, diveChoice = null) {
      if (shotTaken) return;
      shotTaken = true;
      playSfx('kick');
      const p = S.p;
      const skillBonus = ((isKeeper ? p.men : p.tec) - 65) * 0.005 + (S.traits.includes('clutch') ? 0.08 : 0);

      if (isKeeper) {
        const aiTarget = pick([W * 0.35, W * 0.5, W * 0.65]);
        keeper.targetX = diveChoice === 'left' ? W * 0.35 : diveChoice === 'right' ? W * 0.65 : W * 0.5;
        const flight = 26;
        ball.vx = (aiTarget - ball.x) / flight;
        ball.vy = (14 - ball.y) / flight;
        ball.saveRoll = Math.abs(keeper.targetX - aiTarget) < 25 ? chance(clamp(0.75 + skillBonus, 0.4, 0.95)) : chance(0.12);
      } else {
        const flight = 28;
        const clampedX = clamp(targetX, W * 0.24, W * 0.76);
        ball.vx = (clampedX - ball.x) / flight;
        ball.vy = (12 - ball.y) / flight;
        ball.curve = curve;
        const aiDive = pick([W * 0.35, W * 0.5, W * 0.65]);
        keeper.targetX = aiDive;
        ball.skillBonus = skillBonus;
      }
    }

    function step() {
      defenders.forEach(d => {
        d.x += d.vx;
        if (d.x < W * 0.25 || d.x > W * 0.75) d.vx *= -1;
      });
      if (shotTaken && !done) {
        ball.x += ball.vx + ball.curve;
        ball.y += ball.vy;
        keeper.x += (keeper.targetX - keeper.x) * 0.16;

        // Savunma bloğu kontrolü
        if (!isKeeper && defenders.some(d => Math.hypot(d.x - ball.x, d.y - ball.y) < 12)) {
          drawPitch();
          return finish(false, 'Savunma şutunu blokladı!');
        }

        // Kale çizgisi kontrolü
        if (ball.y <= 16) {
          const inGoal = ball.x > W * 0.32 && ball.x < W * 0.68;
          const keeperCaught = Math.abs(keeper.x - ball.x) < 16;
          drawPitch();
          if (isKeeper) {
            return finish(ball.saveRoll, ball.saveRoll ? 'Muhteşem kurtarış!' : 'Top ağlara gitti...');
          }
          if (!inGoal) return finish(false, 'Top direkten / dışarıdan auta gitti!');
          if (keeperCaught && !chance(clamp(0.35 + (ball.skillBonus || 0), 0.15, 0.85))) {
            return finish(false, 'Kaleci köşeden çıkardı!');
          }
          return finish(true, 'GOOOOL! Ağları sarstın!');
        }
      }
      drawPitch();
      raf = requestAnimationFrame(step);
    }

    const getPos = e => {
      const r = cvs.getBoundingClientRect();
      const pt = e.touches ? e.touches[0] : e;
      return { x: (pt.clientX - r.left) * (W / r.width), y: (pt.clientY - r.top) * (H / r.height) };
    };

    cvs.onpointerdown = e => { dragStart = getPos(e); dragCur = dragStart; };
    cvs.onpointermove = e => { if (dragStart) dragCur = getPos(e); };
    cvs.onpointerup = e => {
      if (!dragStart) return;
      const end = dragCur || getPos(e);
      const dx = end.x - dragStart.x;
      dragStart = null; dragCur = null;
      if (isKeeper) {
        launchShot(W / 2, 0, dx < -15 ? 'left' : dx > 15 ? 'right' : 'center');
      } else {
        const target = Math.abs(dx) < 8 ? end.x : clamp(ball.x + dx * 1.4, W * 0.25, W * 0.75);
        launchShot(target, clamp(dx * 0.008, -0.7, 0.7));
      }
    };

    o.querySelectorAll('[data-dir]').forEach(b => b.onclick = () => {
      const d = b.dataset.dir;
      if (isKeeper) launchShot(W / 2, 0, d);
      else launchShot(d === 'left' ? W * 0.35 : d === 'right' ? W * 0.65 : W * 0.5, d === 'left' ? -0.25 : d === 'right' ? 0.25 : 0);
    });

    raf = requestAnimationFrame(step);
  });
}

async function criticalMoment(title) {
  const p = S.p;
  if (S.settings && S.settings.match2D !== false) {
    const isKeeper = p.pos === 'GK' || p.pos === 'CB';
    const weather = pick(['Açık', 'Yağmurlu', 'Rüzgarlı', 'Gece Maçı']);
    if (window.Match3D) {
      const res3d = await window.Match3D.play({
        title,
        prompt: isKeeper ? '3D Sahne: Rakip kaleye sızdı! Müdahale yönünü seç.' : '3D Sahne: Ceza sahası önündesin! Şutunu gönder.',
        mode: 'open',
        isKeeper,
        skill: isKeeper ? p.men : p.tec,
        weather
      });
      if (res3d.ok) S.career.clutch++;
      await modal({ icon: res3d.ok ? '🔥' : '😖', title: res3d.ok ? '3D BAŞARI!' : 'Olmadı...',
        body: esc(res3d.msg), buttons:[{ t:'Devam', v:0, c:'primary' }] });
      return res3d.ok;
    }
    const isKeeper = p.pos === 'GK' || p.pos === 'CB';
    const prompt = isKeeper ? 'Rakip forvet kaleye sızdı! Müdahale yönünü seç.' : 'Ceza sahası önündesin, kaleyi gördün! Şutunu gönder.';
    const res = await play2DScenario({ title, prompt, mode:'open', isKeeper });
    if (res.ok) S.career.clutch++;
    await modal({ icon: res.ok ? '🔥' : '😖', title: res.ok ? (isKeeper ? 'KRİTİK MÜDAHALE!' : 'GOOOL!') : 'Olmadı...',
      body: esc(res.msg), buttons:[{ t:'Devam', v:0, c:'primary' }] });
    return res.ok;
  }
  const sets = {
    FW:{ text:'Ceza sahasında top sende, savunmacı üzerine geliyor!', opts:[['Köşeye plase','tec'],['Sert vur','phy'],['Boştaki arkadaşa ver','men']] },
    MF:{ text:'Orta sahada topu aldın, önün açılıyor!', opts:[['Uzaktan şut','tec'],['Adam eksilt','phy'],['Ara pası at','men']] },
    CB:{ text:'Rakip forvet tek başına kaleye gidiyor!', opts:[['Kayarak müdahale','tec'],['Omuz omuza yarış','phy'],['Açıyı kapat, bekle','men']] },
    GK:{ text:'Rakip forvet karşı karşıya! Ne yapıyorsun?', opts:[['Çizgide reflekse güven','tec'],['Fırlayıp kapat','phy'],['Açıyı hesapla','men']] }
  }[p.pos];
  const best = pick([0, 1, 2]);
  const i = await modal({ icon:'⚡', title, body:`${esc(sets.text)}<br><span class="muted small">Doğru seçim ve niteliklerin sonucu belirler.</span>`,
    buttons: sets.opts.map((o, k) => ({ t:`${o[0]} <span class="small">(${Math.round(p[o[1]])})</span>`, v:k })) });
  const attr = p[sets.opts[i][1]];
  const ok = chance(clamp(.3 + (attr - 65) * .012 + (i === best ? .25 : 0) + (S.traits.includes('clutch') ? .1 : 0), .1, .9));
  if (ok) S.career.clutch++;
  await modal({ icon: ok ? '🔥' : '😖', title: ok ? (p.pos === 'FW' || p.pos === 'MF' ? 'GOOOL!' : 'MUHTEŞEM!') : 'Olmadı...',
    body: ok ? 'Stadyum yıkılıyor!' : (p.pos === 'FW' || p.pos === 'MF' ? 'Fırsat kaçtı.' : 'Rakip golü buldu.'), buttons:[{ t:'Devam', v:0, c:'primary' }] });
  return ok;
}

async function penaltyShootout(title, opp) {
  const gk = S.p.pos === 'GK';
  if (S.settings && S.settings.match2D !== false) {
    if (window.Match3D) {
      const res3d = await window.Match3D.play({
        title: `${title} · Penaltılar`,
        prompt: gk ? `${opp} son penaltıyı atıyor! 3D kalede yön seç.` : '3D Penaltı: Köşeyi seç ve ağları salla!',
        mode: 'penalty',
        isKeeper: gk,
        skill: gk ? S.p.men : S.p.tec,
        weather: 'Gece Maçı'
      });
      if (res3d.ok) S.career.clutch++;
      S.p.moral = clamp(S.p.moral + (res3d.ok ? 12 : -12));
      await modal({ icon: res3d.ok ? '🏆' : '💔', title: res3d.ok ? 'TUR SENİN!' : 'Elendiniz...', body: esc(res3d.msg), buttons:[{ t:'Devam', v:0, c:'primary' }] });
      return res3d.ok;
    }
    const res = await play2DScenario({
      title: `${title} · Penaltılar`,
      prompt: gk ? `${opp} son penaltıyı atıyor! Uçacağın köşeyi seç.` : `Seri penaltılarda son atış sende! Topu ağlara gönder.`,
      mode: 'penalty',
      isKeeper: gk
    });
    if (res.ok) S.career.clutch++;
    S.p.moral = clamp(S.p.moral + (res.ok ? 12 : -12));
    await modal({ icon: res.ok ? '🏆' : '💔', title: res.ok ? 'TUR SENİN!' : 'Elendiniz...', body: esc(res.msg), buttons:[{ t:'Devam', v:0, c:'primary' }] });
    return res.ok;
  }
  const dirs = [{ t:'⬅️ Sol', v:0 }, { t:'⬆️ Orta', v:1 }, { t:'➡️ Sağ', v:2 }];
  const choice = await modal({ icon:'🥅', title, body: gk ? `Penaltılar! ${esc(opp)} son atışı kullanıyor. Hangi tarafa uçacaksın?` : `Penaltılar! Son atış sende. Nereye vuracaksın?`, buttons:dirs });
  const other = pick([0, 1, 1, 2, 0, 2]);
  let win;
  if (gk) win = other === choice ? chance(.85) : chance(.18);
  else win = other === choice ? chance(.25) : chance(clamp(.8 + (S.p.men - 70) * .006 + (S.traits.includes('clutch') ? .08 : 0), .55, .96));
  if (win) S.career.clutch++;
  await modal({ icon: win ? '🏆' : '💔', title: win ? (gk ? 'KURTARDIN!' : 'GOL! Tur senin!') : (gk ? 'Gol oldu...' : 'Kaçtı...'),
    body: gk ? `Şut ${['sola','ortaya','sağa'][other]} geldi.` : `Kaleci ${['sola','ortada','sağa'][other]} hamle yaptı.`, buttons:[{ t:'Devam', v:0, c:'primary' }] });
  S.p.moral = clamp(S.p.moral + (win ? 12 : -12));
  return win;
}

async function playMatch({ opp, oppStr, comp, label, teamStr, knockout, big, home = 0 }) {
  const national = comp === 'milli';
  const played = willPlay(national);
  const boost = played ? clamp((effOvr() - teamStr) * .09, -1.5, 2.5) : 0;
  let [gf, ga] = score(teamStr + boost, oppStr, home);
  let perf = null, crit = null;
  if (played) {
    if (big) {
      crit = await criticalMoment(`${label}: ${opp}`);
      if (S.p.pos === 'FW' || S.p.pos === 'MF') { if (crit) gf++; }
      else if (crit) ga = Math.max(0, ga - 1); else ga++;
    }
    perf = performance(crit && (S.p.pos === 'FW' || S.p.pos === 'MF') ? gf - 1 : gf, ga, teamStr, oppStr);
    if (crit && (S.p.pos === 'FW' || S.p.pos === 'MF')) { perf.goals++; perf.rating = Math.min(10, Math.round((perf.rating + .9) * 10) / 10); }
    else if (crit) perf.rating = Math.min(10, Math.round((perf.rating + .7) * 10) / 10);
  }
  let won = gf > ga, pens = '';
  if (knockout && gf === ga) {
    won = played ? await penaltyShootout(label, opp) : chance(.5);
    pens = won ? ' (pen. ✓)' : ' (pen. ✗)';
  }
  if (perf) addStats(perf, comp);
  else if (!national && S.ban > 0) S.ban--;
  return { gf, ga, won, played, perf, pens, opp, label };
}
function matchLine(r) {
  return { s:`${r.label} · ${r.opp} ${r.gf}-${r.ga}${r.pens}`, r: r.perf ? r.perf.rating : null, x: r.perf ? perfText(r.perf) : '' };
}

/* ---------- Bir ay oynat ---------- */
async function playMonth() {
  const m = S.month, c = S.contract, p = S.p, ss = S.season;
  const lines = [];
  const wasInjured = S.injury > 0;
  if (!S.offersFresh) S.offers = [];
  S.offersFresh = false;

  // Lig
  for (const r of monthRounds(m)) {
    for (const [h, a] of roundPairs(ss.order, r)) {
      if (h === c.club || a === c.club) {
        const home = h === c.club, opp = home ? a : h;
        const derby = DERBIES.some(d => d.includes(c.club) && d.includes(opp));
        const res = await playMatch({ opp, oppStr:strOf(opp), comp:'lig', label: derby ? '🔥 Derbi' : 'Lig', teamStr:strOf(c.club), home: home ? 3 : -3, big: derby ? chance(.6) : chance(.035) });
        record(h, a, home ? res.gf : res.ga, home ? res.ga : res.gf);
        lines.push(matchLine(res));
      } else {
        const [x, y] = score(strOf(h), strOf(a), 3);
        record(h, a, x, y);
      }
    }
  }

  // Yurt içi kupa
  const cupMonths = [2, 4, 6, 8, 9], cupNames = ['Son 32','Son 16','Çeyrek Final','Yarı Final','Final'];
  if (ss.cup.alive && cupMonths[ss.cup.round] === m) {
    const rnd_ = ss.cup.round, country = LEAGUE[ss.league].country;
    const pool = LEAGUES.filter(l => l.country === country).flatMap(l => S.world[l.id]).filter(x => x[0] !== c.club).sort((a, b) => a[1] - b[1]);
    const opp = pick(pool.slice(Math.floor(pool.length * rnd_ * .13)));
    const res = await playMatch({ opp:opp[0], oppStr:opp[1], comp:'kupa', label:`Kupa ${cupNames[rnd_]}`, teamStr:strOf(c.club), knockout:true, big: rnd_ === 4 || (rnd_ === 3 && chance(.4)) });
    lines.push(matchLine(res));
    if (!res.won) ss.cup.alive = false;
    else if (rnd_ === 4) { ss.cup.alive = false; await winTrophy(CUP_NAMES[country], res.played || ss.comp.kupa.m > 0); }
    ss.cup.round++;
  }

  // Avrupa kupaları
  const eu = ss.euro;
  if (eu && eu.alive) {
    const groupGames = [0, 1, 2, 2, 2, 1, 0, 0, 0, 0][m];
    for (let i = 0; i < groupGames; i++) {
      const opp = euroOpponent(eu.id, 0);
      const res = await playMatch({ opp:opp[0], oppStr:opp[1], comp:'avrupa', label:EURO_NAMES[eu.id], teamStr:strOf(c.club), home: i % 2 ? -3 : 3 });
      lines.push(matchLine(res));
      eu.played++; eu.pts += res.gf > res.ga ? 3 : res.gf === res.ga ? 1 : 0;
    }
    if (m === 5 && eu.pts < 10) { eu.alive = false; log(`${EURO_NAMES[eu.id]} lig aşamasında elendiniz (${eu.pts} puan).`, 'bad'); }
    const ko = { 6:'Son 16', 7:'Çeyrek Final', 8:'Yarı Final', 9:'Final' };
    if (eu.alive && ko[m]) {
      const opp = euroOpponent(eu.id, m - 6);
      const res = await playMatch({ opp:opp[0], oppStr:opp[1], comp:'avrupa', label:`${EURO_NAMES[eu.id]} ${ko[m]}`, teamStr:strOf(c.club) + 1, knockout:true, big: m === 9 || (m === 8 && chance(.5)) });
      lines.push(matchLine(res));
      if (!res.won) eu.alive = false;
      else if (m === 9) { eu.alive = false; await winTrophy(EURO_NAMES[eu.id], res.played || ss.comp.avrupa.m > 0); }
    }
  }

  // Milli takım
  const nat = NATION[p.nation];
  if ([1, 2, 3, 7].includes(m) && isCalled()) {
    for (let i = 0; i < 2; i++) {
      const opp = pick(NATIONS.filter(n => n.id !== nat.id));
      const res = await playMatch({ opp:`${opp.flag} ${opp.name}`, oppStr:opp.str, comp:'milli', label:'Milli Maç', teamStr:nat.str });
      lines.push(matchLine(res));
    }
  }

  // Altyapı maçları
  if (c.role === 'youth' && S.injury === 0) {
    const n = ri(2, 4);
    let goals = 0, sum = 0;
    for (let i = 0; i < n; i++) {
      const g = chance(POSITIONS[p.pos].goal * 1.2) ? ri(1, 2) : 0;
      goals += g; sum += clamp(7 + (p.ovr - 54) * .04 + g * .6 + rnd(-.5, .5), 6, 10);
    }
    ss.st.youth += n; ss.st.youthR += sum;
    lines.push({ s:`U19 Ligi · ${n} maç${goals ? `, ${goals} gol` : ''}`, r: Math.round(sum / n * 10) / 10, x:'' });
  }

  if (lines.length) S.log.unshift({ k:'match', d:`${MONTHS[m]} ${seasonLabel()}`, lines });

  // Sakatlık
  if (!S.injury && S.gameMode !== 'ironman' && (lines.length || chance(.3)) && chance(injuryRisk() / 100 * .14)) {
    const sev = Math.random();
    const [months, name, dmg] = sev < .65 ? [1, 'Hafif kas zorlanması', 8] : sev < .92 ? [ri(2, 3), 'Bağ sakatlığı', 16] : [ri(6, 8), 'Çapraz bağ kopması', 30];
    S.injury = months; p.health = clamp(p.health - dmg); p.moral = clamp(p.moral - dmg * .6);
    if (months >= 6) p.phy = clamp(p.phy - 2.5, 1, 99);
    log(`🚑 ${name}! ${months} ay sahalardan uzaksın.`, 'bad');
    await modal({ icon:'🚑', title:'Sakatlık!', body:`${name}. Tahmini dönüş: <b>${months} ay</b>.`, buttons:[{ t:'Geçmiş olsun', v:0, c:'primary' }] });
  } else if (S.injury > 0 && wasInjured) {
    S.injury--;
    if (S.injury === 0) { S.flags.justBack = true; log('✅ Sakatlığın iyileşti.', 'good'); }
  }

  monthlyUpdate();

  // Olaylar
  if (S.flags.justBack) { await runEvent(EVENTS.find(e => e.id === 'comeback')); S.flags.justBack = false; }
  if (c.role === 'youth' && (p.ovr >= strOf(c.club) - 14 || (m >= 5 && p.ovr >= strOf(c.club) - 20) || p.age >= 19)) await promote();
  else if (chance(.42)) await randomEvent();
  if (c.role === 'rot' && ss.st.matches >= 10 && ss.st.rSum / ss.st.matches >= 7.3) { c.role = 'first'; log('📈 Performansın seni ilk 11\'e taşıdı!', 'good'); }
  if (c.role === 'first' && ss.st.matches >= 20 && ss.st.rSum / ss.st.matches >= 7.7) { c.role = 'star'; log('🌟 Artık takımın yıldızısın!', 'gold'); }

  checkProgress();
  S.month++;
  S.ap = 3;

  if (S.month >= 10) { await endSeason(); save(); render(); return 'stop'; }
  if (S.month === 5 && c.role !== 'youth' && !S.loan) {
    const offers = makeOffers(false);
    if (offers.length) {
      S.offers = offers; S.offersFresh = true;
      save(); render();
      const go = await modal({ icon:'📨', title:'Ocak Transfer Dönemi', body:`Menajerin <b>${offers.length}</b> teklif getirdi.`, buttons:[{ t:'Teklifleri incele', v:1, c:'primary' }, { t:'Sonra bakarım', v:0 }] });
      if (go) { tab = 'club'; render(); return 'stop'; }
    }
  }
  save(); render();
  return S.mode === 'player' ? 'ok' : 'stop';
}

function isCalled() {
  return S.injury === 0 && S.contract.role !== 'youth' && S.p.ovr >= Math.max(67, NATION[S.p.nation].str - 9);
}

function monthlyUpdate() {
  const p = S.p, c = S.contract, ag = AGENTS.find(a => a.id === S.agent);
  const income = Math.round(c.wage / 12 * .65 * (1 - ag.cut));
  const upkeep = S.assets.reduce((a, id) => a + ASSETS.find(x => x.id === id).upkeep, 0) + Math.round(income * .12);
  p.money += income - upkeep; S.career.earnings += income;
  p.fit = clamp(p.fit + (p.age < 30 ? 27 : 23) + (S.assets.includes('chef') ? 4 : 0));
  p.health = clamp(p.health + (S.injury ? 8 : 4) + (S.assets.includes('chef') ? 3 : 0));
  p.happy = clamp(p.happy + (62 - p.happy) * .08 + (S.rel.family > 70 ? 1 : 0) + (S.rel.partner > 60 ? 1.5 : 0) - (p.money < 0 ? 6 : 0) + (S.assets.length ? 1 : 0));
  p.moral = clamp(p.moral + (55 + p.happy * .25 - p.moral) * (S.assets.includes('mental') ? .3 : .12));
  ['family','captain','agent'].forEach(k => S.rel[k] = clamp(S.rel[k] - 1));
  if (S.rel.partner !== null) {
    S.rel.partner = clamp(S.rel.partner - 1.5);
    if (S.rel.partner < 15) {
      S.rel.partner = null; S.married = false; p.happy = clamp(p.happy - 20); p.moral = clamp(p.moral - 15);
      log('💔 İlişkin sona erdi.', 'bad');
    }
  }
  if (S.ban > 0 && c.role === 'youth') S.ban = Math.max(0, S.ban - 3);
  develop();
  p.ovr = calcOvr(p);
}

function develop() {
  const p = S.p, st = S.season.st;
  const base = p.age <= 19 ? .62 : p.age <= 21 ? .5 : p.age <= 23 ? .36 : p.age <= 26 ? .22 : p.age <= 29 ? .1 : p.age <= 32 ? .02 : 0;
  const gap = p.potential - p.ovr;
  if (gap > 0) {
    const played = st.matches + st.youth * .7;
    const playF = .55 + clamp(played / ((S.month + 1) * 3.5), 0, 1) * .65;
    const avg = st.matches ? st.rSum / st.matches : st.youth ? st.youthR / st.youth - .2 : 6.8;
    let g = base * clamp(gap / 14 + .25, .25, 1.15) * clamp(playF + (avg - 7) * .25, .3, 1.6);
    if (S.injury) g *= .25;
    if (S.assets.includes('pt')) g *= 1.15;
    if (S.gameMode === 'oneclub' && (S.flags.loyal || 0) >= 2) g *= 1.12;
    p.tec = clamp(p.tec + g * rnd(.7, 1.3), 1, 99);
    p.phy = clamp(p.phy + g * rnd(.6, 1.2), 1, 99);
    p.men = clamp(p.men + g * rnd(.7, 1.3), 1, 99);
  }
  if (p.age <= 33 && st.matches) p.men = clamp(p.men + .06, 1, 99);
}

async function promote() {
  const c = S.contract;
  c.role = 'rot'; c.wage = wageFor(c.club, 'rot'); c.clause = clauseFor(c.wage); c.years = Math.max(c.years, 3);
  S.p.moral = clamp(S.p.moral + 15); S.p.fame = clamp(S.p.fame + 4);
  log(`🎓 ${c.club} A takımına yükseldin!`, 'gold');
  await modal({ icon:'🎓', title:'A Takıma Hoş Geldin!', body:`Teknik direktör seni A takıma aldı. Yeni maaşın: <b>${fmt(c.wage)}</b>/yıl.`, buttons:[{ t:'Hayalim gerçek oldu!', v:0, c:'primary' }] });
}

async function randomEvent() {
  const list = EVENTS.filter(e => e.w > 0 && e.cond(S) && (S.seen[e.id] === undefined || absMonth() - S.seen[e.id] > 14));
  if (!list.length) return;
  let r = Math.random() * list.reduce((a, e) => a + e.w, 0);
  for (const e of list) { r -= e.w; if (r <= 0) return runEvent(e); }
}
const absMonth = () => S.year * 10 + S.month;

async function runEvent(e) {
  S.seen[e.id] = absMonth();
  const i = await modal({ icon:e.icon, title:e.title, body:esc(e.text), buttons:e.choices.map((c, k) => ({ t:c.t, v:k })) });
  const ch = e.choices[i];
  let out = ch, good = null;
  if (ch.odds !== undefined) { good = chance(ch.odds); out = good ? ch.win : ch.lose; }
  applyFx(out.fx);
  const f = ch.flag;
  if (f === 'isCaptain') S.flags.isCaptain = true;
  if (f === 'married') S.married = true;
  if (f === 'kid') S.kids++;
  if (f === 'superAgent') { S.agent = 'super'; S.rel.agent = 60; }
  if (f === 'donate') S.flags.donated = (S.flags.donated || 0) + Math.round(S.contract.wage * .05);
  if (f === 'natLocked') S.flags.natLocked = true;
  if (f === 'switchNat') {
    S.flags.natLocked = true;
    const alt = pick(NATIONS.filter(n => n.id !== S.p.nation));
    S.p.nation = alt.id;
    log(`🛂 Artık ${alt.flag} ${alt.name} milli takımını temsil ediyorsun!`, 'gold');
  }
  log(`${e.icon} <b>${e.title}:</b> ${out.msg}`, good === false ? 'bad' : good ? 'good' : 'info');
  await modal({ icon: good === false ? '😬' : e.icon, title:e.title, body:esc(out.msg), buttons:[{ t:'Devam', v:0, c:'primary' }] });
}

async function winTrophy(name, mine) {
  if (!mine) return;
  S.career.trophies.push({ n:name, y:seasonLabel() });
  S.p.fame = clamp(S.p.fame + (name === 'Şampiyonlar Ligi' || name === 'Dünya Kupası' ? 14 : 5));
  S.p.moral = clamp(S.p.moral + 15); S.p.happy = clamp(S.p.happy + 10);
  playSfx('goal');
  log(`🏆 ${name} şampiyonu oldun!`, 'gold');
  await modal({ icon:'🏆', title:'ŞAMPİYON!', body:`<b>${esc(name)}</b> kupası havaya kalktı!`, buttons:[{ t:'Kutla 🎉', v:0, c:'gold' }] });
}

function checkProgress() {
  S.career.peakOvr = Math.max(S.career.peakOvr, S.p.ovr);
  S.career.peakValue = Math.max(S.career.peakValue, marketValue());
  for (const [id, t] of Object.entries(TRAITS)) if (!S.traits.includes(id) && t.test(S)) { S.traits.push(id); log(`✨ Yeni yetenek: <b>${t.name}</b>`, 'gold'); }
  for (const [id, name, , test] of ACHIEVEMENTS) if (!S.ach.includes(id) && test(S)) { S.ach.push(id); log(`🎖️ Başarım: <b>${name}</b>`, 'gold'); toast(`🎖️ ${name}`); }
}

/* ---------- Yaz turnuvaları ---------- */
async function summerTournament() {
  const end = S.year + 1;
  if (end % 2 !== 0 || !isCalled()) return;
  const nat = NATION[S.p.nation], world = end % 4 === 2;
  const name = world ? 'Dünya Kupası' : CONTINENTAL[nat.conf];
  const pool = NATIONS.filter(n => n.id !== nat.id && (world || n.conf === nat.conf));
  while (pool.length < 4) pool.push({ name:'Konuk Takım', flag:'🏳️', str:72, id:'x' + pool.length });
  await modal({ icon:'🌍', title:`${name} ${end}`, body:`${nat.flag} ${nat.name} kadrosundasın!`, buttons:[{ t:'Turnuvaya başla', v:0, c:'primary' }] });
  const lines = [];
  let pts = 0, tGoals = 0, tAssists = 0;
  for (let i = 0; i < 3; i++) {
    const o = pick(pool);
    const r = await playMatch({ opp:`${o.flag} ${o.name}`, oppStr:o.str, comp:'milli', label:`${name} Grup`, teamStr:nat.str });
    pts += r.gf > r.ga ? 3 : r.gf === r.ga ? 1 : 0;
    if (r.perf) { tGoals += r.perf.goals; tAssists += r.perf.assists; }
    lines.push(matchLine(r));
  }
  let alive = pts >= 4;
  const rounds = world ? ['Son 32','Son 16','Çeyrek Final','Yarı Final','Final'] : ['Son 16','Çeyrek Final','Yarı Final','Final'];
  for (let i = 0; alive && i < rounds.length; i++) {
    const o = pick(pool.filter(n => n.str >= 72 + i * 2).length ? pool.filter(n => n.str >= 72 + i * 2) : pool);
    const r = await playMatch({ opp:`${o.flag} ${o.name}`, oppStr:o.str, comp:'milli', label:`${name} ${rounds[i]}`, teamStr:nat.str, knockout:true, big: i >= rounds.length - 2 });
    if (r.perf) { tGoals += r.perf.goals; tAssists += r.perf.assists; }
    lines.push(matchLine(r));
    if (!r.won) alive = false;
    else if (i === rounds.length - 1) {
      await winTrophy(name, true);
      if (tGoals + tAssists >= 5) {
        S.career.awards.push({ n:`${name} Altın Top`, y:String(end) });
        log(`🏅 ${name} Turnuvası En İyi Oyuncusu seçildin!`, 'gold');
      }
    }
  }
  S.log.unshift({ k:'match', d:`Yaz ${end}`, lines });
  if (!alive) log(`${name} macerası sona erdi.`, 'info');
}

/* ---------- Transfer ---------- */
function makeOffers(summer) {
  const p = S.p, c = S.contract, st = S.season.st;
  const avg = st.matches ? st.rSum / st.matches : 6.6;
  const ag = AGENTS.find(a => a.id === S.agent);
  let count = summer ? ri(0, 2) : (chance(.35) ? 1 : 0);
  if (avg >= 7.3 && st.matches > 8) count += 1;
  if (avg >= 7.7 && st.matches > 8) count += 1;
  if (ag.power === 2 && chance(.6)) count++;
  if (ag.power === 0 && chance(.4)) count--;
  if (S.flags.wantsOut) count += 2;
  if (S.rel.agent > 75) count++;
  if (S.freeAgent) count = Math.max(count, 3);
  count = clamp(count, 0, 5);
  const eff = p.ovr + (avg - 7) * 4 + p.fame * .03 + (p.age <= 22 ? (p.potential - p.ovr) * .25 : 0) - (p.age >= 33 ? 3 : 0);
  let pool = [];
  for (const l of LEAGUES) for (const [n, s] of S.world[l.id]) {
    if (n === c.club) continue;
    if (s >= eff - 10 && s <= eff + 5) pool.push([n, s, l]);
  }
  if (!pool.length) {
    pool = LEAGUES.flatMap(l => S.world[l.id].map(([n, s]) => [n, s, l])).filter(x => x[0] !== c.club)
      .sort((a, b) => Math.abs(a[1] - eff) - Math.abs(b[1] - eff)).slice(0, 12);
  }
  const offers = [];
  while (offers.length < count && pool.length) {
    const i = Math.floor(Math.random() * pool.length);
    const [club] = pool.splice(i, 1)[0];
    offers.push(buildOffer(club, 'transfer'));
  }
  if (summer && !S.freeAgent && p.age <= 22 && (c.role === 'rot' || c.role === 'youth') && c.years > 1) {
    const loans = LEAGUES.flatMap(l => S.world[l.id]).filter(([n, s]) => n !== c.club && s <= p.ovr + 4 && s >= p.ovr - 8);
    for (let i = 0; i < 2 && loans.length; i++) offers.push(buildOffer(loans.splice(Math.floor(Math.random() * loans.length), 1)[0][0], 'loan'));
  }
  return offers;
}
function buildOffer(club, type) {
  const c = S.contract;
  let role = roleFor(club);
  if (type === 'loan') role = S.p.ovr >= strOf(club) - 3 ? 'first' : 'rot';
  if (role === 'youth') role = 'rot';
  const ag = AGENTS.find(a => a.id === S.agent);
  const wage = type === 'loan' ? Math.max(c.wage, Math.round(wageFor(club, 'rot') * .5 / 1000) * 1000) : Math.round(wageFor(club, role) * (1 + ag.power * .06) / 1000) * 1000;
  const free = S.freeAgent || c.years <= 0;
  const fee = type === 'transfer' && !free ? Math.round(Math.min(c.clause, marketValue() * rnd(.8, 1.5)) / 1000) * 1000 : 0;
  return { id:Math.random().toString(36).slice(2, 8), type, club, role, wage, fee,
    years: type === 'loan' ? 1 : S.p.age >= 33 ? ri(1, 2) : ri(2, 5),
    bonus: type === 'loan' ? 0 : Math.round(wage * (free ? .35 : .12) / 1000) * 1000,
    clause: clauseFor(wage), negotiated:false };
}

function joinClub(o) {
  const old = S.contract.club, ag = AGENTS.find(a => a.id === S.agent);
  if (o.type === 'loan') S.loan = { parent:{ ...S.contract } };
  if (o.type === 'renew') {
    S.contract = { club:old, wage:o.wage, years:o.years, role:o.role, clause:o.clause };
  } else {
    S.contract = { club:o.club, wage:o.wage, years:o.years, role:o.role, clause:o.clause };
    S.rel.coach = o.role === 'star' ? 65 : 52; S.rel.captain = 45; S.flags.isCaptain = false;
    if (o.type !== 'loan') S.flags.loyal = 0;
    if (LEAGUE[leagueOf(o.club)].country !== S.p.nation) S.flags.abroad = true;
  }
  const net = Math.round(o.bonus * .65 * (1 - ag.cut));
  S.p.money += net; S.career.earnings += net;
  S.flags.wantsOut = false;
  S.freeAgent = false;
  S.p.moral = clamp(S.p.moral + 10);
  if (o.type !== 'renew') {
    const mid = S.month;
    const st = S.season.st, comp = S.season.comp;
    setupSeason();
    if (mid > 0) {
      S.season.st = st; S.season.comp = comp;
      S.season.cup.alive = false; S.season.euro = null;
      for (let m = 0; m < mid; m++) for (const r of monthRounds(m)) for (const [h, a] of roundPairs(S.season.order, r)) {
        const [x, y] = score(strOf(h), strOf(a), 3); record(h, a, x, y);
      }
    }
    tableLeague = null;
  }
  const txt = o.type === 'renew' ? `📝 ${old} ile ${o.years} yıllık yeni sözleşme (${fmt(o.wage)}/yıl).`
    : o.type === 'loan' ? `🔁 ${o.club} takımına kiralık gittin.`
    : `✈️ Transfer! ${old} ➜ <b>${o.club}</b>${o.fee ? ` (bonservis ${fmt(o.fee)})` : ' (bedelsiz)'}. İmza parası: ${fmt(net)}.`;
  log(txt, 'gold');
}

/* ---------- Sezon sonu ---------- */
async function endSeason() {
  const p = S.p, ss = S.season, st = ss.st, c = S.contract;
  const lid = ss.league, L = LEAGUE[lid];
  S.month = 9;
  const table = standings();
  const pos = table.findIndex(([n]) => n === c.club) + 1;
  const champion = table[0][0];
  if (pos === 1) await winTrophy(L.name, st.matches >= 5);
  await summerTournament();

  const avg = st.matches ? Math.round(st.rSum / st.matches * 100) / 100 : 0;
  const awards = [];
  const topMark = ri(20, 30);
  if (p.pos !== 'GK' && ss.comp.lig.g >= topMark) awards.push('Gol Kralı');
  if (p.pos === 'MF' && st.assists >= ri(14, 19)) awards.push('Asist Kralı');
  if (p.pos === 'GK' && st.cs >= ri(17, 22)) awards.push('Altın Eldiven');
  if (p.age <= 21 && avg >= 7.35 && st.matches >= 20) awards.push('Yılın Genç Oyuncusu');
  if (st.matches >= 25 && avg >= 7.7) awards.push('Ligin En İyisi');
  const bigWin = S.career.trophies.some(t => t.y === seasonLabel() && ['Şampiyonlar Ligi','Dünya Kupası','EURO','Copa América'].includes(t.n));
  if (p.ovr >= 87 && st.matches >= 30 && L.prestige >= 3 && avg + (bigWin ? .45 : 0) + (p.ovr - 87) * .05 >= rnd(7.9, 8.3)) awards.push('Altın Top');
  awards.forEach(n => { S.career.awards.push({ n, y:seasonLabel() }); p.fame = clamp(p.fame + (n === 'Altın Top' ? 20 : 6)); });

  const ag = AGENTS.find(a => a.id === S.agent);
  const summerPay = Math.round(c.wage / 6 * .65 * (1 - ag.cut));
  const spon = S.sponsors.reduce((a, id) => a + SPONSORS.find(x => x.id === id).pay, 0);
  const sponNet = Math.round(spon * .7);
  p.money += summerPay + sponNet; S.career.earnings += summerPay + sponNet;
  let invGain = 0;
  for (const id in S.invest) {
    const v = INVESTMENTS.find(x => x.id === id), before = S.invest[id];
    S.invest[id] = Math.max(0, Math.round(before * (1 + v.ret + rnd(-v.vol, v.vol))));
    invGain += S.invest[id] - before;
  }

  S.history.unshift({ season:seasonLabel(), age:p.age, club:c.club, league:L.name, m:st.matches, g:st.goals, a:st.assists, r:avg, ovr:p.ovr, pos });
  if (!S.loan) S.flags.loyal = (S.flags.loyal || 0) + 1;

  const rv = S.rival;
  rv.ovr = Math.round(clamp(rv.ovr + (p.age < 23 ? ri(2, 6) : p.age < 28 ? ri(0, 3) : p.age < 31 ? ri(-1, 1) : ri(-4, -1)), 45, rv.pot));
  rv.goals += Math.max(0, Math.round((rv.ovr - 55) * rnd(.3, .8)));
  if (rv.ovr > 76 && chance(.35)) rv.trophies++;

  const oldOvr = S.history[1] ? S.history[1].ovr : null;
  p.age++;
  if (p.age >= 31) {
    const k = S.traits.includes('iron') ? .65 : 1;
    const d = p.age >= 36 ? 6 : p.age >= 34 ? 4 : p.age >= 32 ? 2.5 : 1.2;
    p.phy = clamp(p.phy - d * k * rnd(.8, 1.3), 1, 99);
    p.tec = clamp(p.tec - Math.max(0, d - 2) * .7 * k, 1, 99);
  }
  p.ovr = calcOvr(p);

  const moves = promoteRelegate(lid, table.map(t => t[0]));
  S.euroQual = null;
  if (L.europe) {
    const map = {};
    table.forEach(([n], i) => map[n] = euroByPos(L, i + 1));
    const cupWon = S.career.trophies.some(t => t.y === seasonLabel() && t.n === CUP_NAMES[L.country]);
    if (cupWon && !map[c.club]) map[c.club] = 'uel';
    S.euroQual = { league:lid, map };
  }
  for (const id in S.world) S.world[id].forEach(x => x[1] = Math.round(clamp(x[1] + rnd(-1.4, 1.4) + (LEAGUE[id].clubs.find(o => o[0] === x[0]) ? (LEAGUE[id].clubs.find(o => o[0] === x[0])[1] - x[1]) * .15 : 0), 52, 92) * 10) / 10);

  log(`📅 ${seasonLabel()} bitti: ${c.club} ${pos}. sırada. Şampiyon: ${champion}.`, 'info');
  const ovrDiff = oldOvr !== null ? p.ovr - oldOvr : null;
  await modal({ icon:'📋', title:`${seasonLabel()} Sezon Özeti`,
    body:`<div class="stat-grid three">
      <div class="box"><b>${st.matches}</b><small>Maç</small></div><div class="box"><b>${st.goals}</b><small>Gol</small></div><div class="box"><b>${st.assists}</b><small>Asist</small></div>
      <div class="box"><b>${avg || '-'}</b><small>Ort. Puan</small></div><div class="box"><b>${pos}.</b><small>Lig Sırası</small></div><div class="box"><b>${p.ovr}${ovrDiff !== null ? ` <span class="small">${ovrDiff >= 0 ? '+' : ''}${ovrDiff}</span>` : ''}</b><small>OVR</small></div></div>
      <p style="margin-top:10px">🏅 ${awards.length ? awards.join(', ') : 'Bu sezon bireysel ödül yok.'}<br>💶 Sponsor: ${fmt(sponNet)} · Yatırım: ${fmt(invGain)}<br>${moves}</p>`,
    buttons:[{ t:'Yaz dönemine geç', v:0, c:'primary' }] });

  S.year++; S.month = 0; S.ap = 3; S.seasonsPlayed = (S.seasonsPlayed || 0) + 1;
  S.injury = Math.max(0, S.injury - 2); p.fit = 95; p.health = clamp(p.health + 20); S.ban = Math.max(0, S.ban - 5);
  if (S.loan) {
    const parent = S.loan.parent;
    S.contract = { ...parent, years:parent.years - 1, role:roleFor(parent.club) };
    S.loan = null;
    log(`↩️ Kiralık süren bitti, ${parent.club} takımına döndün.`, 'info');
  } else c.years--;
  const cc = S.contract;
  if (cc.role !== 'youth') cc.role = roleFor(cc.club) === 'youth' ? 'rot' : roleFor(cc.club);
  S.freeAgent = cc.years <= 0;
  setupSeason();
  tableLeague = null;

  let offers = makeOffers(true);
  const wanted = p.ovr >= strOf(cc.club) - 9 && !(p.age >= 36 && chance(.5));
  if (cc.years <= 1 && wanted && cc.role !== 'youth') {
    const role = cc.role;
    const wage = Math.round(wageFor(cc.club, role) * rnd(1, 1.15) / 1000) * 1000;
    offers.unshift({ id:'renew', type:'renew', club:cc.club, role, wage, years:p.age >= 33 ? 1 : ri(2, 4), bonus:Math.round(wage * .15 / 1000) * 1000, fee:0, clause:clauseFor(wage), negotiated:false });
  }
  S.offers = offers; S.offersFresh = true;

  if (p.age >= 40 || (p.age >= 35 && p.ovr < 58) || (p.age >= 37 && p.health < 35)) {
    await modal({ icon:'⌛', title:'Vedalaşma Zamanı', body:'Bedenin artık yeşil sahaların temposunu kaldırmıyor.', buttons:[{ t:'Kariyer özetini gör', v:0, c:'gold' }] });
    await retire();
    return;
  }
  if (S.freeAgent) {
    log('📄 Sözleşmen bitti. Yeni bir kulüp seçmelisin.', 'bad');
    tab = 'club';
  } else if (offers.length) tab = 'club';
  checkProgress();
}

function promoteRelegate(lid, finalOrder) {
  let msg = '';
  for (const top of LEAGUES.filter(l => l.down)) {
    const low = top.down;
    const rankOf = id => id === lid ? finalOrder.slice() : S.world[id].slice().sort((a, b) => b[1] + rnd(-5, 5) - (a[1] + rnd(-5, 5))).map(x => x[0]);
    const down = rankOf(top.id).slice(-3), up = rankOf(low).slice(0, 3);
    const moveDown = S.world[top.id].filter(x => down.includes(x[0]));
    const moveUp = S.world[low].filter(x => up.includes(x[0]));
    moveDown.forEach(x => x[1] = Math.max(52, x[1] - 2));
    moveUp.forEach(x => x[1] = Math.min(92, x[1] + 2));
    S.world[top.id] = S.world[top.id].filter(x => !down.includes(x[0])).concat(moveUp);
    S.world[low] = S.world[low].filter(x => !up.includes(x[0])).concat(moveDown);
    if (down.includes(S.contract.club)) msg = '⬇️ Takımın küme düştü!';
    if (up.includes(S.contract.club)) msg = '⬆️ Takımın üst lige yükseldi!';
  }
  return msg;
}

/* ---------- Emeklilik ---------- */
function legacyScore() {
  const c = S.career;
  return Math.round(c.matches * .5 + c.goals * 1.2 + c.assists * .8 + c.trophies.length * 30 + c.awards.length * 25
    + c.awards.filter(a => a.n === 'Altın Top').length * 150 + c.caps * 1.5 + c.cs * .8 + Math.max(0, c.peakOvr - 70) * 12);
}
const legacyTitle = v => v >= 2000 ? '🐐 Tüm Zamanların Efsanesi' : v >= 1200 ? '👑 Dünya Yıldızı' : v >= 700 ? '⭐ Büyük Futbolcu' : v >= 350 ? '💪 Sağlam Profesyonel' : '🌱 Mahallenin Gururu';

async function retire() {
  const c = S.career, p = S.p, score_ = legacyScore();
  const hof = store.get(HOF_KEY) || [];
  hof.push({ name:p.name, pos:POSITIONS[p.pos].name, score:score_, g:c.goals, m:c.matches, t:c.trophies.length, ovr:c.peakOvr });
  hof.sort((a, b) => b.score - a.score);
  store.set(HOF_KEY, hof.slice(0, 10));
  S.mode = 'retired';
  S.legacy = score_;
  S.offers = [];
  save(); render();
  const pickMode = await modal({ icon:'🎖️', title:`${esc(p.name)} futbolu bıraktı`,
    body: summaryHtml(), buttons:[
      { t:'👔 Teknik Direktör Olarak Başla', v:'coach', c:'primary' },
      { t:'🏛️ Sportif Direktör Ol', v:'dof' },
      { t:'🎙️ Pundit / Yorumcu Ol', v:'pundit' },
      { t:'⚽ Yeni Futbolcu', v:'new', c:'gold' },
      { t:'Özeti inceleyeyim', v:'stay' }
    ] });
  afterCareer(pickMode);
}
function summaryHtml() {
  const c = S.career;
  return `<p class="center"><b>${legacyTitle(S.legacy)}</b><br><span class="muted">Miras puanı: ${S.legacy}</span></p>
  <div class="stat-grid"><div class="box"><b>${c.matches}</b><small>Maç</small></div><div class="box"><b>${c.goals}</b><small>Gol</small></div><div class="box"><b>${c.assists}</b><small>Asist</small></div><div class="box"><b>${c.peakOvr}</b><small>Zirve OVR</small></div>
  <div class="box"><b>${c.trophies.length}</b><small>Kupa</small></div><div class="box"><b>${c.caps}</b><small>Milli</small></div><div class="box"><b>${c.motm}</b><small>Maç Adamı</small></div><div class="box"><b>${c.yellow}/${c.red}</b><small>Sarı/Kır.</small></div></div>
  <p class="small muted" style="margin-top:8px">Toplam kazanç: ${fmt(c.earnings)} · Zirve değer: ${fmt(c.peakValue)}<br>Ödüller: ${c.awards.length ? c.awards.map(a => `${esc(a.n)} (${a.y})`).join(', ') : 'yok'}</p>`;
}
function afterCareer(choice) {
  if (choice === 'new') { resetGame(); return; }
  if (choice === 'coach') {
    const rep = Math.round(clamp(20 + S.legacy / 30, 20, 90));
    const pool = LEAGUES.flatMap(l => S.world[l.id]).filter(x => Math.abs(x[1] - (58 + rep * .25)) < 4);
    S.mode = 'coach';
    S.coach = { club:(pool.length ? pick(pool) : S.world.tr1[0])[0], rep, trust:60, seasons:0, trophies:[], w:0, tactic:'bal', policy:'mix' };
    log(`👔 ${S.coach.club} teknik direktörü oldun!`, 'gold');
  }
  if (choice === 'dof') {
    S.mode = 'dof';
    S.dof = { club: (S.contract && S.contract.club) || (S.coach && S.coach.club) || S.world.tr1[0][0], budget: Math.max(5e6, Math.round(marketValue() * 3)), rep: 55, seasons: 0, trophies: [] };
    log(`🏛️ ${S.dof.club} Sportif Direktörü oldun!`, 'gold');
  }
  if (choice === 'pundit') {
    S.mode = 'pundit';
    S.pundit = { pop:Math.round(clamp(S.p.fame, 10, 90)), cred:55, seasons:0, style:'ana' };
    log('🎙️ Yorumculuk kariyerin başladı!', 'gold');
  }
  tab = 'home';
  save(); render(); window.scrollTo(0, 0);
}

/* ---------- Teknik direktör & Sportif Direktör modu ---------- */
const TACTICS = { att:{ n:'Hücum', str:1, risk:4 }, bal:{ n:'Dengeli', str:1, risk:1.5 }, def:{ n:'Savunma', str:.3, risk:.5 } };
const POLICIES = { youth:{ n:'Gençlere güven', str:-.5, rep:4 }, mix:{ n:'Karma kadro', str:.5, rep:1 }, star:{ n:'Yıldız transferi', str:2.5, rep:-1 } };
async function coachSeason() {
  const k = S.coach, lid = leagueOf(k.club), L = LEAGUE[lid];
  const t = TACTICS[k.tactic], pol = POLICIES[k.policy];
  const names = S.world[lid].map(c => c[0]);
  const mine = strOf(k.club) + (k.rep - 50) / 12 + t.str + pol.str + rnd(-t.risk, t.risk);
  const rows = names.map(n => ({ n, v:(n === k.club ? mine : strOf(n)) + rnd(-3.5, 3.5) })).sort((a, b) => b.v - a.v);
  const pos = rows.findIndex(r => r.n === k.club) + 1;
  const expect = names.slice().sort((a, b) => strOf(b) - strOf(a)).indexOf(k.club) + 1;
  const diff = expect - pos;
  const won = [];
  if (pos === 1) won.push(L.name);
  if (chance(clamp((mine - leagueAvg(lid)) * .025, .02, .35))) won.push(CUP_NAMES[L.country]);
  if (L.europe && mine > 82 && chance((mine - 82) * .035)) won.push('Şampiyonlar Ligi');
  won.forEach(n => k.trophies.push({ n, y:seasonLabel() }));
  k.trust = clamp(k.trust + diff * 5 + won.length * 18 - 3);
  k.rep = Math.round(clamp(k.rep + diff * 1.5 + won.length * 8 + pol.rep, 1, 100));
  k.seasons++; S.p.age++;
  const salary = Math.round(L.wage * .8 * (.4 + k.rep / 80));
  S.p.money += salary * .65;
  log(`👔 ${seasonLabel()} · ${k.club}: ${pos}. sıra (beklenti ${expect}.). ${won.length ? '🏆 ' + won.join(', ') : ''}`, diff >= 0 ? 'good' : 'bad');
  S.year++;
  const offers = () => {
    const pool = LEAGUES.flatMap(l => S.world[l.id]).filter(x => x[0] !== k.club && Math.abs(x[1] - (56 + k.rep * .3)) < 4);
    return (pool.length ? pool : S.world[lid]).sort(() => Math.random() - .5).slice(0, 2).map(x => x[0]);
  };
  if (k.trust < 25) {
    const o = offers();
    const i = await modal({ icon:'📉', title:'Kovuldun!', body:'Yönetim yollarınızı ayırdı. Yeni durağın?', buttons:o.map(n => ({ t:`${n} (${LEAGUE[leagueOf(n)].name})`, v:n })) });
    k.club = i; k.trust = 55; log(`🆕 ${i} ile anlaştın.`, 'info');
  } else if (diff >= 2 || won.length) {
    const o = offers();
    const i = await modal({ icon:'📨', title:'Teklif Var', body:'Başarın dikkat çekti.', buttons:[{ t:`${k.club} takımında kal`, v:0, c:'primary' }, ...o.map(n => ({ t:`${n} (${LEAGUE[leagueOf(n)].name})`, v:n }))] });
    if (i) { k.club = i; k.trust = 62; log(`🆕 ${i} takımının başına geçtin.`, 'gold'); }
  }
  if (S.p.age >= 68) {
    await modal({ icon:'🌅', title:'Kulübeye Veda', body:`${k.seasons} sezon, ${k.trophies.length} kupa. Muhteşem bir yolculuktu.`, buttons:[{ t:'Yeni futbolcu yarat', v:0, c:'gold' }] });
    resetGame();
  }
}

async function dofSeason() {
  const d = S.dof, lid = leagueOf(d.club), L = LEAGUE[lid];
  const mine = strOf(d.club) + (d.rep - 50) / 14 + rnd(-3, 3);
  const names = S.world[lid].map(c => c[0]);
  const rows = names.map(n => ({ n, v:(n === d.club ? mine : strOf(n)) + rnd(-3, 3) })).sort((a, b) => b.v - a.v);
  const pos = rows.findIndex(r => r.n === d.club) + 1;
  if (pos === 1) d.trophies.push({ n: L.name, y: seasonLabel() });
  d.seasons++; S.p.age++; S.year++;
  const profit = Math.round(L.wage * (pos <= 3 ? 2.2 : 0.8));
  d.budget += profit;
  S.p.money += Math.round(L.wage * 0.6);
  d.rep = clamp(d.rep + (pos <= 4 ? 4 : -2));
  log(`🏛️ ${seasonLabel()} · ${d.club} ${pos}. bitirdi. Kulüp bütçesi: ${fmt(d.budget)}`, pos <= 4 ? 'good' : 'info');
}

/* ---------- Yorumcu modu ---------- */
const PUNDIT = { ana:{ n:'Analitik', pop:2, cred:6, risk:.05 }, hot:{ n:'Tartışmalı', pop:9, cred:-5, risk:.35 }, fun:{ n:'Eğlenceli', pop:5, cred:0, risk:.12 } };
async function punditSeason() {
  const k = S.pundit, s = PUNDIT[k.style];
  k.pop = Math.round(clamp(k.pop + s.pop + ri(-6, 5)));
  k.cred = Math.round(clamp(k.cred + s.cred + ri(-4, 4)));
  k.seasons++; S.p.age++; S.year++;
  const pay = Math.round((40000 + k.pop * k.pop * 180 + k.cred * 2000));
  S.p.money += pay; S.p.followers = Math.round(S.p.followers * (1 + k.pop / 500));
  const topics = ['derbi yorumun', 'VAR tartışman', 'transfer iddian', 'şampiyonluk tahminin', 'genç yetenek analizin'];
  log(`🎙️ ${seasonLabel()}: ${pick(topics)} gündem oldu. Kazanç ${fmt(pay)}.`, 'info');
  if (chance(s.risk)) {
    const i = await modal({ icon:'📛', title:'Canlı Yayında Kriz', body:'Söylediğin bir söz büyük tepki çekti.', buttons:[{ t:'Özür dile', v:0 }, { t:'Arkasında dur', v:1 }] });
    if (i) { k.pop = clamp(k.pop + 10); k.cred = clamp(k.cred - 12); log('🔥 Geri adım atmadın; reyting patladı.', 'bad'); }
    else { k.cred = clamp(k.cred + 4); k.pop = clamp(k.pop - 4); log('🙏 Özrün kabul gördü.', 'good'); }
  }
  if (k.pop >= 90 && k.cred >= 70 && !k.award) {
    k.award = true;
    await modal({ icon:'📺', title:'Yılın Yorumcusu!', body:'Ekranların da kralı oldun.', buttons:[{ t:'Teşekkürler', v:0, c:'gold' }] });
    log('🏅 Yılın Yorumcusu ödülünü aldın.', 'gold');
  }
}

/* ===================== 4) ARAYÜZ & KAYIT YÖNETİMİ ===================== */
function modal({ icon = '', title = '', body = '', buttons }) {
  return new Promise(resolve => {
    const o = $('#overlay');
    o.innerHTML = `<div class="modal" role="dialog" aria-modal="true"><div class="icon">${icon}</div><h3>${title}</h3><div class="body">${body}</div>
      ${buttons.map((b, i) => `<button class="btn ${b.c || ''}" data-m="${i}">${b.t}</button>`).join('')}</div>`;
    o.classList.add('show');
    const opened = Date.now();
    o.querySelectorAll('[data-m]').forEach(el => el.onclick = () => {
      if (Date.now() - opened < 220) return;
      o.classList.remove('show'); o.innerHTML = '';
      resolve(buttons[+el.dataset.m].v);
    });
  });
}
let toastTimer;
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg; t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2000);
}
const bar = v => `<div class="bar"><i class="${v < 30 ? 'low' : v < 60 ? 'mid' : ''}" style="width:${clamp(v)}%"></i></div>`;
const attr = (n, v, inverse) => `<div class="attr"><span>${n}</span>${inverse ? `<div class="bar"><i class="${v > 55 ? 'low' : v > 30 ? 'mid' : ''}" style="width:${v}%"></i></div>` : bar(v)}<b>${Math.round(v)}</b></div>`;
const box = (v, l) => `<div class="box"><b>${v}</b><small>${l}</small></div>`;
const btn = (label, act, arg = '', cls = '', dis = false) => `<button class="btn ${cls}" data-act="${act}" data-arg="${arg}" ${dis ? 'disabled' : ''}>${label}</button>`;

function render() {
  const header = $('#header'), nav = $('#nav'), ab = $('#actionbar'), main = $('#main');
  if (!S) { header.hidden = nav.hidden = ab.hidden = true; main.innerHTML = startView(); bindStart(); return; }
  header.hidden = false; ab.hidden = false;
  nav.hidden = S.mode !== 'player';
  renderHeader();
  if (S.mode === 'player') {
    main.innerHTML = { home:homeView, club:clubView, stats:statsView, life:lifeView }[tab]();
    nav.querySelectorAll('button').forEach(b => {
      b.classList.toggle('on', b.dataset.arg === tab);
      b.classList.toggle('dot', b.dataset.arg === 'club' && S.offers.length > 0 && tab !== 'club');
    });
    ab.innerHTML = S.freeAgent ? btn('✍️ Önce bir kulüp seç', 'tab', 'club', 'gold')
      : btn('Ay İlerle ▶', 'month', '', 'primary', busy) + btn('Sezonu İlerlet ⏩', 'season', '', '', busy);
  } else if (S.mode === 'retired') {
    main.innerHTML = retiredView(); ab.innerHTML = btn('⚽ Yeni Futbolcu', 'after', 'new', 'gold');
  } else {
    main.innerHTML = S.mode === 'coach' ? coachView() : S.mode === 'dof' ? dofView() : punditView();
    const lbl = S.mode === 'coach' ? '1 Sezon Yönet ▶' : S.mode === 'dof' ? '1 Sezon Planla ▶' : '1 Sezon Yayın ▶';
    ab.innerHTML = btn(lbl, 'careerTurn', '', 'primary', busy);
  }
}
function renderHeader() {
  const p = S.p;
  if (S.mode !== 'player') {
    const role = S.mode === 'coach' ? `Teknik Direktör · ${esc(S.coach.club)}` : S.mode === 'dof' ? `Sportif Direktör · ${esc(S.dof.club)}` : S.mode === 'pundit' ? 'Spor Yorumcusu' : 'Emekli';
    $('#header').innerHTML = `<div class="hrow"><div class="ovr"><b>${p.age}</b><small>YAŞ</small></div><div class="who"><h1>${esc(p.name)}</h1><p>${role}</p></div><div class="cash"><b>${fmt(p.money)}</b><small>${seasonLabel()}</small></div></div>`;
    return;
  }
  const mini = (n, v) => `<div class="mini"><small><span>${n}</span><span>${Math.round(v)}</span></small>${bar(v)}</div>`;
  $('#header').innerHTML = `<div class="hrow">
    <div class="ovr"><b>${p.ovr}</b><small>OVR</small></div>
    <div class="who"><h1>${NATION[p.nation].flag} ${esc(p.name)} <span class="small muted">#${p.jersey || 10}</span></h1><p>${p.age} yaş · ${POSITIONS[p.pos].name} · ${esc(S.contract.club)}</p><p>${MONTHS[S.month]} ${seasonLabel()}${S.injury ? ` · 🚑 ${S.injury} ay` : ''}${S.ban ? ` · ⛔ ${S.ban} maç` : ''}</p></div>
    <div class="cash"><b>${fmt(p.money)}</b><small>Değer ${fmt(marketValue())}</small></div></div>
    <div class="minibars">${mini('Kondisyon', p.fit)}${mini('Moral', p.moral)}${mini('Sağlık', p.health)}${mini('Mutluluk', p.happy)}</div>`;
}

/* ---------- Başlangıç ekranı ---------- */
function startView() {
  const hof = store.get(HOF_KEY) || [];
  const slots = [1, 2, 3].map(i => ({ i, data: store.get(SLOT_KEY(i)) }));
  const seg = (name, items, def) => `<div class="seg">${items.map(([v, t]) => `<label><input type="radio" name="${name}" value="${v}" ${v === def ? 'checked' : ''}><span>${t}</span></label>`).join('')}</div>`;
  return `<div class="hero"><span class="ball">⚽</span><h1>Futbolcu Kariyer<br><em>Simülatörü</em></h1><p class="muted">Altyapıdan Altın Top'a. ${LEAGUES.length} lig, ${LEAGUES.reduce((a, l) => a + l.clubs.length, 0)} kulüp, 2D canlı maç anları.</p></div>
  <div class="card">
    <label for="fName">Oyuncu adı</label><input type="text" id="fName" maxlength="22" placeholder="Örn. Arda Demir" autocomplete="off">
    <label>Yaş</label>${seg('age', [['r','🎲'],['16','16'],['17','17'],['18','18']], 'r')}
    <label for="fNation">Uyruk</label><select id="fNation">${NATIONS.map(n => `<option value="${n.id}">${n.flag} ${n.name}</option>`).join('')}</select>
    <label>Mevki</label>${seg('pos', Object.entries(POSITIONS).map(([k, v]) => [k, v.name]), 'FW')}
    <label>Ayak</label>${seg('foot', FEET.map(f => [f, f]), 'Sağ')}
    <label for="fMode">Oyun Modu</label><select id="fMode">${GAME_MODES.map(m => `<option value="${m.id}">${m.name} — ${m.desc}</option>`).join('')}</select>
    <label for="fSlot">Kayıt Slotu</label><select id="fSlot"><option value="1">Slot 1</option><option value="2">Slot 2</option><option value="3">Slot 3</option></select>
    <label for="fLeague">Başlangıç ligi</label><select id="fLeague">${LEAGUES.map(l => `<option value="${l.id}">${l.flag} ${l.name}</option>`).join('')}</select>
    <label for="fClub">Kulüp</label><select id="fClub"></select>
    <button class="btn primary block" data-act="start">Kariyere Başla ▶</button>
    <p class="small muted center" style="margin-top:8px">Büyük kulüpte başlarsan önce altyapıda kendini kanıtlaman gerekir.</p>
  </div>
  <div class="card"><h2>💾 Kayıt Slotları & Yedek</h2>
    ${slots.map(s => s.data
      ? `<div class="list-row"><div class="grow"><b>Slot ${s.i}: ${esc(s.data.p.name)}</b><span class="small muted">${s.data.p.age} yaş · ${s.data.p.ovr} OVR · ${esc(s.data.contract?.club || '')}</span></div>${btn('Yükle', 'loadSlot', s.i, 'primary sm')}{btn('Sil', 'delSlot', s.i, 'red sm')}</div>`
      : `<div class="list-row"><span class="small muted">Slot ${s.i}: Boş</span></div>`).join('')}
    <div class="row"><label class="btn sm" style="cursor:pointer">📥 JSON Yükle<input type="file" id="importFile" accept=".json" hidden></label></div>
  </div>
  ${hof.length ? `<div class="card"><h2>🏛️ Efsaneler Salonu</h2>${hof.map((h, i) => `<div class="list-row"><b>${i + 1}.</b><div class="grow"><b>${esc(h.name)}</b><span class="small muted">${h.pos} · ${h.m} maç · ${h.g} gol · ${h.t} kupa</span></div><span class="pill gold">${h.score}</span></div>`).join('')}</div>` : ''}`;
}
function bindStart() {
  const lg = $('#fLeague'), cl = $('#fClub');
  const fill = () => {
    cl.innerHTML = '<option value="">🎲 Rastgele teklif</option>' + LEAGUE[lg.value].clubs.map(c => `<option value="${esc(c[0])}">${esc(c[0])}</option>`).join('');
  };
  lg.onchange = fill; fill();
}

/* ---------- Günlük ---------- */
function homeView() {
  const st = S.season.st, avg = st.matches ? (st.rSum / st.matches).toFixed(2) : '-';
  const table = standings(), pos = table.findIndex(([n]) => n === S.contract.club) + 1;
  const eu = S.season.euro;
  const s2d = S.settings?.match2D !== false;
  const mute = !!S.settings?.mute;
  return `${S.freeAgent ? '<div class="card alert">📄 Serbest oyuncusun. Kulüp sekmesinden bir teklif seç.</div>' : ''}
  <div class="card"><h2>Bu Sezon <small>${LEAGUE[S.season.league].name} · ${S.month ? pos + '. sıra' : 'başlamadı'}</small></h2>
    <div class="stat-grid">${box(st.matches, 'Maç')}${box(st.goals, 'Gol')}${box(st.assists, 'Asist')}${box(avg, 'Puan')}</div>
    <div class="row"><span class="pill lime">${ROLES[S.contract.role]}</span><span class="pill">Kupa: ${S.season.cup.alive ? 'devam' : 'bitti'}</span>${eu ? `<span class="pill">${EURO_NAMES[eu.id]}${eu.alive ? '' : ' (elendi)'}</span>` : ''}${isCalled() ? '<span class="pill gold">Milli Takım</span>' : ''}</div>
    <div class="row">${btn(s2d ? '🎮 3D Maç: Açık' : '🎮 3D Maç: Kapalı', 'toggle2d', '', 'sm')}${btn(mute ? '🔇 Ses: Kapalı' : '🔊 Ses: Açık', 'toggleMute', '', 'sm')}${btn('📤 Yedek İndir', 'exportJson', '', 'sm')}</div></div>
  <div class="card"><h2>Bu Ay <small>Aksiyon: ${'⚡'.repeat(S.ap) || 'bitti'}</small></h2>
    <div class="grid3">${TRAINING.map(t => `<button class="btn action" data-act="train" data-arg="${t.id}" ${S.ap < 1 || (S.injury && !['rest','phsy'].includes(t.id)) ? 'disabled' : ''}>${t.icon} ${t.name}<small>${t.cost ? fmt(actionCost(t)) : t.desc.split(' ')[0]}</small></button>`).join('')}</div></div>
  <div class="card"><h2>Akış</h2><div class="feed">${S.log.slice(0, 30).map(feedItem).join('') || '<p class="muted">Henüz bir şey olmadı.</p>'}</div></div>
  ${btn('🔄 Yeni Kariyer / Sıfırla', 'reset', '', 'red block')}`;
}
function feedItem(e) {
  if (e.k !== 'match') return `<div class="item ${e.k}"><small>${e.d}</small>${e.t}</div>`;
  return `<div class="item"><small>${e.d} · Maçlar</small>${e.lines.map(l => `<div class="match" style="margin-top:4px"><span>${esc(l.s)} ${l.x}</span><span class="rating ${l.r >= 8 ? 'great' : l.r >= 7.2 ? 'ok' : ''}">${l.r === null ? '—' : l.r.toFixed(1)}</span></div>`).join('')}</div>`;
}

/* ---------- Kulüp ---------- */
function clubView() {
  const c = S.contract, lid = S.season.league, ag = AGENTS.find(a => a.id === S.agent);
  const offerCard = o => {
    const l = LEAGUE[leagueOf(o.club)];
    return `<div class="card ${o.type === 'renew' ? 'alert' : ''}">
      <div class="list-row">${badge(o.club)}<div class="grow"><b>${esc(o.club)}</b><span class="small muted">${l.flag} ${l.name} · Güç ${Math.round(strOf(o.club))}</span></div><span class="pill ${o.type === 'loan' ? '' : 'lime'}">${{ transfer:'Transfer', loan:'Kiralık', renew:'Yenileme' }[o.type]}</span></div>
      <p class="small">💶 <b>${fmt(o.wage)}</b>/yıl · ${o.years} yıl · ${ROLES[o.role]}<br>${o.bonus ? `İmza parası ${fmt(o.bonus)} · ` : ''}${o.fee ? `Bonservis ${fmt(o.fee)} · ` : ''}Serbest kalma ${fmt(o.clause)}</p>
      <div class="row">${btn('✅ Kabul', 'accept', o.id, 'primary sm')}${o.type !== 'loan' ? btn('💬 Pazarlık', 'negotiate', o.id, 'sm', o.negotiated) : ''}${btn('✖ Reddet', 'reject', o.id, 'red sm')}</div></div>`;
  };
  const tl = tableLeague || lid;
  const rows = tl === lid ? standings()
    : S.world[tl].slice().sort((a, b) => b[1] - a[1]).map(x => [x[0], null]);
  return `<div class="card"><h2>📝 Sözleşmen ${S.loan ? '<span class="pill">Kiralık</span>' : ''}</h2>
    <div class="list-row">${badge(c.club)}<div class="grow"><b>${esc(c.club)}</b><span class="small muted">${LEAGUE[lid].flag} ${LEAGUE[lid].name}</span></div></div>
    <div class="stat-grid three">${box(fmt(c.wage), 'Yıllık')}${box(fmt(c.wage / 12), 'Aylık')}${box(S.freeAgent ? 'Bitti' : c.years + ' yıl', 'Süre')}</div>
    <div class="stat-grid three" style="margin-top:6px">${box(ROLES[c.role], 'Rol')}${box(fmt(c.clause), 'Serbest Kalma')}${box('%' + Math.round(ag.cut * 100), 'Komisyon')}</div>
    <div class="row">${btn(S.flags.wantsOut ? '📣 Transfer istedin' : '📣 Transfer iste', 'wantsout', '', 'sm', S.flags.wantsOut || !!S.loan || S.freeAgent)}
      ${S.freeAgent ? btn('📞 Yeni teklif ara', 'search', '', 'gold sm') : ''}
      ${S.p.age >= 30 ? btn('👋 Emekli ol', 'retire', '', 'red sm') : ''}</div></div>
  <h2 style="margin:4px 2px 8px;font-size:14px">📨 Gelen Teklifler (${S.offers.length})</h2>
  ${S.offers.map(offerCard).join('') || '<div class="card muted small">Şu an teklif yok. Teklifler Ocak ayında ve sezon sonunda gelir. Teklifler bir ay geçerlidir.</div>'}
  <div class="card"><h2>💼 Menajer</h2>${AGENTS.map(a => `<div class="list-row"><div class="grow"><b>${a.name} · %${Math.round(a.cut * 100)}</b><span class="small muted">${a.desc}${a.fame ? ` (Şöhret ${a.fame}+)` : ''}</span></div>${S.agent === a.id ? '<span class="pill lime">Aktif</span>' : btn('Seç', 'agent', a.id, 'sm', !!a.fame && S.p.fame < a.fame)}</div>`).join('')}</div>
  <div class="card"><h2>🏟️ Ligler & Takımlar</h2>
    <select id="tableSel">${LEAGUES.map(l => `<option value="${l.id}" ${l.id === tl ? 'selected' : ''}>${l.flag} ${l.name}${l.id === lid ? ' (senin ligin)' : ''}</option>`).join('')}</select>
    <div class="scroll" style="margin-top:8px"><table><tr><th>#</th><th class="l">Takım</th>${tl === lid ? '<th>O</th><th>G</th><th>B</th><th>M</th><th>Av</th><th>P</th>' : '<th>Güç</th>'}</tr>
    ${rows.map(([n, r], i) => `<tr class="${n === c.club ? 'me' : ''}"><td>${i + 1}</td><td class="l">${esc(n)}</td>${r ? `<td>${r.p}</td><td>${r.w}</td><td>${r.d}</td><td>${r.l}</td><td>${r.gf - r.ga}</td><td><b>${r.pts}</b></td>` : `<td>${Math.round(strOf(n))}</td>`}</tr>`).join('')}</table></div></div>`;
}

/* ---------- Gelişim ---------- */
function statsView() {
  const p = S.p, c = S.career, comp = S.season.comp;
  const stars = p.potential >= 90 ? '★★★★★' : p.potential >= 85 ? '★★★★☆' : p.potential >= 80 ? '★★★☆☆' : '★★☆☆☆';
  const troph = c.trophies.reduce((a, t) => (a[t.n] = (a[t.n] || 0) + 1, a), {});
  return `<div class="card"><h2>Nitelikler <small>${p.foot} ayak · Potansiyel <span style="color:var(--gold)">${stars}</span></small></h2>
    ${attr('Genel (OVR)', p.ovr)}${attr('Fizik', p.phy)}${attr('Kondisyon', p.fit)}${attr('Teknik', p.tec)}${attr('Zihinsel', p.men)}${attr('Moral', p.moral)}${attr('Bitiricilik+', p.sho)}${attr('Vizyon+', p.pas)}${attr('Sakatlık Riski', injuryRisk(), true)}${attr('Şöhret', p.fame)}</div>
  <div class="card"><h2>Bu Sezon</h2><table><tr><th class="l">Turnuva</th><th>Maç</th><th>Gol</th><th>Asist</th></tr>
    ${[['lig','Lig'],['kupa','Kupa'],['avrupa','Avrupa'],['milli','Milli']].map(([k, n]) => `<tr><td class="l">${n}</td><td>${comp[k].m}</td><td>${comp[k].g}</td><td>${comp[k].a}</td></tr>`).join('')}</table></div>
  <div class="card"><h2>Kariyer</h2><div class="stat-grid">${box(c.matches, 'Maç')}${box(c.goals, 'Gol')}${box(c.assists, 'Asist')}${box(c.motm, 'Maç Adamı')}${box(c.yellow, '🟨 Sarı')}${box(c.red, '🟥 Kırmızı')}${box(c.trophies.length, 'Kupa')}${box(c.caps, 'Milli Maç')}${box(c.natGoals, 'Milli Gol')}${box(c.cs, 'Gol Yemeden')}${box(c.clutch, 'Kritik An')}${box(c.peakOvr, 'Zirve OVR')}</div></div>
  <div class="card"><h2>🏆 Kupa Vitrini</h2>${Object.entries(troph).map(([n, k]) => `<span class="pill gold">🏆 ${esc(n)} ×${k}</span>`).join('') || '<p class="muted small">Vitrin boş. İlk kupanı bekliyor.</p>'}
    <div style="margin-top:6px">${c.awards.map(a => `<span class="pill lime">🏅 ${esc(a.n)} ${a.y}</span>`).join('')}</div></div>
  <div class="card"><h2>✨ Yetenekler</h2>${Object.entries(TRAITS).map(([id, t]) => `<span class="pill ${S.traits.includes(id) ? 'gold' : 'off'}" title="${t.desc}">${t.name}: ${t.desc}</span>`).join('')}</div>
  <div class="card"><h2>⚔️ Ezeli Rakip</h2><table><tr><th class="l"></th><th>OVR</th><th>Gol</th><th>Kupa</th></tr>
    <tr class="me"><td class="l">${esc(p.name)}</td><td>${p.ovr}</td><td>${c.goals}</td><td>${c.trophies.length}</td></tr>
    <tr><td class="l">${esc(S.rival.name)}</td><td>${S.rival.ovr}</td><td>${S.rival.goals}</td><td>${S.rival.trophies}</td></tr></table></div>
  <div class="card"><h2>📚 Sezon Geçmişi</h2><div class="scroll"><table><tr><th class="l">Sezon</th><th class="l">Kulüp</th><th>Yaş</th><th>M</th><th>G</th><th>A</th><th>Puan</th><th>OVR</th></tr>
    ${S.history.map(h => `<tr><td class="l">${h.season}</td><td class="l">${esc(h.club)}</td><td>${h.age}</td><td>${h.m}</td><td>${h.g}</td><td>${h.a}</td><td>${h.r || '-'}</td><td>${h.ovr}</td></tr>`).join('') || '<tr><td colspan="8" class="muted">İlk sezonun sürüyor</td></tr>'}</table></div></div>
  <div class="card"><h2>🎖️ Başarımlar <small>${S.ach.length}/${ACHIEVEMENTS.length}</small></h2>${ACHIEVEMENTS.map(([id, n, d]) => `<span class="pill ${S.ach.includes(id) ? 'gold' : 'off'}">${n} · ${d}</span>`).join('')}</div>`;
}

/* ---------- Yaşam ---------- */
const actionCost = a => a.cost ? Math.max(200, Math.round(S.contract.wage * a.cost / 100) * 100) : 0;
const giftCost = () => Math.max(500, Math.round(S.contract.wage * .03 / 100) * 100);
function lifeView() {
  const p = S.p;
  const invTotal = Object.values(S.invest).reduce((a, b) => a + b, 0);
  return `<div class="card"><h2>👥 İlişkiler <small>Aksiyon: ${'⚡'.repeat(S.ap) || 'bitti'}</small></h2>
    ${RELATIONS.map(r => {
      const v = S.rel[r.id];
      if (v === null) return `<div class="list-row"><span style="font-size:24px">${r.icon}</span><div class="grow"><b>${r.name}</b><span class="small muted">Henüz hayatında kimse yok.</span></div></div>`;
      return `<div style="padding:8px 0;border-bottom:1px solid var(--line)"><div class="list-row" style="border:0;padding:0 0 4px"><span style="font-size:24px">${r.icon}</span><div class="grow"><b>${r.id === 'partner' && S.married ? 'Eşin' : r.name} · ${Math.round(v)}</b>${bar(v)}<span class="small muted">${r.perk}${r.id === 'family' && S.kids ? ` · ${S.kids} çocuk` : ''}</span></div></div>
      <div class="row" style="margin-top:0">${REL_ACTIONS.map(a => btn(a.id === 'gift' ? `${a.name} (${fmt(giftCost())})` : a.name, 'rel', `${r.id}:${a.id}`, 'sm', S.ap < 1)).join('')}</div></div>`;
    }).join('')}</div>
  <div class="card"><h2>🌆 Aktiviteler</h2><div class="grid3">${LIFE_ACTIONS.map(a => `<button class="btn action" data-act="live" data-arg="${a.id}" ${S.ap < 1 ? 'disabled' : ''}>${a.icon} <small>${a.name}<br>${a.cost ? fmt(actionCost(a)) : a.desc}</small></button>`).join('')}</div></div>
  <div class="card"><h2>🤝 Sponsorlar <small>${S.sponsors.length}/3 · 📱 ${num(p.followers)}</small></h2>
    ${SPONSORS.map(s => {
      const has = S.sponsors.includes(s.id), locked = p.fame < s.fame;
      return `<div class="list-row"><span style="font-size:22px">${s.icon}</span><div class="grow"><b>${s.name}</b><span class="small muted">${fmt(s.pay)}/yıl · Şöhret ${s.fame}+</span></div>${has ? btn('Bitir', 'sponsor', s.id, 'red sm') : btn(locked ? '🔒' : 'İmzala', 'sponsor', s.id, 'primary sm', locked || S.sponsors.length >= 3)}</div>`;
    }).join('')}</div>
  <div class="card"><h2>🏠 Varlıklar</h2>${ASSETS.map(a => {
    const own = S.assets.includes(a.id);
    return `<div class="list-row"><span style="font-size:22px">${a.icon}</span><div class="grow"><b>${a.name}</b><span class="small muted">${fmt(a.price)} · aylık ${fmt(a.upkeep)}${a.bonus ? ' · ' + a.bonus : ''}</span></div>${own ? btn('Sat', 'sell', a.id, 'sm') : btn('Al', 'buy', a.id, 'primary sm', p.money < a.price)}</div>`;
  }).join('')}</div>
  <div class="card"><h2>📈 Yatırımlar <small>Toplam ${fmt(invTotal)}</small></h2>${INVESTMENTS.map(v => `<div style="padding:8px 0;border-bottom:1px solid var(--line)"><b>${v.icon} ${v.name}</b> <span class="small muted">≈%${Math.round(v.ret * 100)} ± %${Math.round(v.vol * 100)} · Sende: ${fmt(S.invest[v.id] || 0)}</span>
    <div class="row">${INVEST_AMOUNTS.map(x => btn('+' + fmt(x), 'invest', `${v.id}:${x}`, 'sm', p.money < x)).join('')}${S.invest[v.id] ? btn('Nakde çevir', 'cashout', v.id, 'gold sm') : ''}</div></div>`).join('')}</div>
  <div class="card"><h2>💛 Hayır İşleri <small>Toplam ${fmt(S.flags.donated || 0)}</small></h2><div class="row" style="margin-top:0">${[5000, 50000, 500000, 2000000].map(x => btn(fmt(x), 'donate', x, 'sm', p.money < x)).join('')}</div>
    ${S.flags.foundation ? '<p class="small" style="margin-top:8px">🏫 Vakfın aktif: genç sporculara burs veriyor.</p>' : btn('🏫 Kendi vakfını kur (3M €)', 'foundation', '', 'block', p.money < 3e6)}</div>`;
}

/* ---------- Emekli / TD / Sportif Direktör / Yorumcu ---------- */
const feedCard = () => `<div class="card"><h2>Akış</h2><div class="feed">${S.log.slice(0, 25).map(feedItem).join('')}</div></div>${btn('🔄 Yeni Kariyer / Sıfırla', 'reset', '', 'red block')}`;
function retiredView() {
  return `<div class="card"><h2>🎖️ Kariyer Özeti</h2>${summaryHtml()}
  <div class="row">${btn('👔 Teknik Direktör Ol', 'after', 'coach', 'primary')}${btn('🏛️ Sportif Direktör', 'after', 'dof')}${btn('🎙️ Yorumcu Ol', 'after', 'pundit')}</div></div>${feedCard()}`;
}
function coachView() {
  const k = S.coach, l = LEAGUE[leagueOf(k.club)];
  const choose = (obj, cur, act) => `<div class="grid3">${Object.entries(obj).map(([id, v]) => btn(v.n, act, id, 'sm' + (cur === id ? ' primary' : ''))).join('')}</div>`;
  return `<div class="card"><div class="list-row">${badge(k.club)}<div class="grow"><b>${esc(k.club)}</b><span class="small muted">${l.flag} ${l.name} · Kadro gücü ${Math.round(strOf(k.club))}</span></div></div>
    <div class="stat-grid">${box(k.rep, 'İtibar')}${box(Math.round(k.trust), 'Güven')}${box(k.seasons, 'Sezon')}${box(k.trophies.length, 'Kupa')}</div></div>
  <div class="card"><h2>📋 Taktik</h2>${choose(TACTICS, k.tactic, 'tactic')}<h2 style="margin-top:12px">🛒 Transfer Politikası</h2>${choose(POLICIES, k.policy, 'policy')}</div>
  ${k.trophies.length ? `<div class="card"><h2>🏆 Kupalar</h2>${k.trophies.map(t => `<span class="pill gold">${esc(t.n)} ${t.y}</span>`).join('')}</div>` : ''}${feedCard()}`;
}
function dofView() {
  const d = S.dof, l = LEAGUE[leagueOf(d.club)];
  return `<div class="card"><div class="list-row">${badge(d.club)}<div class="grow"><b>${esc(d.club)}</b><span class="small muted">${l.flag} ${l.name}</span></div></div>
    <div class="stat-grid">${box(fmt(d.budget), 'Kulüp Bütçesi')}${box(d.rep, 'İtibar')}${box(d.seasons, 'Sezon')}${box(d.trophies.length, 'Kupa')}</div></div>${feedCard()}`;
}
function punditView() {
  const k = S.pundit;
  return `<div class="card"><h2>🎙️ Stüdyo</h2><div class="stat-grid">${box(k.pop, 'Popülerlik')}${box(k.cred, 'Güvenilirlik')}${box(k.seasons, 'Sezon')}${box(num(S.p.followers), 'Takipçi')}</div>
    <h2 style="margin-top:12px">Yorum tarzı</h2><div class="grid3">${Object.entries(PUNDIT).map(([id, v]) => btn(v.n, 'style', id, 'sm' + (k.style === id ? ' primary' : ''))).join('')}</div></div>${feedCard()}`;
}

/* ===================== AKSİYONLAR ===================== */
async function resetGame() {
  store.del(SAVE_KEY);
  S = null; tab = 'home'; tableLeague = null;
  render(); window.scrollTo(0, 0);
}
const useAp = () => { if (S.ap < 1) { toast('Bu ayın aksiyonları bitti'); return false; } S.ap--; return true; };

const ACTIONS = {
  tab(a) { tab = a; render(); window.scrollTo(0, 0); },
  start() {
    const val = n => document.querySelector(`input[name=${n}]:checked`).value;
    newGame({
      name:$('#fName').value.trim() || pick(['Arda Demir','Emre Kaya','Kaan Yılmaz','Efe Aslan']),
      age:val('age'), pos:val('pos'), foot:val('foot'),
      nation:$('#fNation').value, league:$('#fLeague').value, club:$('#fClub').value,
      gameMode:$('#fMode').value, slot:+$('#fSlot').value
    });
  },
  loadSlot(i) {
    const data = store.get(SLOT_KEY(i));
    if (!data) return toast('Slot boş');
    S = data; save(); render(); toast(`Slot ${i} yüklendi`);
  },
  delSlot(i) {
    store.del(SLOT_KEY(i));
    toast(`Slot ${i} silindi`);
    render();
  },
  exportJson() {
    if (!S) return;
    const blob = new Blob([JSON.stringify(S, null, 2)], { type:'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${S.p.name.replace(/\s+/g, '_')}_${S.year}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
    toast('JSON yedek indirildi');
  },
  toggle2d() { S.settings = S.settings || {}; S.settings.match2D = !(S.settings.match2D !== false); },
  toggleMute() { S.settings = S.settings || {}; S.settings.mute = !S.settings.mute; },
  async month() { await playMonth(); },
  async season() {
    const y = S.year;
    while (S && S.mode === 'player' && !S.freeAgent && S.year === y) {
      if (await playMonth() !== 'ok') break;
    }
  },
  train(id) {
    const t = TRAINING.find(x => x.id === id), cost = actionCost(t);
    if (S.p.money < cost) return toast('Yeterli paran yok');
    if (!useAp()) return;
    S.p.money -= cost;
    const tired = S.p.fit < 35 && !['rest','phsy'].includes(id);
    applyFx(t.fx);
    if (t.heal && S.injury > 1 && chance(.5)) { S.injury--; toast('Tedavi işe yaradı: 1 ay erken dönüş'); }
    else toast(`${t.icon} ${t.name} tamam`);
    if (tired && S.gameMode !== 'ironman' && chance(.3)) { S.injury = 1; S.p.health = clamp(S.p.health - 10); log('🚑 Yorgun antrenman sakatlık getirdi!', 'bad'); }
  },
  live(id) {
    const a = LIFE_ACTIONS.find(x => x.id === id), cost = actionCost(a);
    if (S.p.money < cost) return toast('Yeterli paran yok');
    if (!useAp()) return;
    S.p.money -= cost; applyFx(a.fx);
    if (a.risk && chance(a.risk.p)) { applyFx(a.risk.fx); log(`⚠️ ${a.risk.msg}`, 'bad'); toast(a.risk.msg); }
    else toast(`${a.icon} ${a.name}`);
  },
  rel(arg) {
    const [who, act] = arg.split(':');
    const v = S.rel[who], nm = RELATIONS.find(r => r.id === who).name;
    if (v === null) return;
    if (act === 'gift' && S.p.money < giftCost()) return toast('Yeterli paran yok');
    if (!useAp()) return;
    if (act === 'praise') { applyFx({ [who]:ri(3, 7) }); toast(`${nm} memnun kaldı`); }
    if (act === 'gift') { S.p.money -= giftCost(); applyFx({ [who]: who === 'coach' ? ri(1, 4) : ri(9, 15), happy:2 }); toast(who === 'coach' ? 'Hoca hediyeyi biraz tuhaf karşıladı' : `${nm} çok sevindi`); }
    if (act === 'fight') { applyFx({ [who]:-ri(10, 18), moral: chance(.4) ? 5 : -6 }); toast(`${nm} ile tartıştın`); }
    if (act === 'support') {
      if (v < 45) { applyFx({ [who]:-3 }); return toast(`${nm}: "Şu an olmaz."`); }
      const gain = { coach:{ men:.5, coach:2 }, agent:{ agent:-2 }, captain:{ moral:9, men:.3 }, family:{ moral:8, happy:9 }, partner:{ moral:10, happy:8 } }[who];
      applyFx(gain);
      if (who === 'agent') {
        if (chance(.4) && S.contract.role !== 'youth' && !S.loan) {
          const extra = makeOffers(false);
          if (extra.length) { S.offers = S.offers.concat(extra[0]); S.offersFresh = true; return toast('Menajerin yeni bir teklif buldu!'); }
        }
        return toast('Menajerin piyasayı yokluyor');
      }
      toast(`${nm} yanında`);
    }
  },
  accept(id) {
    const o = S.offers.find(x => x.id === id);
    if (!o) return;
    if (o.type === 'transfer' && o.fee && o.fee < S.contract.clause && S.contract.years > 1 && !S.flags.wantsOut && chance(.3)) {
      S.offers = S.offers.filter(x => x !== o);
      log(`🚫 ${S.contract.club}, ${o.club} teklifini reddetti. (İpucu: transfer iste)`, 'bad');
      return toast('Kulübün teklifi reddetti!');
    }
    joinClub(o);
    S.offers = [];
    toast('İmza atıldı! ✍️');
  },
  negotiate(id) {
    const o = S.offers.find(x => x.id === id);
    if (!o || o.negotiated) return;
    o.negotiated = true;
    const power = AGENTS.find(a => a.id === S.agent).power;
    if (chance(.45 + power * .15)) {
      o.wage = Math.round(o.wage * rnd(1.1, 1.28) / 1000) * 1000; o.bonus = Math.round(o.bonus * 1.2 / 1000) * 1000;
      if (o.role === 'rot' && chance(.35)) o.role = 'first';
      toast('Pazarlık başarılı! 💰');
    } else if (chance(.2) && !(S.freeAgent && S.offers.length === 1)) {
      S.offers = S.offers.filter(x => x !== o); toast(`${o.club} masadan kalktı!`);
    } else toast('Kulüp rakamı artırmadı');
  },
  reject(id) {
    if (S.freeAgent && S.offers.length === 1) return toast('Son teklif! Önce yeni teklif ara veya kabul et.');
    S.offers = S.offers.filter(x => x.id !== id);
  },
  search() {
    S.offers = makeOffers(true); S.offersFresh = true;
    toast(`${S.offers.length} teklif geldi`);
  },
  wantsout() {
    S.flags.wantsOut = true; S.rel.coach = clamp(S.rel.coach - 15); S.rel.captain = clamp(S.rel.captain - 8);
    log('📣 Transfer listesine konmak istedin.', 'info');
    toast('Talebin yönetime iletildi');
  },
  agent(id) {
    S.agent = id; S.rel.agent = 55;
    toast('Yeni menajerin hazır');
  },
  sponsor(id) {
    const s = SPONSORS.find(x => x.id === id);
    if (S.sponsors.includes(id)) { S.sponsors = S.sponsors.filter(x => x !== id); return toast('Anlaşma bitti'); }
    if (S.sponsors.length >= 3 || S.p.fame < s.fame) return;
    S.sponsors.push(id);
    log(`🤝 ${s.name} ile sponsorluk imzaladın (${fmt(s.pay)}/yıl, sezon sonunda ödenir).`, 'good');
    toast('Sponsorluk imzalandı');
  },
  buy(id) {
    const a = ASSETS.find(x => x.id === id);
    if (S.p.money < a.price || S.assets.includes(id)) return;
    S.p.money -= a.price; S.assets.push(id);
    S.p.happy = clamp(S.p.happy + a.happy); S.p.fame = clamp(S.p.fame + a.fame);
    log(`${a.icon} ${a.name} satın aldın.`, 'good'); toast('Hayırlı olsun!');
  },
  sell(id) {
    const a = ASSETS.find(x => x.id === id);
    if (!S.assets.includes(id)) return;
    S.assets = S.assets.filter(x => x !== id);
    S.p.money += Math.round(a.price * (a.cat === 'Ev' ? .9 : a.cat === 'Ekip' ? 0 : .6));
    S.p.happy = clamp(S.p.happy - a.happy); S.p.fame = clamp(S.p.fame - a.fame);
    toast(a.cat === 'Ekip' ? 'Yollar ayrıldı' : 'Satıldı');
  },
  invest(arg) {
    const [id, x] = arg.split(':'); const amt = +x;
    if (S.p.money < amt) return;
    S.p.money -= amt; S.invest[id] = (S.invest[id] || 0) + amt; toast('Yatırım yapıldı');
  },
  cashout(id) { S.p.money += S.invest[id] || 0; delete S.invest[id]; toast('Nakde çevrildi'); },
  donate(x) {
    const amt = +x;
    if (S.p.money < amt) return;
    S.p.money -= amt; S.flags.donated = (S.flags.donated || 0) + amt;
    const k = Math.log10(amt) - 3;
    S.p.fame = clamp(S.p.fame + k * 1.5); S.p.happy = clamp(S.p.happy + k * 4);
    log(`💛 ${fmt(amt)} bağışladın.`, 'good'); toast('İyilik yaptın 💛');
  },
  foundation() {
    if (S.p.money < 3e6 || S.flags.foundation) return;
    S.p.money -= 3e6; S.flags.foundation = true; S.flags.donated = (S.flags.donated || 0) + 3e6;
    S.p.fame = clamp(S.p.fame + 10); S.p.happy = clamp(S.p.happy + 20);
    log(`🏫 ${esc(S.p.name)} Vakfı kuruldu!`, 'gold');
  },
  async retire() {
    const ok = await modal({ icon:'👋', title:'Emin misin?', body:'Futbolculuk kariyerin sona erecek.', buttons:[{ t:'Evet, bırakıyorum', v:1, c:'red' }, { t:'Vazgeç', v:0 }] });
    if (ok) await retire();
  },
  async reset() {
    const ok = await modal({ icon:'🔄', title:'Kariyer silinsin mi?', body:'Aktif ilerleme silinecek (Kayıt slotları ve Efsaneler Salonu korunur).', buttons:[{ t:'Evet, sıfırla', v:1, c:'red' }, { t:'Vazgeç', v:0 }] });
    if (ok) await resetGame();
  },
  after(a) { afterCareer(a); },
  tactic(a) { S.coach.tactic = a; },
  policy(a) { S.coach.policy = a; },
  style(a) { S.pundit.style = a; },
  async careerTurn() {
    if (S.mode === 'coach') await coachSeason();
    else if (S.mode === 'dof') await dofSeason();
    else await punditSeason();
  }
};

/* ===================== 5) BAŞLATMA ===================== */
document.addEventListener('click', async e => {
  const el = e.target.closest('[data-act]');
  if (!el || el.disabled || busy) return;
  const act = el.dataset.act;
  busy = true;
  try {
    await ACTIONS[act](el.dataset.arg);
  } catch (err) {
    console.error(err);
    toast('Bir hata oluştu, kayıt korunuyor');
    S = store.get(SAVE_KEY);
  } finally {
    busy = false;
  }
  if (act === 'start' || act === 'tab' || act === 'loadSlot') return;
  if (S) { if (S.mode === 'player') { S.p.ovr = calcOvr(S.p); checkProgress(); } save(); }
  render();
});
document.addEventListener('change', e => {
  if (e.target.id === 'tableSel') { tableLeague = e.target.value; render(); }
  if (e.target.id === 'importFile' && e.target.files[0]) {
    const r = new FileReader();
    r.onload = () => {
      try {
        const data = JSON.parse(r.result);
        if (!data?.p || !data?.world) return toast('Geçersiz JSON dosyası');
        S = data; save(); render(); toast('Kariyer başarıyla yüklendi!');
      } catch { toast('JSON okunamadı'); }
    };
    r.readAsText(e.target.files[0]);
  }
});

S = store.get(SAVE_KEY);
render();
