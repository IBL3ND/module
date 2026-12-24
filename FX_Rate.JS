/** 汇率看板
 * 模块设置可选国家地区货币（全世界 166 种，填货币代码逗号分隔，如 USD,EUR,GBP）
 * 基准货币默认 CNY，金额默认 100（显示 100 外币 = 多少基准货币）
*/

const NAMES = {
  USD: "美元", EUR: "欧元", GBP: "英镑", AUD: "澳大利亚元", CAD: "加拿大元",
  CHF: "瑞士法郎", AED: "阿联酋迪拉姆", MYR: "马来西亚林吉特", CNY: "人民币",
  HKD: "港币", JPY: "日元", KRW: "韩元", THB: "泰铢", SGD: "新加坡元",
  NZD: "新西兰元", TWD: "新台币", MOP: "澳门元", PHP: "菲律宾比索",
  IDR: "印度尼西亚卢比", VND: "越南盾", INR: "印度卢比", RUB: "俄罗斯卢布",
  TRY: "土耳其里拉", BRL: "巴西雷亚尔", MXN: "墨西哥比索", ZAR: "南非兰特",
  PLN: "波兰兹罗提", SEK: "瑞典克朗", NOK: "挪威克朗", DKK: "丹麦克朗",
  CZK: "捷克克朗", HUF: "匈牙利福林", ILS: "以色列谢克尔", SAR: "沙特里亚尔",
  QAR: "卡塔尔里亚尔", KWD: "科威特第纳尔", BHD: "巴林第纳尔", OMR: "阿曼里亚尔",
  EGP: "埃及镑", NGN: "尼日利亚奈拉", KES: "肯尼亚先令", MAD: "摩洛哥迪拉姆",
  ARS: "阿根廷比索", CLP: "智利比索", COP: "哥伦比亚比索", PEN: "秘鲁索尔",
  UAH: "乌克兰格里夫纳", RON: "罗马尼亚列伊", BGN: "保加利亚列弗", HRK: "克罗地亚库纳",
  ISK: "冰岛克朗", PKR: "巴基斯坦卢比", BDT: "孟加拉塔卡", LKR: "斯里兰卡卢比",
  NPR: "尼泊尔卢比", MMK: "缅甸缅元", KHR: "柬埔寨瑞尔", LAK: "老挝基普",
  BND: "文莱元", FJD: "斐济元", PGK: "巴布亚新几内亚基那", UYU: "乌拉圭比索",
  PYG: "巴拉圭瓜拉尼", BOB: "玻利维亚诺", GTQ: "危地马拉格查尔", DOP: "多米尼加比索",
  JMD: "牙买加元", TTD: "特立尼达和多巴哥元", BBD: "巴巴多斯元", BSD: "巴哈马元",
  XAF: "中非法郎", XOF: "西非法郎", XPF: "太平洋法郎", XCD: "东加勒比元",
  GHS: "加纳塞地", ZMW: "赞比亚克瓦查", UGX: "乌干达先令", TZS: "坦桑尼亚先令",
  AOA: "安哥拉宽扎", MZN: "莫桑比克梅蒂卡尔", ETB: "埃塞俄比亚比尔", DZD: "阿尔及利亚第纳尔",
  TND: "突尼斯第纳尔", LYD: "利比亚第纳尔", IQD: "伊拉克第纳尔", IRR: "伊朗里亚尔",
  JOD: "约旦第纳尔", LBP: "黎巴嫩镑", SYP: "叙利亚镑", YER: "也门里亚尔",
  AFN: "阿富汗尼", KZT: "哈萨克斯坦坚戈", UZS: "乌兹别克斯坦索姆", AZN: "阿塞拜疆马纳特",
  GEL: "格鲁吉亚拉里", AMD: "亚美尼亚德拉姆", BYN: "白俄罗斯卢布", MDL: "摩尔多瓦列伊",
  RSD: "塞尔维亚第纳尔", MKD: "北马其顿第纳尔", ALL: "阿尔巴尼亚列克", BAM: "波黑可兑换马克",
  MNT: "蒙古图格里克", BTN: "不丹努扎姆", MVR: "马尔代夫拉菲亚", SCR: "塞舌尔卢比",
  MUR: "毛里求斯卢比", BWP: "博茨瓦纳普拉", NAD: "纳米比亚元", SZL: "斯威士兰里兰吉尼",
  LSL: "莱索托洛蒂", MWK: "马拉维克瓦查", RWF: "卢旺达法郎", BIF: "布隆迪法郎",
  DJF: "吉布提法郎", ERN: "厄立特里亚纳克法", SOS: "索马里先令", SDG: "苏丹镑",
  SSP: "南苏丹镑", CDF: "刚果法郎", GMD: "冈比亚达拉西", GNF: "几内亚法郎",
  LRD: "利比里亚元", SLL: "塞拉利昂利昂", MRU: "毛里塔尼亚乌吉亚", CVE: "佛得角埃斯库多",
  STN: "圣多美多布拉", KMF: "科摩罗法郎", MGA: "马达加斯加阿里亚里", TOP: "汤加潘加",
  WST: "萨摩亚塔拉", VUV: "瓦努阿图瓦图", SBD: "所罗门群岛元", SRD: "苏里南元",
  GYD: "圭亚那元", BZD: "伯利兹元", HNL: "洪都拉斯伦皮拉", NIO: "尼加拉瓜科多巴",
  CRC: "哥斯达黎加科朗", PAB: "巴拿马巴波亚", CUP: "古巴比索", HTG: "海地古德",
  AWG: "阿鲁巴弗罗林", ANG: "荷属安的列斯盾", FKP: "福克兰群岛镑", GIP: "直布罗陀镑",
  SHP: "圣赫勒拿镑", KGS: "吉尔吉斯斯坦索姆", TJS: "塔吉克斯坦索莫尼", TMT: "土库曼斯坦马纳特",
  KPW: "朝鲜元", GGP: "根西镑", IMP: "马恩岛镑", JEP: "泽西镑",
};

const FLAG_FILES = { USD: "United_States", EUR: "European_Union", GBP: "United_Kingdom", AUD: "Australia", CAD: "Canada", CHF: "Switzerland", AED: "United_Arab_Emirates", MYR: "Malasya", CNY: "China", HKD: "Hong_Kong", JPY: "Japan", KRW: "South_Korea", THB: "Thailand", SGD: "Singapore", NZD: "New_Zealand", TWD: "Taiwan", MOP: "Macao", PHP: "Philippines", IDR: "Indonesia", VND: "Vietnam", INR: "India", RUB: "Russia", TRY: "Turkey", BRL: "Brazil", MXN: "Mexico", ZAR: "South_Africa", PLN: "Republic_Of_Poland", SEK: "Sweden", NOK: "Norway", DKK: "Denmark", CZK: "Czech_Republic", HUF: "Hungary", ILS: "Israel", SAR: "Saudi_Arabia", QAR: "Qatar", KWD: "Kuwait", BHD: "Bahrain", OMR: "Oman", EGP: "Egypt", NGN: "Nigeria", KES: "Kenya", MAD: "Morocco", ARS: "Argentina", CLP: "Chile", COP: "Colombia", PEN: "Peru", UAH: "Ukraine", RON: "Romania", BGN: "Bulgaria", ISK: "Iceland", PKR: "Pakistan", BDT: "Bangladesh", LKR: "Sri_Lanka", NPR: "Nepal", MMK: "Myanmar", KHR: "Cambodia", LAK: "Laos", BND: "Brunei", FJD: "Fiji", PGK: "Papua_New_Guinea", UYU: "Uruguay", PYG: "Paraguay", BOB: "Bolivia", GTQ: "Guatemala", DOP: "Dominican_Republic", JMD: "Jamaica", TTD: "Trinidad_And_Tobago", BSD: "Bahamas", GHS: "Ghana", ZMW: "Zambia", UGX: "Uganda", TZS: "Tanzania", AOA: "Angola", MZN: "Mozambique", ETB: "Ethiopia", DZD: "Algeria", TND: "Tunisia", LYD: "Libya", IQD: "Iraq", IRR: "Iran", JOD: "Jordan", LBP: "Lebanon", SYP: "Syria", YER: "Yemen", AFN: "Afghanistan", KZT: "Kazakhstan", UZS: "Uzbekistn", AZN: "Azerbaijan", GEL: "Georgia", AMD: "Armenia", BYN: "Belarus", MDL: "Moldova", RSD: "Serbia", MKD: "Republic_Of_Macedonia", ALL: "Albania", BAM: "Bosnia_And_Herzegovina", MNT: "Mongolia", BTN: "Bhutan", MVR: "Maldives", SCR: "Seychelles", MUR: "Mauritius", BWP: "Botswana", NAD: "Namibia", SZL: "Swaziland", MWK: "Malawi", RWF: "Rwanda", BIF: "Burundi", DJF: "Djibouti", SOS: "Somalia", SDG: "Sudan", SSP: "South_Sudan", CDF: "Democratic_Republic_Of_Congo", GMD: "Gambia", GNF: "Guinea", LRD: "Liberia", CVE: "Cape_Verde", KMF: "Comoros", MGA: "Madagascar", TOP: "Tonga", WST: "Samoa", VUV: "Vanuatu", SBD: "Solomon_Islands", SRD: "Suriname", GYD: "Guyana", BZD: "Belize", HNL: "Honduras", NIO: "Nicaragua", CRC: "Costa_Rica", PAB: "Panama", CUP: "Cuba", HTG: "Haiti", AWG: "Aruba", FKP: "Falkland_Islands", GIP: "Gibraltar", KGS: "Kyrgyzstan", TJS: "Tajikistan", TMT: "Turkmenistan", KPW: "North_Korea", IMP: "Isle_Of_Man", JEP: "Jersey" };
const FLAG_PACK = "https://raw.githubusercontent.com/IBL3ND/module/refs/heads/main/FX_Flags.json";

const FLAG_SPECIAL = { EUR: "🇪🇺", XAF: "🌍", XOF: "🌍", XPF: "🌏", XCD: "🌎", GGP: "🇬🇬", IMP: "🇮🇲", JEP: "🇯🇪" };

function flagOf(code) {
  if (FLAG_SPECIAL[code]) return FLAG_SPECIAL[code];
  const cc = code.slice(0, 2);
  if (!/^[A-Z]{2}$/.test(cc)) return "💱";
  return String.fromCodePoint(0x1F1E6 + cc.charCodeAt(0) - 65, 0x1F1E6 + cc.charCodeAt(1) - 65);
}

export default async function (ctx) {
  const safeCtx = ctx || {};
  const env = safeCtx.env || {};
  const base = String(env.BASE || "CNY").trim().toUpperCase() || "CNY";
  const amount = parseFloat(env.AMOUNT) > 0 ? parseFloat(env.AMOUNT) : 100;
  const codes = String(env.CURRENCIES || "USD,EUR,GBP,AUD,CAD,CHF,AED,MYR")
    .toUpperCase().split(/[\s,，、;；]+/).filter(Boolean);
  const family = safeCtx.widgetFamily || "systemMedium";
  const isSmall = family === "systemSmall";
  const isLarge = family === "systemLarge" || family === "systemExtraLarge";
  const maxCount = isSmall ? 4 : isLarge ? 12 : 8;
  const list = codes.slice(0, maxCount);

  const COLORS = {
    bg: { light: "#FFFFFF", dark: "#1C1C1E" },
    title: { light: "#1A1A1A", dark: "#FFFFFF" },
    secondary: { light: "#8E8E93", dark: "#98989F" },
    pillBg: { light: "#34C75926", dark: "#30D15833" },
    pillText: { light: "#34A853", dark: "#7FCB9B" },
    error: { light: "#FF3B30", dark: "#FF453A" },
  };

  const bgGradient = {
    type: "linear",
    colors: [
      { light: "#FFFFFF00", dark: "#2C2C2E00" },
      { light: "#FFFFFF00", dark: "#2C2C2E00" },
    ],
    stops: [0, 1],
    startPoint: { x: 0, y: 0 },
    endPoint: { x: 0, y: 1 },
  };

  function widgetWithBg(extra) {
    return Object.assign({ type: "widget", backgroundGradient: bgGradient }, extra);
  }

  let rates = null;
  let updateText = "";
  let dateText = "";
  let dataDate = null;
  try {
    try {
      const resp = await safeCtx.http.get("https://api.coinbase.com/v2/exchange-rates?currency=" + base, { timeout: 8000 });
      const data = await resp.json();
      const r = data && data.data && data.data.rates;
      if (!r || !list.some((c) => c === base || r[c])) throw new Error("Coinbase 异常");
      rates = {};
      Object.keys(r).forEach((k) => { rates[k] = parseFloat(r[k]); });
      dataDate = new Date();
    } catch (e1) {
      const resp = await safeCtx.http.get("https://open.er-api.com/v6/latest/" + base, { timeout: 8000 });
      const data = await resp.json();
      if (data.result !== "success" || !data.rates) throw new Error("API 异常");
      rates = data.rates;
      dataDate = data.time_last_update_utc ? new Date(data.time_last_update_utc) : new Date();
    }
    const d = dataDate;
    const parts = new Intl.DateTimeFormat("zh-CN", {
      month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit",
      hour12: false, timeZone: "Asia/Shanghai",
    }).formatToParts(d);
    const get = (t) => (parts.find((p) => p.type === t) || {}).value || "";
    updateText = "更新于 " + get("month") + "-" + get("day");
    dateText = get("month") + "-" + get("day");
  } catch (e) {
    return widgetWithBg({
      padding: 14,
      gap: 2,
      children: [
        { type: "text", text: "汇率加载失败", font: { size: "headline", weight: "bold" }, textColor: COLORS.error },
        { type: "text", text: String((e && e.message) || "网络请求失败"), font: { size: "caption1" }, textColor: COLORS.secondary, maxLines: 2 },
      ],
    });
  }

  function valueOf(code) {
    if (code === base) return amount;
    const r = rates[code];
    if (!r) return null;
    return amount / r;
  }

  function fmt(v) {
    if (v === null || !isFinite(v)) return "--";
    if (v >= 100) return v.toFixed(2);
    if (v >= 1) return v.toFixed(3);
    return v.toFixed(4);
  }


  if (family.startsWith("accessory")) {
    const SUB = { light: "#FFFFFFB3", dark: "#FFFFFFB3" };
    const refresh = new Date(Date.now() + 30 * 60 * 1000).toISOString();
    const c1 = list[0];
    if (family === "accessoryInline") {
      return { type: "widget", refreshAfter: refresh, children: [
        { type: "text", text: c1 + " " + fmt(valueOf(c1)) + " " + base, font: { size: "caption1", weight: "medium" }, maxLines: 1, minScale: 0.5 },
      ] };
    }
    if (family === "accessoryCircular") {
      return { type: "widget", padding: 2, refreshAfter: refresh, children: [
        { type: "spacer" },
        { type: "text", text: c1, font: { size: "caption2", weight: "medium" }, textColor: SUB, textAlign: "center", maxLines: 1 },
        { type: "text", text: fmt(valueOf(c1)), font: { size: "headline", weight: "bold" }, textAlign: "center", maxLines: 1, minScale: 0.5 },
        { type: "text", text: base, font: { size: "caption2" }, textColor: SUB, textAlign: "center", maxLines: 1 },
        { type: "spacer" },
      ] };
    }
    const line = (code) => ({
      type: "stack", direction: "row", alignItems: "center", gap: 4,
      children: [
        { type: "text", text: code, font: { size: "caption2", weight: "medium" }, textColor: SUB, maxLines: 1 },
        { type: "spacer" },
        { type: "text", text: fmt(valueOf(code)), font: { size: "caption1", weight: "bold" }, maxLines: 1, minScale: 0.6 },
      ],
    });
    return { type: "widget", padding: [2, 4, 2, 4], gap: 2, refreshAfter: refresh,
      children: list.slice(0, 3).map(line) };
  }

  const flagSrc = {};
  const missing = [];
  list.forEach((code) => {
    if (!FLAG_FILES[code]) return;
    const cached = safeCtx.storage && safeCtx.storage.get("flag_" + code);
    if (cached) flagSrc[code] = cached;
    else missing.push(code);
  });
  if (missing.length) {
    try {
      const resp = await safeCtx.http.get(FLAG_PACK, { timeout: 15000 });
      const pack = await resp.json();
      missing.forEach((code) => {
        if (pack[code]) {
          flagSrc[code] = pack[code];
          if (safeCtx.storage) safeCtx.storage.set("flag_" + code, pack[code]);
        }
      });
    } catch (e) {}
  }

  function cell(code) {
    const name = NAMES[code] || code;
    return {
      type: "stack",
      direction: "row",
      alignItems: "center",
      flex: 1,
      gap: 2,
      children: [
        flagSrc[code]
          ? { type: "image", src: flagSrc[code], width: isSmall ? 30 : 34, height: isSmall ? 30 : 34 }
          : { type: "text", text: flagOf(code), font: { size: isSmall ? 22 : 24 }, width: isSmall ? 30 : 34, maxLines: 1 },
        {
          type: "stack",
          direction: "column",
          alignItems: "start",
          width: isSmall ? 62 : 60,
          gap: 1,
          children: [
            { type: "stack", direction: "row", children: [
              { type: "text", text: name, font: { size: isSmall ? 14 : 15, weight: "semibold" }, textColor: COLORS.title, maxLines: 1, minScale: 0.55 },
              { type: "spacer" },
            ] },
            { type: "stack", direction: "row", children: [
              { type: "text", text: amount + " " + code, font: { size: 11 }, textColor: COLORS.secondary, maxLines: 1, minScale: 0.7 },
              { type: "spacer" },
            ] },
          ],
        },
        {
          type: "text",
          text: fmt(valueOf(code)),
          font: { size: isSmall ? 19 : 20, weight: "bold" },
          textColor: COLORS.title,
          flex: 1,
          maxLines: 1,
          minScale: 0.6,
          textAlign: "right",
        },
      ],
    };
  }

  const rows = [];
  if (isSmall) {
    list.forEach((code) => rows.push(cell(code)));
  } else {
    for (let i = 0; i < list.length; i += 2) {
      const pair = [cell(list[i])];
      if (list[i + 1]) pair.push(cell(list[i + 1]));
      else pair.push({ type: "stack", flex: 1, children: [] });
      rows.push({ type: "stack", direction: "row", alignItems: "center", flex: 1, gap: 12, children: pair });
    }
  }

  return widgetWithBg({
    padding: isSmall ? [12, 14, 12, 14] : [12, 14, 12, 14],
    gap: isSmall ? 8 : 6,
    refreshAfter: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
    children: [
      {
        type: "stack",
        direction: "row",
        alignItems: "center",
        children: [
          {
            type: "stack",
            direction: "row",
            backgroundColor: COLORS.pillBg,
            borderRadius: 999,
            padding: [3, 10, 3, 10],
            children: [
              { type: "text", text: isSmall ? dateText : updateText, font: { size: 12 }, textColor: COLORS.pillText, maxLines: 1 },
            ],
          },
          { type: "spacer" },
          {
            type: "stack",
            direction: "row",
            backgroundColor: COLORS.pillBg,
            borderRadius: 999,
            padding: [3, 10, 3, 10],
            children: [
              { type: "text", text: base, font: { size: 12, weight: "bold" }, textColor: COLORS.pillText, maxLines: 1 },
            ],
          },
        ],
      },
      { type: "stack", direction: "column", flex: 1, gap: isSmall ? 8 : 4, children: rows },
    ],
  });
}
