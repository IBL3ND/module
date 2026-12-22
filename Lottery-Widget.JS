/**
 * 全国彩票开奖结果 - Egern 小组件
 * 环境变量：名称填 彩票类型 值里填种类名称 双色球
 */
export default async function(ctx) {
  const LOTTERY_CONFIG = {
    '双色球': { index: 0, redCount: 6, blueCount: 1, redColor: '#FF3B30', blueColor: '#007AFF' },
    '大乐透': { index: 1, redCount: 5, blueCount: 2, redColor: '#FF3B30', blueColor: '#007AFF' },
    '排列三': { index: 2, redCount: 3, blueCount: 0, redColor: '#34C759', blueColor: '#007AFF' },
    '福彩 3D': { index: 3, redCount: 3, blueCount: 0, redColor: '#FF9500', blueColor: '#007AFF' },
    '福利': { index: 3, redCount: 3, blueCount: 0, redColor: '#FF9500', blueColor: '#007AFF' },
    '3D': { index: 3, redCount: 3, blueCount: 0, redColor: '#FF9500', blueColor: '#007AFF' },
    '七星彩': { index: 4, redCount: 6, blueCount: 1, redColor: '#34C759', blueColor: '#007AFF' },
    '七乐彩': { index: 5, redCount: 7, blueCount: 1, redColor: '#FF9500', blueColor: '#007AFF' },
    '排列五': { index: 6, redCount: 5, blueCount: 0, redColor: '#FF9500', blueColor: '#007AFF' },
  };

  const DEFAULT_LOTTERY = '七星彩';
  const API_URL = 'https://m.zhuying.com/api/lotapi/indexV2/1';

  // 透明模式：不设 backgroundColor，透出壁纸；文字用原版自适应色
  // （浅色模式深字、深色模式白字，画廊白底和桌面壁纸都可读）
  const C = {
    text:    { light: '#111111', dark: '#FFFFFF' },
    sub:     { light: '#8E8E93', dark: '#98989D' },
    title:   { light: '#34C759', dark: '#30D158' },
    date:    { light: '#C7C7CC', dark: '#636366' },
    pool:    { light: '#FF9500', dark: '#FF9F0A' },
  };

  const lotteryNameInput = ctx.env['彩票类型'] || DEFAULT_LOTTERY;
  const lotteryConfig = LOTTERY_CONFIG[lotteryNameInput] || LOTTERY_CONFIG[DEFAULT_LOTTERY];
  const lotteryIndex = lotteryConfig.index;

  const DISPLAY_NAMES = {
    0: '双色球', 1: '大乐透', 2: '排列三', 3: '福彩 3D',
    4: '七星彩', 5: '七乐彩', 6: '排列五',
  };
  const displayName = DISPLAY_NAMES[lotteryIndex];

  let data = null;
  let errorMsg = '';

  try {

    const cached = ctx.storage.getJSON(`lottery_${lotteryIndex}`);
    const cacheTime = ctx.storage.get(`lottery_time_${lotteryIndex}`);
    const now = Date.now();
    const cacheValid = 1 * 60 * 1000; 


    const res = await ctx.http.get(API_URL, {
      timeout: 8000,
      headers: {
        'User-Agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 15_0 like Mac OS X)',
        'Accept': 'application/json'
      }
    });

    if (res.status !== 200) {
      if (cached && cacheTime && (now - parseInt(cacheTime)) < cacheValid) {
        data = cached;
        errorMsg = '使用缓存';
      } else {
        throw new Error(`HTTP ${res.status}`);
      }
    } else {
      const json = await res.json();
      
      if (!json.data || !Array.isArray(json.data)) {
        if (cached) { data = cached; errorMsg = '数据格式错误，使用缓存'; }
        else throw new Error('API 返回 data 不是数组');
      } else {
        const dataArray = [...json.data];
        if (dataArray.length > 2) dataArray.splice(2, 1);

        const rawData = dataArray[lotteryIndex];
        if (!rawData) {
          if (cached) { data = cached; errorMsg = '数据索引错误，使用缓存'; }
          else throw new Error(`索引${lotteryIndex}无数据`);
        } else {
          const { firstNumbers, lastNumbers = '', ...rest } = rawData;
          
          if (!firstNumbers) {
            if (cached) { data = cached; errorMsg = '数据字段缺失，使用缓存'; }
            else throw new Error('缺少 firstNumbers 字段');
          } else {
            const firstArr = firstNumbers.split(',').map(n => n.trim()).filter(n => n);
            const lastArr = lastNumbers ? lastNumbers.split(',').map(n => n.trim()).filter(n => n) : [];
            const openCodeArr = [...firstArr, ...lastArr];

            const openTime = rest.openTime || '';
            const dateObj = openTime ? new Date(openTime.replace(' ', 'T')) : new Date();
            const dateStr = dateObj.toLocaleDateString('zh-CN');
            const weekDays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
            const weekDay = weekDays[dateObj.getDay()];

            const poolAmount = rest.poolAmount || '0';
            const poolText = formatAmount(poolAmount);

            const frequency = rest.frequency || '';
            const officeTime = rest.officeOpenTime ? rest.officeOpenTime.substring(0, 5) : '';

            data = {
              issue: rest.issue || '',
              dateStr,
              weekDay,
              openCodeArr,
              poolText,
              frequency,
              officeTime,
              lotteryName: displayName
            };

            ctx.storage.setJSON(`lottery_${lotteryIndex}`, data);
            ctx.storage.set(`lottery_time_${lotteryIndex}`, now.toString());
          }
        }
      }
    }

  } catch (e) {
    errorMsg = e.message || '网络异常';
    const cached = ctx.storage.getJSON(`lottery_${lotteryIndex}`);
    if (cached) {
      data = cached;
    }
  }

  function formatAmount(amount) {
    const num = parseFloat(amount);
    if (num >= 100000000) {
      return (num / 100000000).toFixed(2) + '亿';
    } else if (num >= 10000) {
      return (num / 10000).toFixed(1) + '万';
    }
    return amount;
  }

  const text = (t, opts = {}) => ({
    type: 'text',
    text: t,
    font: { size: opts.size || 14, weight: opts.weight || 'regular' },
    textColor: opts.color || C.text,
    textAlign: opts.align || 'left',
    maxLines: opts.maxLines || 1,
    minScale: opts.minScale || 0.6
  });

  const isSmall = ctx.widgetFamily === 'systemSmall';
  const totalBalls = data?.openCodeArr?.length || 0;
  // 小尺寸内宽约 142pt：球改 30pt 两行排（每行最多 4 个），3 个球时放大到 36pt 一行
  const ballSize = isSmall ? (totalBalls <= 3 ? 36 : 30) : (totalBalls > 7 ? 36 : 40);
  const ballGap = isSmall ? 6 : (totalBalls > 7 ? 6 : 8);
  const fontSize = isSmall ? (totalBalls <= 3 ? 16 : 14) : (totalBalls > 7 ? 15 : 17);

  // 球配色（照抄节日倒计时胶囊配方）：低 alpha 底 + 同色系深浅自适应文字，不用白字
  const getBallColors = (color) => {
    // 根据主色生成深浅文字色
    const textMap = {
      '#FF3B30': { light: '#D43028', dark: '#FF6B62' }, // 红
      '#007AFF': { light: '#0066CC', dark: '#66B3FF' }, // 蓝
      '#34C759': { light: '#2E8B57', dark: '#4CD964' }, // 绿
      '#FF9500': { light: '#D47D00', dark: '#FFB340' }, // 橙
    };
    const textColor = textMap[color] || { light: '#333333', dark: '#CCCCCC' };
    return {
      bg: { light: color + '15', dark: color + '25' },
      border: { light: color + '50', dark: color + '60' },
      text: textColor,
    };
  };

  const ball = (num, color) => {
    const bc = getBallColors(color);
    return {
      type: 'stack',
      alignItems: 'center',
      justifyContent: 'center',
      width: ballSize,
      height: ballSize,
      backgroundColor: bc.bg,
      borderRadius: ballSize / 2,
      borderWidth: 1,
      borderColor: bc.border,
      children: [
        text(String(num).padStart(2, '0'), {
          size: fontSize,
          weight: 'bold',
          color: bc.text
        })
      ]
    };
  };

  const issueNum = data?.issue ? data.issue.substring(4) : '---';
  
  const header = {
    type: 'stack',
    direction: 'row',
    alignItems: 'center',
    gap: 6,
    children: [
      text(`〔${data?.lotteryName || displayName}〕`, {
        size: isSmall ? 13 : 16,
        weight: 'semibold',
        color: C.title
      }),
      text(`第${issueNum}期`, {
        size: isSmall ? 13 : 16,
        weight: 'medium',
        color: C.text
      }),
      // 小尺寸放不下日期，只留名称和期号
      ...(isSmall ? [] : [
        { type: 'spacer' },
        text(data?.dateStr || '', {
          size: 14,
          color: C.date
        }),
        text(data?.weekDay || '', {
          size: 14,
          color: C.date
        })
      ])
    ]
  };

  const balls = [];
  const redCount = lotteryConfig.redCount;
  const redColor = lotteryConfig.redColor;
  const blueColor = lotteryConfig.blueColor;
  
  if (data && data.openCodeArr && data.openCodeArr.length > 0) {
    data.openCodeArr.forEach((num, index) => {
      const isBlue = index >= redCount;
      balls.push(ball(num, isBlue ? blueColor : redColor));
    });
  }

  const ballsRow = {
    type: 'stack',
    direction: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: ballGap,
    children: balls
  };

  // 小尺寸球分行：每行最多 4 个（3 个球时一行），行间 6pt
  const ballsRows = (() => {
    if (!isSmall) return [ballsRow];
    const perRow = balls.length <= 3 ? balls.length : 4;
    const rows = [];
    for (let i = 0; i < balls.length; i += perRow) {
      rows.push({
        type: 'stack',
        direction: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: ballGap,
        children: balls.slice(i, i + perRow)
      });
    }
    return rows;
  })();

  const bottomRow = {
    type: 'stack',
    direction: 'row',
    alignItems: 'center',
    children: [
      {
        type: 'stack',
        direction: 'row',
        alignItems: 'center',
        gap: 6,
        children: [
          text('奖池', { size: 13, color: C.sub }),
          text(data?.poolText || '0', { size: 14, color: C.pool, weight: 'semibold' })
        ]
      },
      { type: 'spacer', flex: 1 },
      {
        type: 'stack',
        direction: 'row',
        alignItems: 'center',
        gap: 6,
        children: [
          text(data?.frequency || '', { size: 13, color: C.sub }),
          text(data?.officeTime ? `${data.officeTime}开奖` : '', { size: 13, color: C.sub })
        ]
      }
    ]
  };

  const content = data && data.openCodeArr && data.openCodeArr.length > 0
    ? {
        type: 'stack',
        direction: 'column',
        children: [
          { type: 'spacer', flex: 1 },  
          ballsRow,                      
          { type: 'spacer', flex: 1 },  
          bottomRow                      
        ]
      }
    : {
        type: 'stack',
        alignItems: 'center',
        justifyContent: 'center',
        padding: [16, 8],
        children: [
          text(errorMsg || '加载失败', {
            size: 13,
            color: C.sub,
            align: 'center'
          })
        ]
      };

  const refreshTime = new Date(Date.now() + 60 * 1000).toISOString();

  // 组装 widget：不设 backgroundColor，真透明透出壁纸
  const buildWidget = (extra) => ({
    type: 'widget',
    refreshAfter: refreshTime,
    ...extra,
  });

  if (isSmall) {
    const hasData = data && data.openCodeArr && data.openCodeArr.length > 0;
    return buildWidget({
      padding: 12,
      gap: 6,
      children: hasData ? [
        header,
        { type: 'spacer', flex: 1 },
        ...ballsRows.flatMap((row, i) => i === 0 ? [row] : [{ type: 'spacer', length: 6 }, row]),
        { type: 'spacer', flex: 1 },
        {
          type: 'stack',
          direction: 'row',
          alignItems: 'center',
          gap: 4,
          children: [
            text('奖池', { size: 11, color: C.sub }),
            text(data?.poolText || '0', { size: 12, color: C.pool, weight: 'semibold' }),
            { type: 'spacer' },
            text(data?.officeTime ? `${data.officeTime}开奖` : '', { size: 11, color: C.sub })
          ]
        }
      ] : [header, content]
    });
  }

  return buildWidget({
    padding: 16,
    gap: 0,
    children: [
      header,
      { type: 'spacer', length: 8 },
      content
    ]
  });
}
