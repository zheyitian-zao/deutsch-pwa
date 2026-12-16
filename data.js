/**
 * 词库数据 —— 直接在这里增删单词即可，无需改动其他文件。
 *
 * 每个单词对象的字段说明：
 *   id      唯一标识（同一分类内不重复即可）
 *   word    德语单词 / 短语
 *   ipa     德语音标
 *   meaning 中文释义（背诵页显示）
 *   accept  自测时可接受的中文答案数组（可写近义词）
 *   tip     答错或点击提示时显示的记忆小提示
 *
 * 新增分类：在 WORD_BANK 里加一个 key，例如 travel: { name: '旅行用语', words: [...] }
 * 新增单词：往对应分类的 words 数组里加一个对象即可。
 */

const WORD_BANK = {
  basic: {
    name: '基础词汇',
    icon: '📚',
    words: [
      { id: 'b01', word: 'der Hund', ipa: '/hʊnt/', meaning: '狗', accept: ['狗', '小狗'], tip: 'der 表示阳性；u 是短音，读起来像“洪特”。' },
      { id: 'b02', word: 'die Katze', ipa: '/ˈkat͡sə/', meaning: '猫', accept: ['猫', '猫咪'], tip: 'die 为阴性；tz 发“茨”的音。' },
      { id: 'b03', word: 'das Buch', ipa: '/buːx/', meaning: '书', accept: ['书', '书本'], tip: 'das 中性；ch 在这里是喉音，像轻轻哈气。' },
      { id: 'b04', word: 'der Apfel', ipa: '/ˈapfl̩/', meaning: '苹果', accept: ['苹果'], tip: '重音在首音节；词尾的 l 自成音节，像“阿普-弗尔”。' },
      { id: 'b05', word: 'das Haus', ipa: '/haʊ̯s/', meaning: '房子', accept: ['房子', '房屋', '家'], tip: 'au 双元音读“奥”；das 中性。' },
      { id: 'b06', word: 'der Mann', ipa: '/man/', meaning: '男人', accept: ['男人', '男子'], tip: '复数是 Männer，注意元音变音。' },
      { id: 'b07', word: 'die Frau', ipa: '/fʁaʊ̯/', meaning: '女人', accept: ['女人', '妻子', '女士'], tip: 'au 读“奥”；r 用小舌颤音会更地道。' },
      { id: 'b08', word: 'das Kind', ipa: '/kɪnt/', meaning: '孩子', accept: ['孩子', '小孩'], tip: '复数是 Kinder；i 是短音。' },
      { id: 'b09', word: 'das Wasser', ipa: '/ˈvasɐ/', meaning: '水', accept: ['水'], tip: 'ss 读清音 s；词尾 er 轻读。' },
      { id: 'b10', word: 'das Brot', ipa: '/bʁoːt/', meaning: '面包', accept: ['面包'], tip: 'o 是长音；Brot 和英文 bread 同源。' },
      { id: 'b11', word: 'die Milch', ipa: '/mɪlç/', meaning: '牛奶', accept: ['牛奶'], tip: 'ch 跟在 i 后读软音，像很轻的“希”。' },
      { id: 'b12', word: 'der Kaffee', ipa: '/ˈkafeː/', meaning: '咖啡', accept: ['咖啡'], tip: '重音在前面；ee 是长音。' },
      { id: 'b13', word: 'die Schule', ipa: '/ˈʃuːlə/', meaning: '学校', accept: ['学校'], tip: 'sch 读“施”；u 是长音。' },
      { id: 'b14', word: 'der Lehrer', ipa: '/ˈleːɐ̯ɐ/', meaning: '老师', accept: ['老师', '教师'], tip: '阴性形式是 Lehrerin。' },
      { id: 'b15', word: 'die Arbeit', ipa: '/ˈaʁbaɪ̯t/', meaning: '工作', accept: ['工作', '劳动'], tip: 'ai 读“艾”；Arbeit 既可指工作也可指劳动。' },
      { id: 'b16', word: 'die Zeit', ipa: '/t͡saɪ̯t/', meaning: '时间', accept: ['时间', '时光'], tip: 'z 读“茨”；ei 读“艾”。' }
    ]
  },
  daily: {
    name: '日常用语',
    icon: '💬',
    words: [
      { id: 'd01', word: 'Guten Morgen', ipa: '/ˈɡuːtn̩ ˈmɔʁɡn̩/', meaning: '早上好', accept: ['早上好', '早安'], tip: '一般用于清晨到上午 10 点左右。' },
      { id: 'd02', word: 'Guten Tag', ipa: '/ˈɡuːtn̩ taːk/', meaning: '你好', accept: ['你好', '您好', '日安'], tip: '白天通用问候，比 Hallo 稍微正式一点。' },
      { id: 'd03', word: 'Gute Nacht', ipa: '/ˈɡuːtə naxt/', meaning: '晚安', accept: ['晚安'], tip: 'Nacht 里的 ch 是喉音，不要读成“克”。' },
      { id: 'd04', word: 'Auf Wiedersehen', ipa: '/aʊf ˈviːɐ̯zeːən/', meaning: '再见', accept: ['再见', '再会'], tip: '字面是“直到再次相见”，比较正式。' },
      { id: 'd05', word: 'Bis bald', ipa: '/bɪs balt/', meaning: '回头见', accept: ['回头见', '待会儿见', '一会儿见'], tip: '朋友之间常用，轻松又简短。' },
      { id: 'd06', word: 'Danke', ipa: '/ˈdaŋkə/', meaning: '谢谢', accept: ['谢谢', '感谢'], tip: '想更郑重可以说 Danke schön。' },
      { id: 'd07', word: 'Bitte', ipa: '/ˈbɪtə/', meaning: '请', accept: ['请', '不客气', '请吧'], tip: '既是“请”，也是回应谢谢的“不客气”。' },
      { id: 'd08', word: 'Entschuldigung', ipa: '/ɛntˈʃʊldɪɡʊŋ/', meaning: '对不起', accept: ['对不起', '抱歉', '打扰一下'], tip: '道歉或打扰别人时都可以使用。' },
      { id: 'd09', word: "Wie geht's?", ipa: '/viː ɡeːts/', meaning: '你好吗？', accept: ['你好吗', '你好吗？', '你怎么样', '最近怎么样'], tip: '是 Wie geht es dir? 的口语缩略形式。' },
      { id: 'd10', word: "Mir geht's gut.", ipa: '/miːɐ̯ ɡeːts ɡuːt/', meaning: '我很好。', accept: ['我很好', '我挺好的', '很好'], tip: '回答 Wie geht’s? 的常用句。' },
      { id: 'd11', word: 'Ich heiße ...', ipa: '/ɪç ˈhaɪ̯sə/', meaning: '我叫……', accept: ['我叫', '我的名字是', '我是'], tip: 'ß 读清音 s；ei 读“艾”。' },
      { id: 'd12', word: 'Wie heißt du?', ipa: '/viː haɪ̯st duː/', meaning: '你叫什么名字？', accept: ['你叫什么名字', '你叫什么', '叫什么名字'], tip: 'du 是熟人之间用的“你”。' },
      { id: 'd13', word: 'Ja', ipa: '/jaː/', meaning: '是的', accept: ['是', '是的', '对', '嗯'], tip: '口语里连说 Jaja 表示“好好好”。' },
      { id: 'd14', word: 'Nein', ipa: '/naɪ̯n/', meaning: '不', accept: ['不', '不是', '没有'], tip: 'ei 读“艾”，注意和数字九 neun 区分。' },
      { id: 'd15', word: 'Ich verstehe nicht.', ipa: '/ɪç fɛɐ̯ˈʃteːə nɪçt/', meaning: '我不明白。', accept: ['我不明白', '我听不懂', '不懂'], tip: '听不懂时非常实用；nicht 放在句末。' },
      { id: 'd16', word: 'Können Sie das wiederholen?', ipa: '/ˈkœnən ziː das ˌviːɐ̯ˈhoːlən/', meaning: '您能再说一遍吗？', accept: ['您能再说一遍吗', '能重复一下吗', '请再说一遍'], tip: 'Sie 是尊称；wiederholen 的重音在第二音节。' }
    ]
  }
};

const CATEGORY_ORDER = ['basic', 'daily'];

if (typeof window !== 'undefined') {
  window.WORD_BANK = WORD_BANK;
  window.CATEGORY_ORDER = CATEGORY_ORDER;
}
