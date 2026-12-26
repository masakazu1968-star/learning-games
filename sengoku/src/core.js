/* ===== データ：国 名,城,経度,緯度,石高(万石),城の堅さ1-5,大名 ===== */
const PROV=`津軽,大浦城,140.45,40.7,9,2,南部|陸奥,三戸城,141.2,40.35,20,2,南部|陸中,高水寺城,141.2,39.45,16,2,国人|陸前,寺池城,141.15,38.6,26,2,葛西|磐城,小高城,140.9,37.5,14,2,相馬|会津,黒川城,139.75,37.4,26,3,蘆名|米沢,米沢城,140.35,37.95,22,2,伊達|出羽,山形城,140.15,38.5,18,2,最上|秋田,檜山城,140.25,39.8,15,2,安東|越後,春日山城,138.3,37.1,26,5,上杉|下越,新発田城,139.2,37.85,17,3,上杉|常陸,太田城,140.4,36.4,34,3,佐竹|下野,宇都宮城,139.8,36.7,28,2,宇都宮|上野,箕輪城,138.95,36.5,32,3,長野|武蔵,河越城,139.4,35.95,42,3,北条|相模,小田原城,139.2,35.4,20,5,北条|下総,佐倉城,140.25,35.8,28,2,千葉|上総,久留里城,140.1,35.25,26,3,里見|甲斐,躑躅ヶ崎館,138.65,35.65,23,3,武田|南信濃,高遠城,138,35.75,18,2,武田|北信濃,海津城,138.15,36.45,20,3,武田|駿河,駿府館,138.4,35.05,16,3,今川|遠江,曳馬城,137.85,34.9,23,2,今川|三河,岡崎城,137.35,35,28,2,松平|尾張,清洲城,136.92,35.15,48,2,織田|美濃,稲葉山城,136.9,35.65,48,4,斎藤|飛騨,桜洞城,137.25,36.15,5,2,姉小路|伊勢,大河内城,136.45,34.5,42,3,北畠|伊賀,上野城,136.15,34.75,9,3,国人|越中,富山城,137.2,36.62,32,2,神保|能登,七尾城,136.9,37.2,18,4,能登畠山|加賀,尾山御坊,136.6,36.45,34,3,一向宗|越前,一乗谷城,136.25,35.95,46,3,朝倉|若狭,後瀬山城,135.75,35.48,10,3,若狭武田|北近江,小谷城,136.25,35.5,32,4,浅井|南近江,観音寺城,136.15,35.08,42,3,六角|山城,二条城,135.75,35,24,2,三好|大和,多聞山城,135.9,34.4,40,3,三好|摂津,芥川山城,135.25,34.88,34,3,三好|石山,石山御坊,135.52,34.6,24,5,一向宗|紀伊,雑賀城,135.4,33.95,25,3,雑賀|丹波,八木城,135.35,35.2,26,3,国人|丹後,弓木城,135.1,35.6,12,2,一色|但馬,此隅山城,134.7,35.45,13,3,山名|因幡,鳥取城,134.2,35.4,11,3,山名|播磨,御着城,134.7,34.95,36,2,赤松|美作,高田城,133.95,35.1,17,2,尼子|備前,天神山城,134,34.72,23,3,浦上|備中,松山城,133.5,34.8,18,3,三村|伯耆,羽衣石城,133.6,35.35,11,2,尼子|出雲,月山富田城,132.95,35.25,20,5,尼子|石見,山吹城,132.3,34.92,12,3,尼子|安芸,吉田郡山城,132.5,34.5,21,4,毛利|備後,神辺城,133.1,34.65,19,2,毛利|周防,山口館,131.55,34.2,30,2,毛利|阿波,勝瑞城,134.3,33.95,19,2,三好|讃岐,十河城,133.95,34.22,14,2,三好|淡路,洲本城,134.85,34.4,7,2,三好|伊予,湯築城,132.8,33.7,32,2,河野|土佐,岡豊城,133.6,33.65,14,3,長宗我部|幡多,中村城,132.95,33.1,9,2,一条|豊前,門司城,131,33.65,15,3,大友|豊後,府内城,131.5,33.15,38,3,大友|筑前,立花山城,130.55,33.65,30,3,大友|筑後,柳川城,130.6,33.2,24,3,国人|肥前,佐嘉城,130.1,33.3,22,2,龍造寺|島原,日野江城,130.05,32.8,14,2,有馬|肥後,隈本城,130.85,32.8,32,3,国人|人吉,人吉城,130.75,32.2,12,3,相良|日向,佐土原城,131.35,32.2,14,2,伊東|薩摩,内城,130.4,31.75,26,3,島津|大隅,高山城,130.95,31.35,12,2,肝付`
.split('|').map((s,i)=>{const a=s.split(',');return{i,n:a[0],c:a[1],x:(a[2]-128.9)*80,y:(41.75-a[3])*98.5,k:+a[4],l:+a[5],o:a[6]}});
const PI={};PROV.forEach(p=>PI[p.n]=p.i);
/* 守りの上限：名城は7か8、ほかは5 */
const FAME={石山:8,相模:8,越後:7,出雲:7,美濃:7,能登:7,北近江:7,安芸:7,肥後:7},ML=PROV.map(p=>FAME[p.n]||5);
/* 街道と海路（~は海路） */
const EDGES=`津軽-陸奥 津軽-秋田 陸奥-陸中 陸奥-秋田 陸中-陸前 陸中-秋田 秋田-出羽 陸前-出羽 陸前-米沢 陸前-磐城 出羽-米沢 出羽-下越 米沢-会津 米沢-磐城 磐城-会津 磐城-常陸 会津-下越 会津-下野 下越-越後 常陸-下野 常陸-下総 下野-上野 下野-武蔵 下野-下総 上野-越後 上野-北信濃 上野-武蔵 武蔵-下総 武蔵-相模 武蔵-甲斐 下総-上総 相模~上総 相模-甲斐 相模-駿河 甲斐-駿河 甲斐-南信濃 甲斐-北信濃 北信濃-越後 北信濃-南信濃 南信濃-遠江 南信濃-美濃 南信濃-三河 駿河-遠江 遠江-三河 三河-尾張 尾張-美濃 尾張-伊勢 美濃-飛騨 美濃-北近江 美濃-越前 飛騨-越中 飛騨-北信濃 越後-越中 越中-能登 越中-加賀 能登-加賀 加賀-越前 越前-北近江 越前-若狭 若狭-北近江 若狭-丹波 若狭-丹後 北近江-南近江 南近江-山城 南近江-伊賀 南近江-伊勢 伊勢-伊賀 伊勢-大和 伊勢-紀伊 伊賀-大和 山城-大和 山城-摂津 山城-丹波 山城-石山 大和-石山 大和-紀伊 紀伊-石山 摂津-石山 摂津-丹波 摂津-播磨 丹波-丹後 丹波-但馬 丹波-播磨 丹後-但馬 但馬-因幡 但馬-播磨 因幡-伯耆 因幡-美作 播磨-備前 播磨-美作 備前-美作 備前-備中 美作-伯耆 美作-備中 備中-備後 備中-伯耆 伯耆-出雲 出雲-石見 出雲-備後 石見-安芸 石見-周防 安芸-備後 安芸-周防 摂津~淡路 播磨~淡路 淡路~阿波 紀伊~淡路 阿波-讃岐 阿波-土佐 讃岐-伊予 讃岐~備前 伊予-土佐 伊予-幡多 伊予~安芸 伊予~豊後 幡多~豊後 土佐-幡多 周防~豊前 豊前-豊後 豊前-筑前 筑前-筑後 筑前-肥前 筑後-肥前 筑後-豊後 筑後-肥後 肥前-島原 島原~肥後 肥後-豊後 肥後-人吉 肥後-日向 人吉-薩摩 人吉-日向 日向-豊後 日向-大隅 薩摩-大隅 薩摩-日向`
.split(' ').map(e=>{const s=e.includes('~');const[a,b]=e.split(s?'~':'-');return{a:PI[a],b:PI[b],s}});
const ADJ=PROV.map(()=>[]);EDGES.forEach(e=>{ADJ[e.a].push(e.b);ADJ[e.b].push(e.a)});
/* 家臣 名:戦:政（先頭が当主、@国 で居城を指定） */
const CLAN={};
`織田#c9a227=織田信長:88:95,柴田勝家:88:52,丹羽長秀:74:80,木下藤吉郎:78:92,佐久間信盛:66:60,前田利家:82:66,滝川一益:80:68
松平#4f7a4a=松平元康:82:90,酒井忠次:80:72,石川数正:68:78,本多忠勝:92:42,鳥居元忠:72:55
今川#7d5a8c=今川氏真:34:52,朝比奈泰朝:76:58@遠江,岡部元信:80:55,三浦義鎮:42:58
武田#a8332a=武田信玄:95:93,武田信繁:82:78,馬場信春:88:66@北信濃,山県昌景:91:60,高坂昌信:82:76@北信濃,内藤昌豊:82:74@南信濃,山本勘助:72:80,真田幸隆:78:88@北信濃,秋山虎繁:78:64@南信濃
上杉#3f6da3=上杉謙信:99:70,柿崎景家:88:32,直江景綱:66:85,宇佐美定満:78:76,甘粕景持:80:48,本庄繁長:82:44@下越,色部勝長:74:52@下越
北条#5f8f9c=北条氏康:88:95,北条氏政:62:70,北条綱成:91:50@武蔵,北条幻庵:52:86,北条氏照:78:68@武蔵,大道寺政繁:66:68@武蔵,松田憲秀:58:66
長野#8b8f4e=長野業正:86:78,上泉信綱:90:40,長野業盛:70:46
佐竹#6b6fae=佐竹義昭:74:76,佐竹義重:88:70,佐竹義廉:52:66
宇都宮#b88a5a=宇都宮広綱:54:60,芳賀高定:62:80,益子勝宗:66:44
千葉#94a7b8=千葉胤富:66:58,原胤貞:62:56,高城胤吉:58:54
里見#3d8a80=里見義堯:78:82,里見義弘:78:62,正木時茂:86:54
蘆名#b5574a=蘆名盛氏:80:84,金上盛備:58:82,佐瀬種常:70:46
伊達#46568a=伊達晴宗:64:74,伊達輝宗:68:76,鬼庭良直:78:70,中野宗時:50:66
相馬#777=相馬盛胤:80:60,相馬義胤:76:52
最上#9a6b3c=最上義守:62:64,氏家定直:60:74
葛西#7f9a63=葛西晴信:60:58,千葉重光:58:46
南部#8c4a63=南部晴政:80:66,石川高信:78:70@津軽,九戸政実:86:46,北信愛:60:78
安東#5b7f9e=安東愛季:76:76,大高光忠:60:52
斎藤#5a7d3a=斎藤義龍:80:82,稲葉一鉄:80:62,氏家卜全:74:56,安藤守就:68:62,竹中半兵衛:72:90
姉小路#a99a8a=姉小路良頼:48:66,姉小路頼綱:62:68
北畠#6f5f96=北畠具教:78:64,鳥屋尾満栄:56:70,木造具政:62:52
神保#a0785e=神保長職:66:68,寺島職定:58:52
能登畠山#578f7a=畠山義綱:48:60,長続連:64:72,遊佐続光:56:62
一向宗#4a4a4a=本願寺顕如:62:92@石山,下間頼廉:80:76@石山,杉浦玄任:74:50@加賀,七里頼周:68:46@加賀
朝倉#3f8f6a=朝倉義景:46:64,朝倉景健:64:48,朝倉景鏡:54:58,真柄直隆:88:20,山崎吉家:72:64
若狭武田#c07a6a=武田義統:48:52,粟屋勝久:70:54
浅井#40779a=浅井長政:84:72,赤尾清綱:74:60,遠藤直経:80:58,磯野員昌:86:44
六角#9c8440=六角義賢:66:62,蒲生定秀:72:78,後藤賢豊:62:74,三雲成持:56:58
三好#2f5d62=三好長慶:80:92@摂津,松永久秀:76:93@大和,三好義興:72:74@山城,十河一存:89:46@讃岐,三好実休:78:72@阿波,安宅冬康:72:78@淡路,三好長逸:66:60@山城,岩成友通:66:56@摂津
雑賀#b0484f=雑賀孫一:90:54,鈴木重意:78:56,土橋守重:70:48
一色#8a7aa0=一色義道:52:50,稲富祐秀:68:40
山名#a37f2f=山名祐豊:58:64,垣屋続成:62:58,武田高信:70:52@因幡
赤松#7a8f94=赤松義祐:42:50,小寺政職:50:64,黒田職隆:62:80,別所安治:72:58
尼子#c4733a=尼子義久:52:56,宇山久兼:64:76,立原久綱:62:72@伯耆,本城常光:80:42@石見,牛尾幸清:66:54@美作,山中鹿介:86:54
浦上#5c6f3f=浦上宗景:66:68,宇喜多直家:78:95,明石行雄:66:60
三村#9a5c7a=三村家親:76:64,三村元親:62:52
毛利#1f6f8b=毛利元就:92:99,毛利隆元:68:86@周防,吉川元春:91:66,小早川隆景:84:92@備後,福原貞俊:64:76,内藤隆春:60:62@周防,口羽通良:62:74
河野#6e93b5=河野通宣:50:58,村上武吉:86:66,平岡房実:62:60
長宗我部#8a9b2f=長宗我部元親:86:84,吉田孝頼:70:80,久武親信:74:62,吉良親貞:78:66
一条#b490b0=一条兼定:36:48,土居宗珊:70:72
大友#b33f3f=大友宗麟:64:86,立花道雪:95:76@筑前,高橋紹運:88:74@筑前,臼杵鑑速:68:84,吉弘鑑理:76:66@豊前,角隈石宗:58:78
龍造寺#476b3a=龍造寺隆信:86:72,鍋島直茂:82:90,百武賢兼:80:38,江里口信常:80:30
有馬#4d86b0=有馬義貞:52:62,大村純忠:54:66
相良#8f6f4f=相良義陽:64:68,深水長智:48:80,丸目長恵:82:30
伊東#a06a90=伊東義祐:66:68,伊東祐安:70:50,山田宗昌:74:46
島津#333f6b=島津貴久:82:86,島津義久:72:90,島津義弘:95:66,島津歳久:74:74,伊集院忠朗:70:78,新納忠元:86:58
肝付#6a8a5f=肝付兼続:78:66,伊地知重興:64:52
国人#b9b2a3=`.split('\n').forEach(l=>{const m=l.match(/^(.+?)(#\w+)=(.*)$/);CLAN[m[1]]={col:m[2],g:m[3]}});
/* 後から現れる者 年:国:名:戦:政 */
const LATER=`1562:播磨:黒田官兵衛:74:96|1563:美濃:明智光秀:82:92|1564:三河:榊原康政:88:68|1564:甲斐:真田昌幸:86:94|1565:大和:島左近:92:62|1566:越後:斎藤朝信:86:60|1566:薩摩:島津家久:91:62|1567:尾張:蜂須賀小六:72:70|1567:近江:藤堂高虎:82:84|1568:備前:花房正幸:76:52|1569:三河:井伊直政:90:72|1570:伊勢:九鬼嘉隆:80:64|1570:出羽:最上義光:82:90|1571:周防:安国寺恵瓊:38:90|1572:尾張:加藤清正:91:76|1572:会津:蘆名盛隆:72:64|1573:北近江:石田三成:58:95|1573:尾張:福島正則:88:50|1574:南近江:蒲生氏郷:86:86|1575:越後:直江兼続:76:92|1576:讃岐:仙石秀久:72:58|1577:豊後:立花宗茂:94:76|1578:肥後:加藤嘉明:80:70|1580:南近江:大谷吉継:82:86|1581:米沢:片倉小十郎:80:90|1582:米沢:伊達政宗:89:92|1583:米沢:伊達成実:88:56|1585:北信濃:真田幸村:95:78`
.replace('近江:藤堂','北近江:藤堂').split('|').map(s=>{const a=s.split(':');return{y:+a[0],p:PI[a[1]],n:a[2],w:+a[3],pl:+a[4]}});
const GEN=[],HEAD={};
for(const c in CLAN){const own=PROV.filter(p=>p.o===c);if(!CLAN[c].g)continue;CLAN[c].g.split(',').forEach((s,k)=>{const[a,at]=s.split('@');const[n,w,pl]=a.split(':');const at2=at!=null?PI[at]:own[0].i;if(!k)HEAD[c]=GEN.length;GEN.push({n,w:+w,p:+pl,c,at:at2})})}
LATER.forEach(l=>GEN.push({n:l.n,w:l.w,p:l.pl,c:null,at:l.p,y:l.y}));
const CLANS=Object.keys(CLAN).filter(c=>c!=='国人');
const SEASON=['春','夏','秋','冬'],WIN=48,KYO=PI['山城'];
/* ===== 状態と規則 ===== */
/* 守り1ごとの効き目（やさしい・ふつう・難しい） */
const FORT=[.11,.16,.22];
let S,LOG=[];
const rnd=(a=1,b)=>b==null?Math.random()*a:a+Math.random()*(b-a);
const say=(t,big)=>LOG.push({t,big});
const year=()=>1561+Math.floor(S.t/4),sea=()=>S.t%4;
function newGame(me,lv){S={v:1,t:0,me,lv,gold:{},won:0,
 cs:PROV.map(p=>({o:p.o,m:Math.round(p.k*(p.o==='国人'?95:115)),k:p.k,l:p.l})),
 gs:GEN.map(g=>({c:g.c,at:g.at,a:0,r:g.y?1:0})),pact:{},news:[]};
 CLANS.forEach(c=>S.gold[c]=150+PROV.filter(p=>p.o===c).length*30);
 [['武田','北条',24],['武田','今川',24],['北条','今川',24],['織田','松平',32],['朝倉','浅井',28],['毛利','三村',20]].forEach(([a,b,t])=>S.pact[pk(a,b)]=t);LOG=[]}
const pk=(a,b)=>a<b?a+'|'+b:b+'|'+a;
const pact=(a,b)=>a===b?999:Math.max(0,(S.pact[pk(a,b)]||0)-S.t);
const castles=c=>S.cs.map((x,i)=>i).filter(i=>S.cs[i].o===c);
const gensAt=i=>S.gs.map((g,j)=>j).filter(j=>S.gs[j].at===i&&S.gs[j].c===S.cs[i].o&&!S.gs[j].r);
const idle=i=>gensAt(i).filter(j=>!S.gs[j].a);
const men=c=>castles(c).reduce((s,i)=>s+S.cs[i].m,0);
const koku=c=>castles(c).reduce((s,i)=>s+S.cs[i].k,0);
const alive=()=>CLANS.filter(c=>S.cs.some(x=>x.o===c));
const power=c=>men(c)+koku(c)*60;
const cap=j=>1500+GEN[j].w*40;
const tax=c=>Math.round(koku(c)*(sea()===2?3.2:1.2)*(c===S.me?1:[.85,1,1.25][S.lv]));
const upkeep=c=>Math.round(men(c)*.0055);
const front=i=>ADJ[i].some(j=>S.cs[j].o!==S.cs[i].o);
const hostile=(i,j)=>S.cs[j].o!==S.cs[i].o&&!pact(S.cs[i].o,S.cs[j].o);
const best=(gs,k)=>gs.length?Math.max(...gs.map(j=>GEN[j][k])):40;
const relief=i=>S.cs[i].o==='国人'?0:Math.round(ADJ[i].filter(j=>S.cs[j].o===S.cs[i].o).reduce((s,j)=>s+S.cs[j].m*.15,0));
function defPow(i){const c=S.cs[i];return{d:c.m+Math.round(c.k*15),w:c.o==='国人'?55:best(gensAt(i),'w'),f:1+FORT[S.lv]*c.l,r:relief(i)}}
/* 合戦：一手ごとに互いの兵が減る。守備3割で落城、攻め手5割で退却 */
function fight(n,w,q){let A=n,D=q.d;const D0=q.d,log=[[A,D]];for(let r=0;r<9;r++){const a=A*(.55+w/100)*rnd(.75,1.25),d=(D+q.r)*(.55+q.w/100)*q.f*rnd(.75,1.25);D=Math.max(0,D-a*.17);A=Math.max(0,A-d*.13);log.push([Math.round(A),Math.round(D)]);if(D<=D0*.3)return{win:true,A:Math.round(A),D:Math.round(D),log};if(A<=n*.5)break}return{win:false,A:Math.round(A),D:Math.round(D),log}}
function odds(n,w,i){const q=defPow(i);let k=0;for(let r=0;r<240;r++)if(fight(n,w,q).win)k++;return Math.round(k/2.4)}
function attack(from,to,js,n){const c=S.cs[from].o,e=S.cs[to].o,q=defPow(to),w=best(js,'w'),lead=js.slice().sort((a,b)=>GEN[b].w-GEN[a].w)[0],r=fight(n,w,q);
 Object.assign(r,{c,e,from,to,n,lead,dl:gensAt(to).sort((a,b)=>GEN[b].w-GEN[a].w)[0],D0:q.d,rel:q.r,join:[]});
 S.cs[from].m-=n;js.forEach(j=>S.gs[j].a=1);
 if(r.win){const dg=gensAt(to);take(to,c,dg,r);S.cs[to].m=r.A+Math.round(r.D*.4);S.cs[to].l=Math.max(1,S.cs[to].l-1);S.cs[to].k=Math.round(S.cs[to].k*.96*10)/10;js.forEach(j=>S.gs[j].at=to);
  say(`${c}家の${GEN[lead].n}が${PROV[to].n}の${PROV[to].c}を攻め落とした（元は${e==='国人'?'国人衆':e+'家'}）`,c===S.me||e===S.me);r.dead=e!=='国人'&&!castles(e).length;if(r.dead)say(`${e}家、滅亡`,1)}
 else{S.cs[from].m+=r.A;S.cs[to].m=Math.max(50,Math.round(S.cs[to].m*Math.max(.35,r.D/q.d)));if(c===S.me||e===S.me)say(`${c}家の${GEN[lead].n}、${PROV[to].c}を攻めたが退いた`,1)}
 return r}
function take(i,c,dg,r){const e=S.cs[i].o;S.cs[i].o=c;const own=castles(e);const near=own.filter(j=>ADJ[i].includes(j));
 dg.forEach(j=>{if(own.length&&(near.length||HEAD[e]===j||rnd()<.6)){S.gs[j].at=(near.length?near:own)[Math.floor(rnd((near.length?near:own).length))];S.gs[j].a=1}
  else if(rnd()<.62){S.gs[j].c=c;S.gs[j].at=i;S.gs[j].a=1;r&&r.join.push(j)}else S.gs[j].r=1});
 if(!own.length)S.gs.forEach((g,j)=>{if(g.c===e&&!g.r)g.r=1})}
/* 内政・調略・外交 */
const COST={dev:25,rec:30,fort:l=>35+l*20,plot:40,ally:40};
/* 徴兵の集まりやすさ：石高40万以上は1.2倍、15万未満は0.8倍 */
const recF=i=>S.cs[i].k>=40?1.2:S.cs[i].k<15?.8:1;
const recN=j=>Math.round((300+(GEN[j].w+GEN[j].p)*6)*recF(S.gs[j].at)/10)*10;
const devN=j=>Math.round((.4+GEN[j].p/60)*10)/10;
const maxK=i=>Math.round(PROV[i].k*1.6+4),maxM=i=>Math.round(S.cs[i].k*280);
function develop(i,j){const c=S.cs[i];if(S.gold[c.o]<COST.dev||c.k>=maxK(i))return 0;S.gold[c.o]-=COST.dev;c.k=Math.min(maxK(i),Math.round((c.k+devN(j))*10)/10);S.gs[j].a=1;return devN(j)}
function recruit(i,j){const c=S.cs[i];if(S.gold[c.o]<COST.rec||c.m>=maxM(i))return 0;S.gold[c.o]-=COST.rec;const n=Math.min(recN(j),maxM(i)-c.m);c.m+=n;S.gs[j].a=1;return n}
function fort(i,j){const c=S.cs[i],k=COST.fort(c.l);if(c.l>=ML[i]||S.gold[c.o]<k)return 0;S.gold[c.o]-=k;c.l++;S.gs[j].a=1;return 1}
/* 調略：国人は味方に、他家は守兵の離反 */
function plotOdds(j,to){const e=S.cs[to].o,c=S.gs[j].c,d=gensAt(to);return e==='国人'?Math.round(Math.max(5,Math.min(70,GEN[j].p*.55+Math.min(20,men(c)/1500)-S.cs[to].k*.6))):Math.round(Math.max(5,Math.min(80,45+(GEN[j].p-best(d,'p'))*.9)))}
function plot(j,to){const c=S.gs[j].c,e=S.cs[to].o,o=plotOdds(j,to);S.gold[c]-=COST.plot;S.gs[j].a=1;if(rnd(100)>=o)return{ok:0};
 if(e==='国人'){S.cs[to].o=c;S.gs[j].at=to;say(`${PROV[to].n}の国人衆が${c}家に従った`,c===S.me);return{ok:1,t:'join'}}
 const n=Math.round(S.cs[to].m*rnd(.15,.3));S.cs[to].m-=n;let v=gensAt(to).filter(x=>x!==HEAD[e]);let w=null;if(v.length&&rnd()<.3){w=v[Math.floor(rnd(v.length))];S.gs[w].c=c;S.gs[w].at=S.gs[j].at;S.gs[w].a=1;say(`${GEN[w].n}が${e}家を離れ、${c}家に付いた`,c===S.me||e===S.me)}return{ok:1,n,w}}
function allyOdds(c,j,e){const r=power(c)/power(e);return Math.round(Math.max(5,Math.min(85,GEN[j].p*.6+(r>1?Math.min(20,(r-1)*12):-10)-(castles(c).length>24?35:0)-(c===S.me?(S.bad||0)*12:0))))}
function subOdds(c,j,e){const r=power(c)/power(e);return r<5?0:Math.round(Math.min(75,(r-3)*7*GEN[j].p/90))}
function submit(c,e){const l=castles(e);l.forEach(i=>S.cs[i].o=c);S.gs.forEach(g=>{if(g.c===e)g.c=c});S.gold[c]+=S.gold[e]||0;S.gold[e]=0;say(`${e}家が${c}家に従属した`,1)}
const neighbors=c=>[...new Set(castles(c).flatMap(i=>ADJ[i]).map(j=>S.cs[j].o))].filter(o=>o!==c&&o!=='国人');
/* 自領をたどって行ける城 */
function reach(i){const o=S.cs[i].o,seen=new Set([i]),q=[i];while(q.length)for(const j of ADJ[q.pop()])if(S.cs[j].o===o&&!seen.has(j)){seen.add(j);q.push(j)}seen.delete(i);return[...seen]}
function move(i,to,js,n){S.cs[i].m-=n;S.cs[to].m+=n;js.forEach(j=>{S.gs[j].at=to;S.gs[j].a=1})}
const threat=i=>Math.max(0,...ADJ[i].filter(j=>hostile(i,j)&&S.cs[j].o!=='国人').map(j=>S.cs[j].m));
function domestic(i,j){const c=S.cs[i],t=threat(i);if(front(i)&&c.m<t*1.1&&recruit(i,j))return'徴兵';if(front(i)&&c.l<(ML[i]>5?ML[i]:3)&&t>c.m&&fort(i,j))return'普請';if(GEN[j].p>=58&&develop(i,j))return'開墾';if(recruit(i,j))return'徴兵';if(develop(i,j))return'開墾';return''}
function ai(c,out){for(const i of castles(c)){if(S.cs[i].o!==c)continue;let gs=idle(i);if(!gs.length)continue;
  const tg=ADJ[i].filter(j=>hostile(i,j)&&!(S.cs[j].o===S.me&&S.t<[8,4,0][S.lv]));
  if(tg.length&&rnd()<[.28,.4,.55][S.lv]){const js=gs.slice().sort((a,b)=>GEN[b].w-GEN[a].w).slice(0,4),keep=Math.min(S.cs[i].m*.45,threat(i)*.35),n=Math.round(Math.min(S.cs[i].m-keep,js.reduce((s,j)=>s+cap(j),0)));
   if(n>600){const w=best(js,'w');let b=null;for(const t of tg){const q=defPow(t),x=n*(.55+w/100)*1.3/((q.d+q.r)*(.55+q.w/100)*q.f);if(x>1.12){const v=x*Math.sqrt(S.cs[t].k)*(S.cs[t].o===S.me?1.05:1)*(t===KYO?1.3:1);if(!b||v>b.v)b={t,v}}}
    if(b){out.push(attack(i,b.t,js,n));continue}}}
  const nk=ADJ[i].filter(j=>S.cs[j].o==='国人');if(nk.length&&S.gold[c]>COST.plot+30&&rnd()<.25){const j=gs.slice().sort((a,b)=>GEN[b].p-GEN[a].p)[0];if(GEN[j].p>65){plot(j,nk[0]);continue}}
  if(!tg.length){const r=reach(i).filter(j=>ADJ[j].some(k=>hostile(j,k)));if(r.length&&S.cs[i].m>1200){const to=r.sort((a,b)=>threat(b)-S.cs[b].m-threat(a)+S.cs[a].m)[0];const js=gs.sort((a,b)=>GEN[b].w-GEN[a].w).slice(0,Math.max(1,gs.length-1));move(i,to,js,Math.min(S.cs[i].m-500,js.length*5000));continue}}
  gs.forEach(j=>domestic(i,j))}}
/* 季節を進める。自家への攻撃は out に残る */
function endSeason(){LOG=[];const out=[];const ord=alive().filter(c=>c!==S.me).sort(()=>rnd()-.5);
 for(const c of ord)if(castles(c).length)ai(c,out);
 S.t++;S.gs.forEach(g=>g.a=0);
 // 大名家どうしの盟約
 if(rnd()<.35){const a=ord[Math.floor(rnd(ord.length))];if(a&&castles(a).length){const n=neighbors(a).filter(b=>b!==S.me&&!pact(a,b));if(n.length){const b=n[Math.floor(rnd(n.length))];S.pact[pk(a,b)]=S.t+12;say(`${a}家と${b}家が盟約を結んだ（3年）`)}}}
 for(const c of alive()){if(c===S.me)S.inc=[tax(c),upkeep(c)];S.gold[c]=Math.round(S.gold[c]+tax(c)-upkeep(c));if(S.gold[c]<0){castles(c).forEach(i=>S.cs[i].m=Math.round(S.cs[i].m*.9));if(c===S.me)say('兵糧が足りず、各城の兵が1割逃げた',1);S.gold[c]=0}}
 S.cs.forEach((c,i)=>{if(c.o==='国人'){c.m=Math.min(Math.round(c.k*140),c.m+40)}else if(c.m<c.k*60)c.m+=Math.round(c.k*3)});
 if(sea()===2){const r=rnd();if(r<.16){alive().forEach(c=>S.gold[c]+=Math.round(koku(c)*.8));say('諸国豊作。どの家も蔵が潤った',1)}else if(r<.28){alive().forEach(c=>S.gold[c]=Math.max(0,S.gold[c]-Math.round(koku(c)*.9)));say('干ばつで凶作。年貢が大きく減った',1)}}
 if(rnd()<.07){const west=castles(S.me).filter(i=>['薩摩','豊後','島原','筑前','土佐','石山','紀伊','伊勢'].includes(PROV[i].n));if(west.length){const i=west[0];S.gold[S.me]+=60;S.cs[i].l=Math.min(ML[i],S.cs[i].l+1);say(`${PROV[i].n}に南蛮船が来航。交易で金60を得て、城の守りも増した`,1)}}
 if(rnd()<.05){const l=castles(S.me).filter(i=>S.cs[i].m<S.cs[i].k*50);if(l.length){const i=l[Math.floor(rnd(l.length))];S.cs[i].k=Math.round(S.cs[i].k*9)/10;say(`兵の薄い${PROV[i].n}で一揆が起き、石高が1割減った`,1)}}
 if(sea()===0)GEN.forEach((g,j)=>{if(g.y===year()&&S.gs[j].r&&!S.gs[j].c){const o=S.cs[g.at].o;if(o!=='国人'){S.gs[j].r=0;S.gs[j].c=o;say(`${PROV[g.at].n}の${g.n}が${o}家に仕えた`,o===S.me)}}});
 // 主を失った家臣の仕官
 S.gs.forEach((g,j)=>{if(g.r&&g.c&&rnd()<.06){const al=alive(),o=rnd()<.25&&castles(S.me).length?S.me:al[Math.floor(rnd(al.length))];const l=castles(o);g.r=0;g.c=o;g.at=l[Math.floor(rnd(l.length))];if(o===S.me)say(`浪人していた${GEN[j].n}が仕官し、${PROV[g.at].n}に入った`,1)}});
 S.news=LOG.slice();return out.filter(r=>r.e===S.me)}
const won=()=>castles(S.me).length>=WIN&&S.cs[KYO].o===S.me;
