/**
 * 机场订阅流量监控小组件
 * * 📝 使用说明
 * 1️⃣ 在Egern脚本当中添加 类型选择 通用 保存后 返回首页(分析) 点左上角 进去就能看到小组件界面 然后点右上角加号 选择刚才添加的脚本
 * 添加环境变量（在 Egern 中进入小组件"编辑环境变量"）
 * * 格式：名称里填 NAME1  值里填 你的机场名称 然后在重新添加一个新的环境变量 名称填 URL1 值里填 https://yyy.com/sub... 你的机场订阅
 * * NAME1 = 翻墙                     # 机场名称（自定义）
 * URL1 = https://xxx.com/sub...   # 订阅地址（必填）
 * RESET1 = 1                      # 重置日（可选，每月1日重置）
 * * NAME2 = 机场B
 * URL2 = https://yyy.com/sub...
 * RESET2 = 15                     # 每月15日重置
 * * 2️⃣ 参数说明：
 * - NAME1-5：机场名称，显示在卡片上（必填，否则显示"机场订阅"）
 * - URL1-5：订阅地址，从机场后台复制（必填）
 * - RESET1-5：流量重置日，1-31 的数字（可选）
 * * 3️⃣ 示例：
 * NAME1 = 机场订阅
 * URL1 = https://example.com/sub?token=abc123
 * RESET1 = 1
 * * NAME2 = 备用机场
 * URL2 = https://example2.com/sub?token=def456
 * * 4️⃣ 注意事项：
 * - 环境变量名称必须大写（NAME1、URL1 等）
 * - 至少需要配置 URL1 才能显示
 * - 订阅地址需要包含完整的 token
 * - 小组件每1小时自动刷新一次
 * - 自动适配系统深色/浅色模式（无需配置）
 *
 * 5️⃣ 显示数量说明：
 * - 小尺寸 (systemSmall)：自动显示 2 条
 * - 中尺寸 (systemMedium)：自动显示 3 条
 * - 大尺寸 (systemLarge)：自动显示 5 条
 * - 最多支持 5 个机场 中小尺寸展示受限 大尺寸显示五个 需要显示多条 可以在组件页面右上角 重新添加组件就可以了 祝您使用愉快！
 * - 加了缓存机制 如果数据存在且距离上次请求未超过 1 小时，则直接返回缓存结果，不再发起网络请求，避免风控 导致机场主拉黑
 * - 今日/本月已用：本地记录每日用量快照推算（首次安装从 0 开始统计，之后逐日准确；本月按重置日算周期，没填重置日按自然月）
 */

export default async function (ctx) {
 const MAX = 5;
 const slots = [];

 for (let i = 1; i <= MAX; i++) {
  const url = (ctx.env[`URL${i}`] || "").trim();
  if (!url) continue;

  const rawReset = (ctx.env[`RESET${i}`] || "").trim();
  let resetDay = null;

  if (/^\d+$/.test(rawReset)) {
    const num = Number(rawReset);
    if (num >= 1 && num <= 31) {
      resetDay = num;
    }
  }

  slots.push({
    name: (ctx.env[`NAME${i}`] || "").trim() || "机场订阅",
    url,
    resetDay,
  });
 }

 const refreshTime = new Date(Date.now() + 1 * 60 * 60 * 1000).toISOString();
 const now = new Date();
 const timeStr = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;

 const colors = {
  textPrimary: { light: "#000000", dark: "#FFFFFF" },
  textSecondary: { light: "#555555", dark: "#EBEBF5" },
  textTertiary: { light: "#888888", dark: "#8E8E93" },
  accentBlue: { light: "#007AFF", dark: "#0A84FF" },
  accentGreen: { light: "#34C759", dark: "#30D158" },
  accentOrange: { light: "#FF9500", dark: "#FF9F0A" },
  accentRed: { light: "#FF3B30", dark: "#FF453A" },
  accentPurple: { light: "#5856D6", dark: "#5856D6" },
  divider: { light: "#E5E5EA", dark: "#48484A" },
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

 if (!slots.length) {
  return {
   type: "widget",
   backgroundGradient: bgGradient,
   padding: 16,
   gap: 12,
   refreshAfter: refreshTime,
   children: [
    {
     type: "stack",
     direction: "column",
     gap: 10,
     alignItems: "center",
     children: [
      { type: "image", src: "sf-symbol:wifi.slash", width: 32, height: 32, color: colors.accentRed },
      { type: "text", text: "未配置订阅", font: { size: "headline", weight: "semibold" }, textColor: colors.textPrimary },
     ],
    },
   ],
  };
 }

 const results = await Promise.all(slots.map((s) => fetchInfo(ctx, s)));

 const widgetFamily = ctx.widgetFamily;
 const isLarge = widgetFamily === "systemLarge";
 const isMedium = widgetFamily === "systemMedium";
 
 const maxDisplay = isLarge ? 5 : (isMedium ? 3 : 2);

 const numSubs = Math.min(slots.length, maxDisplay);
 const isCompact = numSubs >= 2;
 
 const isMediumThree = isMedium && numSubs === 3;

 return {
  type: "widget",
  backgroundGradient: bgGradient,
  padding: isMediumThree ? 6 : (isCompact ? 8 : 12),
  gap: isMediumThree ? 4 : (isCompact ? 5 : 8),
  refreshAfter: refreshTime,
  children: [
   {
    type: "stack",
    direction: "row",
    alignItems: "center",
    gap: 6,
    children: [
     { type: "image", src: "sf-symbol:network", width: 12, height: 12, color: colors.accentBlue },
     { type: "text", text: "机场订阅", font: { size: "subheadline", weight: "bold" }, textColor: colors.textPrimary },
     { type: "spacer" },
     { type: "image", src: "sf-symbol:arrow.clockwise", width: 12, height: 12, color: colors.textTertiary },
     { type: "text", text: timeStr, font: { size: "caption2", weight: "medium" }, textColor: colors.textTertiary },
    ],
   },
   {
    type: "stack",
    direction: "column",
    gap: isMediumThree ? 4 : 6,
    children: results.slice(0, maxDisplay).map((r) => buildCard(r, colors, ctx, isMediumThree)),
   },
  ],
 };
}

const CACHE_TIME = 1 * 60 * 60 * 1000;

async function fetchInfo(ctx, slot) {
 const cacheKey = `sub_cache_${slot.url}`;
 let cache = await ctx.storage.get(cacheKey);
 let cacheData = null;

 if (cache) {
  try {
   const parsed = JSON.parse(cache);
   if (Date.now() - parsed.time < CACHE_TIME && parsed.data.todayUsed !== undefined) {
  return {
    ...parsed.data,
    name: slot.name,
    remainDays: slot.resetDay ? getRemainingDays(slot.resetDay) : null,
  };
}
   cacheData = parsed.data;
  } catch {}
 }

 const urls = buildVariants(slot.url);

 for (const method of ["head", "get"]) {
  for (const url of urls) {
   for (const headers of UA_LIST) {
    try {
     const resp = await ctx.http[method](url, { headers });
     const raw = resp.headers.get("subscription-userinfo") || "";
     const info = parseUserInfo(raw);

     if (info) {
      const used = (info.upload || 0) + (info.download || 0);
      const totalBytes = info.total || 0;
      const percent = totalBytes > 0 ? (used / totalBytes) * 100 : 0;

      const hist = await updateHistory(ctx, slot, used);
      const result = {
        error: null,
        used,
        totalBytes,
        percent,
        expire: info.expire || null,
        remainDays: slot.resetDay ? getRemainingDays(slot.resetDay) : null,
        todayUsed: hist.todayUsed,
        monthUsed: hist.monthUsed,
        points: hist.points,
      };

      await ctx.storage.set(cacheKey, JSON.stringify({
        time: Date.now(),
        data: result,
      }));

      return { ...result, name: slot.name };
     }
    } catch (_) {}
   }
  }
 }

 if (cacheData) {
  return { ...cacheData, name: slot.name };
 }

 return { name: slot.name, error: true };
}

function buildCard(result, colors, ctx, isMediumThree) {
 const { name, error, used, totalBytes, percent, expire, remainDays, todayUsed, monthUsed, points } = result;

 let statusColor = colors.accentGreen;
 if (error) statusColor = colors.accentRed;
 else if (percent >= 95) statusColor = colors.accentRed;
 else if (percent >= 80) statusColor = colors.accentOrange;
 else if (percent >= 50) statusColor = colors.accentPurple;

 const cardPadding = isMediumThree ? [3, 8, 3, 8] : [8, 10];
 const innerGap = isMediumThree ? 2 : 5;
 const barHeight = isMediumThree ? 3 : 5;

 if (error) {
  return {
   type: "stack",
   direction: "row",
   alignItems: "center",
   gap: 6,
   padding: cardPadding,
   backgroundColor: { light: "#FF3B3015", dark: "#FF453A20" },
   borderRadius: 8,
   children: [
    { type: "image", src: "sf-symbol:exclamationmark.circle.fill", width: 12, height: 12, color: colors.accentRed },
    { type: "text", text: name, font: { size: "caption2", weight: "semibold" }, textColor: colors.textPrimary, flex: 1 },
    { type: "text", text: "失败", font: { size: "caption2", weight: "semibold" }, textColor: colors.accentRed },
   ],
  };
 }

 const progressPercent = Math.min(Math.max(percent, 0), 100);
 const usedStr = formatBytes(used);
 const totalStr = formatBytes(totalBytes);
 const usageText = ctx.widgetFamily === "systemSmall" && usedStr.slice(-2) === totalStr.slice(-2)
  ? `${usedStr.slice(0, -2)}-${totalStr}`
  : `${usedStr}-${totalStr}`;
 const remainStr = formatBytes(totalBytes - used);

 let expireText = "";

 if (remainDays != null) {
  expireText = `流量重置时间${remainDays}天后`;
 } else if (expire && Number(expire) > 0) {
  let ts = Number(expire);
  if (ts < 1e12) ts *= 1000;
  const d = new Date(ts);
  expireText = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
 } else {
  expireText = "永久有效";
 }

 return {
  type: "stack",
  direction: "column",
  gap: innerGap,
  padding: cardPadding,
  backgroundColor: { light: "#FFFFFF15", dark: "#FFFFFF10" },
  borderRadius: 8,
  borderWidth: 1,
  borderColor: colors.divider,
  children: [
   {
    type: "stack",
    direction: "row",
    alignItems: "center",
    gap: 5,
    children: [
     { type: "image", src: "sf-symbol:circle.fill", width: 6, height: 6, color: statusColor },
     { type: "text", text: name, font: { size: "caption2", weight: "semibold" }, textColor: colors.textPrimary, flex: 1 },
     ...(ctx.widgetFamily === "systemSmall" ? [] : [
       { type: "spacer" },
       ...(todayUsed > 0 ? [{ type: "text", text: `今日 ${formatBytes(todayUsed)}`, font: { size: "caption2", weight: "medium" }, textColor: colors.textTertiary }] : []),
       { type: "spacer" },
       ...(monthUsed > 0 ? [{ type: "text", text: `本月 ${formatBytes(monthUsed)}`, font: { size: "caption2", weight: "medium" }, textColor: colors.textTertiary }] : []),
       { type: "spacer" },
     ]),
     { type: "text", text: `${Math.round(progressPercent)}%`, font: { size: "caption2", weight: "bold" }, textColor: statusColor },
    ],
   },
   {
    type: "stack",
    direction: "row",
    height: barHeight,
    borderRadius: 3,
    children: [
     { type: "stack", flex: Math.max(progressPercent, 1), height: barHeight, backgroundColor: statusColor, borderRadius: 3 },
     { type: "stack", flex: Math.max(100 - progressPercent, 1), height: barHeight, backgroundColor: { light: "#00000015", dark: "#FFFFFF20" }, borderRadius: 3 },
    ],
   },
   {
    type: "stack",
    direction: "row",
    alignItems: "center",
    gap: 5,
    children: [
     { type: "text", text: usageText, font: { size: "caption2", weight: "medium" }, textColor: colors.textSecondary },
     { type: "spacer" },
     ...(ctx.widgetFamily === "systemSmall" ? [] : [
       { type: "text", text: expireText, font: { size: "caption2", weight: "medium" }, textColor: colors.textTertiary },
       { type: "spacer" },
     ]),
     { type: "text", text: `剩${remainStr}`, font: { size: "caption2", weight: "semibold" }, textColor: colors.accentGreen },
    ],
   },
  ],
 };
}

function dayKey(d) {
 return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

async function updateHistory(ctx, slot, used) {
 const key = `sub_hist_${slot.url}`;
 let hist = { snaps: {}, points: [] };
 try {
  const raw = await ctx.storage.get(key);
  if (raw) hist = JSON.parse(raw);
 } catch {}
 if (!hist.snaps) hist.snaps = {};
 if (!Array.isArray(hist.points)) hist.points = [];

 const now = new Date();
 const today = dayKey(now);
 if (!hist.snaps[today]) hist.snaps[today] = { first: used, last: used };
 else hist.snaps[today].last = used;

 hist.points.push(used);
 if (hist.points.length > 48) hist.points = hist.points.slice(-48);

 const cutoff = dayKey(new Date(now.getTime() - 62 * 86400000));
 for (const k of Object.keys(hist.snaps)) if (k < cutoff) delete hist.snaps[k];

 const yesterday = dayKey(new Date(now.getTime() - 86400000));
 const todayBase = hist.snaps[yesterday] ? hist.snaps[yesterday].last : hist.snaps[today].first;
 const todayUsed = used >= todayBase ? used - todayBase : used;

 let cycleStart;
 if (slot.resetDay) {
  const maxDay = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const safeDay = Math.min(slot.resetDay, maxDay);
  cycleStart = now.getDate() >= safeDay
   ? dayKey(new Date(now.getFullYear(), now.getMonth(), safeDay))
   : dayKey(new Date(now.getFullYear(), now.getMonth() - 1, Math.min(slot.resetDay, new Date(now.getFullYear(), now.getMonth(), 0).getDate())));
 } else {
  cycleStart = dayKey(new Date(now.getFullYear(), now.getMonth(), 1));
 }
 const days = Object.keys(hist.snaps).sort();
 let monthBase = null;
 for (const k of days) {
  if (k < cycleStart) monthBase = hist.snaps[k].last;
  else if (monthBase === null) monthBase = hist.snaps[k].first;
 }
 if (monthBase === null) monthBase = used;
 const monthUsed = used >= monthBase ? used - monthBase : used;

 try { await ctx.storage.set(key, JSON.stringify(hist)); } catch {}
 return { todayUsed, monthUsed, points: hist.points };
}

function sparkline(points) {
 const pts = Array.isArray(points) && points.length ? points : [0, 0];
 const w = 120, h = 14, pad = 2;
 const min = Math.min(...pts), max = Math.max(...pts);
 const range = max - min || 1;
 const coords = pts.map((v, i) => {
  const x = pts.length === 1 ? w / 2 : pad + (i * (w - pad * 2)) / (pts.length - 1);
  const y = h - pad - ((v - min) / range) * (h - pad * 2);
  return `${x.toFixed(1)},${y.toFixed(1)}`;
 }).join(" ");
 const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' viewBox='0 0 ${w} ${h}'><polyline points='${coords}' fill='none' stroke='%23FF3B30' stroke-width='1.5' stroke-linejoin='round' stroke-linecap='round'/></svg>`;
 return `data:image/svg+xml;utf8,${svg}`;
}

const UA_LIST = [
 { "User-Agent": "Quantumult%20X/1.5.2" },
 { "User-Agent": "clash-verge-rev/2.3.1", Accept: "application/x-yaml,text/plain,*/*" },
 { "User-Agent": "mihomo/1.19.3", Accept: "application/x-yaml,text/plain,*/*" },
];

function buildVariants(url) {
 const seen = new Set();
 const out = [];
 const add = (u) => { if (u && !seen.has(u)) { seen.add(u); out.push(u); } };
 add(url);
 add(withParam(url, "flag", "clash"));
 add(withParam(url, "flag", "meta"));
 return out;
}

function withParam(url, key, value) {
 return `${url}${url.includes("?") ? "&" : "?"}${key}=${encodeURIComponent(value)}`;
}

function parseUserInfo(header) {
 if (!header) return null;
 const pairs = header.match(/\w+=[\d.eE+-]+/g) || [];
 if (!pairs.length) return null;
 return Object.fromEntries(pairs.map(p => {
  const [k, v] = p.split("=");
  return [k, Number(v)];
 }));
}

function formatBytes(bytes) {
 if (!Number.isFinite(bytes) || bytes <= 0) return "0B";
 const units = ["B", "KB", "MB", "GB", "TB"];
 const i = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
 const value = bytes / Math.pow(1024, i);
 return `${value >= 10 ? Math.round(value) : value.toFixed(1)}${units[i]}`;
}

function getRemainingDays(resetDay) {
 const now = new Date();

 const maxDay = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
 const safeDay = Math.min(resetDay, maxDay);

 let next = new Date(now.getFullYear(), now.getMonth(), safeDay);

 if (now.getDate() >= safeDay) {
  const nextMonthMax = new Date(now.getFullYear(), now.getMonth() + 2, 0).getDate();
  const nextSafeDay = Math.min(resetDay, nextMonthMax);
  next = new Date(now.getFullYear(), now.getMonth() + 1, nextSafeDay);
 }

 return Math.max(0, Math.ceil((next - now) / 86400000));
}
