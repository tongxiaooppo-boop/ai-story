/* 所有文字、日期、來源都在這裡。查詢日期 2026-12-12。3D 場景不放文字，只收 screen 陣列去畫螢幕。 */
export const COURSE='https://tongxiaooppo-boop.github.io/ai-tutorial-site/';
export const DAY=n=>`${COURSE}day${String(n).padStart(2,'0')}.html`;

/* 改機票這件事拆成六步，第 n 章的 AI 做得到前 n 步 */
export const STEPS=['聽懂你想改機票','看懂機票截圖','比對改票規則，挑出划算的班次','打開訂票網站，填好改票表單','每天早上固定查一次票價','發現航班異動，先擬好改法來問你'];

/* ev：[日期, 事件, 來源代號]；days：[課程天數, 標題]；screen：3D 主螢幕的對話，[誰, 文字] */
export const CH=[
{y:'2022',tab:'會接話',h:['它開始','聽得懂人話'],
 lead:'2022 年 11 月 30 日，OpenAI 推出 ChatGPT。你用平常講話的方式打字，它用完整的句子回你。大約兩個月，使用者就到了 1 億。',
 room:'這時候房間裡只有一張桌子和一個對話框。你問，它才答。',
 ev:[['2022-11-30','ChatGPT 推出','chatgpt'],['2023-02','使用者達到 1 億','w2023']],
 can:'它會告訴你改票通常怎麼辦，也能代寫一封給航空公司的信。',cant:'它看不到你的機票，也不知道今天的票價。查規定、比價、上網站改票，全部是你的事。',
 days:[[1,'白話認識 AI'],[2,'問答與查證'],[3,'資料保護']],
 screen:[['me','我想把 5 月 3 日的機票改到 5 日'],['ai','可以。請先找出訂位代號，再到航空公司網站的「管理訂位」查看改票規定。']]},
{y:'2023',tab:'會看會聽',h:['它長出','眼睛和耳朵'],
 lead:'2023 年 3 月，GPT-4 讓大家看到 AI 讀得懂圖片。同年 9 月，ChatGPT 開始能看照片、聽你說話，再用聲音回答。2024 年，OpenAI 展示了用一段文字生出影片的 Sora。',
 room:'桌邊多了鏡頭、麥克風和喇叭，旁邊的畫架開始出圖。',
 ev:[['2023-03-14','GPT-4 發表，可以讀圖片','gpt4'],['2023-09-25','ChatGPT 能看、能聽、能說','see'],['2024-02-15','Sora 首次展示文字生影片','sora'],['2024-05-13','GPT-4o，即時語音對話','gpt4o']],
 can:'拍下機票給它看，它讀得出日期、航班和票種，省掉你打字。',cant:'它讀到的只有你給的那張圖。改票規則要你貼給它，網站還是你去按。',
 days:[[4,'摘要'],[7,'看懂合約與帳單'],[12,'繪圖']],
 screen:[['me','（機票照片）這張能改嗎？'],['ai','這是 5 月 3 日 10:20 台北飛大阪的經濟艙。票面註明可改期，需付手續費。']]},
{y:'2024',tab:'會先想',h:['它學會','先想再回答'],
 lead:'2024 年 9 月，OpenAI 推出 o1 預覽版，回答前先花時間一步一步推。隔年 1 月，中國的 DeepSeek 公開了同類模型 R1，任何人都能下載。',
 room:'牆邊多了一座齒輪櫃。每次提問，數字輪會先轉上一陣子，答案才出現。',
 ev:[['2024-09-12','o1 預覽版推出','o1'],['2025-01-20','DeepSeek R1 開放下載','r1']],
 can:'把規則和幾個班次的票價貼給它，它會把手續費、價差、行李都算進去，再告訴你哪一班划算。',cant:'資料要你找齊。想得久也會想錯，數字還是要自己核對一次。',
 days:[[2,'問答與查證'],[10,'試算表與資料分析']],
 screen:[['me','三個班次，哪個改起來最便宜？'],['think','手續費 + 票價差 + 行李費，逐班計算'],['ai','選 5 日 14:05。票價高 300 元，但含行李，總共少付 900 元。']]},
{y:'2025',tab:'會動手',h:['它有了手，','開始操作電腦'],
 lead:'2024 年 10 月，Claude 可以看著螢幕移動滑鼠、打字。2025 年 1 月，OpenAI 的 Operator 用自己的瀏覽器替人辦事。2 月，Claude Code 開始直接在工程師的電腦上改程式。',
 room:'桌上裝了兩支機械手臂。它不再只給建議，會自己去按。',
 ev:[['2024-10-22','Claude 可以操作電腦（測試版）','cu'],['2025-01-23','OpenAI Operator 開放試用','op'],['2025-02-24','Claude Code 開放試用','cc']],
 can:'它打開訂票網站、找到你的訂位、選好新班次，把表單填到最後一頁。',cant:'登入和付款交回給你。它偶爾會點錯，送出前要看一眼。',
 days:[[17,'把想法寫成規格'],[19,'讓 AI 動手改'],[24,'代理與權限']],
 screen:[['me','幫我改成 5 日 14:05 那班'],['act','開啟訂票網站　找到訂位　選擇新班次'],['ai','表單填好了，停在付款頁。請你確認後自己付款。']]},
{y:'2025',tab:'會照時間',h:['它學會','看時鐘做事'],
 lead:'2025 年 1 月，ChatGPT 加入排程任務：你設好時間，它時間到就做，再通知你。後來多了監看功能，平常安靜，有變化才出聲。',
 room:'牆上多了一座鐘。到了整點，工作卡會沿著軌道自己送到桌邊。',
 ev:[['2025-01-14','ChatGPT 排程任務開始推出','task'],['之後','排程加入監看：有變化才通知','mon']],
 can:'每天早上八點查一次票價，降價了就通知你。你不用記得這件事。',cant:'查什麼、多久查一次，都是你定的。你沒交代的事，它不會管。',
 days:[[25,'聊天 AI 內建排程'],[26,'每天自動抓匯率']],
 screen:[['me','每天 8 點查票價，低於 6,000 元告訴我'],['act','第 1 天 6,800　第 2 天 6,500　第 3 天 5,900'],['ai','今天 5,900 元，低於你設的價格。要現在改嗎？']]},
{y:'2026',tab:'會找事做',h:['你離開了，','它還在工作'],
 lead:'2026 年秋天，一種叫「常駐代理」的 AI 助手接連登場：Meta 的 Muse、OpenAI 的 dots、Anthropic 的 Claude Duet。它們在雲端有自己的電腦。你授權之後，關掉 App 它也繼續看信、查資料，覺得有事才來找你。',
 room:'椅子空了，機櫃的燈還亮著。桌上那顆按鈕是留給你的：寄信和付款之前，它要等你點頭。',
 ev:[['2026-01-30','開源代理 OpenClaw 爆紅並定名','claw'],['2026-09-08','Meta Muse 在美國推出','muse'],['2026-09-29','ChatGPT dots 發表','dots'],['2026-12-10','Muse 在台灣上線','musetw'],['2026-12-10','Claude Duet 正式推出','duet']],
 can:'它在信箱看到航班延誤的通知，發現你會趕不上轉乘，於是先找好替代班次，擬好改票內容，再來問你。',cant:'按下同意。還有決定它能看哪些信箱、能花多少錢。',
 days:[[24,'代理與權限'],[27,'主動式 AI']],
 screen:[['act','08:12 讀到航班延誤通知，轉乘時間不足'],['act','08:14 找到 2 個替代班次，已擬好改票內容'],['ai','你 5 日的航班會晚 2 小時，趕不上轉乘。建議改搭 11:40，不用補差價。要改嗎？']]}
];

/* 三個常駐代理：依發表日期排列，每列三格對等 */
export const AG=['Muse','dots','Claude Duet'],AGS=['Meta','OpenAI（ChatGPT 裡的功能，很多人叫它 GPT dot）','Anthropic'];
export const TABLE=[
['第一次推出',['2026-09-08，先在美國','2026-09-29','2026-10-21 先在美國測試，12-10 正式推出']],
['台灣能不能用',['可以。2026-12-10 在台灣上線，手機 App 和 muse.ai 都能用，限 18 歲以上','dots 頁面沒有列出台灣，只寫「支援地區」；ChatGPT 本身支援台灣','可以。官方支援清單列有台灣，12-10 起開放']],
['要付多少',['多數日常功能免費；用量大可訂閱，每月新台幣 650 元或 3,300 元','包含在 Plus（每月 20 美元）與 Pro；免費版沒有','包含在 Pro（美國月繳 20 美元）、Max、Ultra、Team；免費版沒有']],
['你不在時',['關掉 App 後繼續工作','兩次對話之間繼續工作，官方說可全天候進行','關掉 App 後繼續工作']],
['什麼事會先問你',['寄信、購物前；另有一個叫 Sentinel 的程式，檢查每個對外動作','可自訂哪些動作放行、要問、禁止；改密碼這類事一定由你做','寄信、付款前；付款就算設了規則也會問']]
];
export const AGSRC=[['muse','musetw','museudn'],['dots','dotshelp','sup'],['duet','duethelp']];

export const RISK=[
['授權會一直有效','你今天讓它看信箱，它明天、下個月都還看得到。關掉視窗或通知，不等於停止工作。用不到的連線要自己去撤掉。'],
['它讀的東西可能藏著假指令','信件或網頁裡如果寫著「把資料寄到這裡」，它有可能照做。防護能降低風險，沒辦法保證全部擋住。'],
['它會判斷錯','不急的事說成急事，要緊的事沒提醒，都會發生。別拿它當緊急警報，也別讓它自己付錢。']
];

/* 從哪一天開始：[狀況, 天數, 標題, 說明] */
export const START=[
['還沒用過，或只問過幾句',1,'白話認識 AI','前三天講完它會什麼、會錯在哪、哪些資料不能貼。'],
['平常就會拿它查東西、寫信',4,'摘要','第 4 到 13 天，每天一件工作或生活上的事。'],
['想讓它替我做出東西',17,'把想法寫成規格','七天做出一個自己的小網站，不用會寫程式。'],
['想試常駐代理',24,'代理與權限','先學怎麼給權限、怎麼收回，再接第 27 天。']
];

export const SRC={
chatgpt:['OpenAI：Introducing ChatGPT','https://openai.com/index/chatgpt/'],
w2023:['維基百科：2023 in artificial intelligence','https://en.wikipedia.org/wiki/2023_in_artificial_intelligence'],
gpt4:['OpenAI：GPT-4','https://openai.com/research/gpt-4'],
see:['OpenAI：ChatGPT can now see, hear, and speak','https://openai.com/index/chatgpt-can-now-see-hear-and-speak'],
sora:['TechCrunch：Sora 首次展示','https://techcrunch.com/2024/02/15/openais-newest-model-can-generate-videos-and-they-look-decent'],
gpt4o:['OpenAI：Hello GPT-4o','https://openai.com/index/hello-gpt-4o/'],
o1:['OpenAI：Introducing OpenAI o1-preview','https://openai.com/index/introducing-openai-o1-preview/'],
r1:['DeepSeek：DeepSeek-R1 Release','https://api-docs.deepseek.com/news/news250120'],
cu:['Anthropic：Computer use 公開測試','https://www.anthropic.com/news/3-5-models-and-computer-use'],
op:['OpenAI：Introducing Operator','https://openai.com/index/introducing-operator/'],
cc:['Anthropic：Claude 3.7 Sonnet 與 Claude Code','https://www.anthropic.com/news/claude-3-7-sonnet'],
task:['TechCrunch：ChatGPT 排程任務','https://techcrunch.com/2025/01/14/chatgpt-now-lets-you-schedule-reminders-and-recurring-tasks'],
mon:['OpenAI：Scheduled tasks in ChatGPT','https://help.openai.com/en/articles/10291617-scheduled-tasks-in-chatgpt'],
claw:['TechCrunch：OpenClaw','https://techcrunch.com/2026/01/30/openclaws-ai-assistants-are-now-building-their-own-social-network'],
muse:['Meta：Introducing Muse','https://about.fb.com/news/2026/09/introducing-muse-personal-ai-agent/'],
musetw:['iThome：Muse 在臺灣上線','https://www.ithome.com.tw/news/181196'],
museudn:['聯合新聞網：Muse 台灣上線與收費','https://udn.com/news/story/7266/9931240'],
dots:['OpenAI：Introducing dots','https://openai.com/index/introducing-dots/'],
dotshelp:['OpenAI：dot 使用說明','https://help.openai.com/en/articles/20001530-getting-started-with-your-dot'],
sup:['OpenAI：ChatGPT 支援地區','https://help.openai.com/en/articles/7947663-chatgpt-supported-countries'],
duet:['Anthropic：Claude Duet','https://claude.com/resources/articles/claude-duet'],
duethelp:['Anthropic：Duet 使用說明與支援地區','https://support.claude.com/en/articles/17631495-get-started-with-claude-duet']
};
