import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';
import type { Platform, ContentType, HookResult, HookStyle } from '@/lib/types';

// ─── 平台语言风格指引 ───────────────────────────────────
const PLATFORM_GUIDE: Record<Platform, string> = {
  xiaohongshu:
    '小红书风格：生活化、真实感、实用价值。常用"姐妹们""谁懂啊""太绝了""终于找到了"。语气亲切像闺蜜聊天，突出个人体验和获得感。',
  douyin:
    '抖音风格：短平快、情绪爆点、悬念感。开头必须有强烈情绪钩子，用"你敢信""千万别""只有1%的人知道"。节奏快，信息密度高。',
  bilibili:
    'B站风格：干货感、年轻人语态、适度玩梗。可用"省流：""懂的都懂""UP主狂喜"。Z世代语境，兼顾专业度和趣味性。',
  youtube:
    'YouTube风格：完播率优先、深度内容、结构化叙事。用"今天我要彻底改变你对…的认知""研究显示…""我用30天测试了…"。强调方法论和结果。',
  x: 'X/Twitter风格：话题性、时效性、简洁有力。用"Hot take:""Unpopular opinion:""The truth about…"。10-20字内制造信息差，适合快速传播。',
};

const CONTENT_GUIDE: Record<ContentType, string> = {
  video: '视频内容：Hook需要在前3秒抓住注意力。适合画面配合，语言要有画面感。',
  'image-text': '图文内容：Hook是图片标题或正文第一句。适合书籍推荐、穿搭分享、知识卡片等。',
  'product-ad': '产品广告：Hook要击中痛点或制造渴望。突出"没有这个产品会怎样"的焦虑。',
  tutorial: '教程内容：Hook要强调"学完你能获得什么"，用结果导向。适合技能教学、工具教程。',
  opinion: '观点帖：Hook要有争议性或独特性。适合个人观点输出、行业评论、独立思考类内容。',
};

// ─── 10 种 Hook 风格定义 ───────────────────────────────
const STYLE_DEFINITIONS = [
  { key: 'curiosity-gap', label: '好奇心缺口', instruction: '制造信息差，暗示"你知道的还不够"，让人忍不住想看下去。例："你可能不知道…""做了X年后我才发现…"' },
  { key: 'counter-intuitive', label: '反常识', instruction: '颠覆常见认知，用反向叙事制造冲击。例："99%的人都在错误地…""坚持早起毁了我的生活"' },
  { key: 'pain-point', label: '痛点直击', instruction: '精准描述用户的困扰和焦虑，让人产生"这说的不就是我吗"的共鸣。例："每次…都想哭""还在为…头疼吗"' },
  { key: 'numbered-list', label: '数字清单', instruction: '用具体数字降低认知负担，制造"性价比"感。例："3个让…翻倍的方法""这5个技巧…"' },
  { key: 'urgency', label: '紧迫感', instruction: '制造时间压力或稀缺感，促使用户立即行动。例："错过这个…你会后悔""今天不说，明天就晚了"' },
  { key: 'story-opener', label: '故事开场', instruction: '用一个微型叙事拉开帷幕，利用人类天生爱听故事的本能。例："上周我一个朋友…""那天我打开手机…"' },
  { key: 'contrast', label: '对比冲突', instruction: '用A vs B制造戏剧张力，让读者带着"到底哪个更好"的疑问往下看。例："月薪3000 vs 3万，同一个行业""用了X之后，我扔掉了Y"' },
  { key: 'identity', label: '身份认同', instruction: '通过定义"你是哪种人"来召唤特定人群，增强归属感。例："如果你也是…那一定要看""只有真正…的人才懂"' },
  { key: 'challenge', label: '挑战反鸡汤', instruction: '打破正能量叙事，用反向激励或挑衅激发点击。例："别再做…了""你说你努力？那为什么还…"' },
  { key: 'result-promise', label: '结果承诺', instruction: '明确告诉用户看完/学完后的具体收获。例："看完这条，你的…至少翻一倍""30天后你会感谢现在的自己"' },
];

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    // ── 检查 API Key ──────────────────────────────────
    const apiKey = process.env.DEEPSEEK_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'NO_API_KEY',
            message: '未配置 API Key',
          },
        },
        { status: 500 }
      );
    }

    const body = await request.json();
    const { topic, platform, contentType } = body as {
      topic: string;
      platform: Platform;
      contentType: ContentType;
    };

    // ── 参数校验 ──────────────────────────────────────
    if (!topic?.trim()) {
      return NextResponse.json(
        { success: false, error: { code: 'API_ERROR', message: '请输入主题' } },
        { status: 400 }
      );
    }

    if (topic.trim().length > 500) {
      return NextResponse.json(
        { success: false, error: { code: 'API_ERROR', message: '主题过长，请控制在 500 字以内' } },
        { status: 400 }
      );
    }

    const validPlatforms = ['xiaohongshu', 'douyin', 'bilibili', 'youtube', 'x'];
    const validTypes = ['video', 'image-text', 'product-ad', 'tutorial', 'opinion'];

    if (!validPlatforms.includes(platform) || !validTypes.includes(contentType)) {
      return NextResponse.json(
        { success: false, error: { code: 'API_ERROR', message: '参数不合法' } },
        { status: 400 }
      );
    }

    // ── 构建 System Prompt ────────────────────────────
    const platformGuide = PLATFORM_GUIDE[platform] || '';
    const contentGuide = CONTENT_GUIDE[contentType] || '';
    const styleInstructions = STYLE_DEFINITIONS.map(
      (s, i) => `${i + 1}. **${s.label}**（key: "${s.key}"）：${s.instruction}`
    ).join('\n');

    const systemPrompt = `你是一位顶级内容营销专家和资深文案策划，专精于为各种平台创作高点击率的开头 Hook。

## 目标平台
${platformGuide}

## 内容类型
${contentGuide}

## 你的任务
用户会给你一个主题，你需要为这个主题生成恰好 10 个不同风格的爆款 Hook 开头。

## 10 种风格要求
${styleInstructions}

## 输出格式
你必须返回严格的 JSON 格式，不要包含任何其他文字：
{
  "hooks": [
    {
      "content": "Hook文案内容（20-60字，贴合平台语言习惯）",
      "style": "curiosity-gap",
      "score": 9.0,
      "reason": "一句话说明为什么这个Hook有效（从情绪唤醒度、好奇心缺口、价值感知三个维度评价）"
    }
  ]
}

## 重要规则
- 必须返回恰好 10 个 Hook，每个使用不同的 style key
- style 字段必须使用上面括号中的英文 key（如 "curiosity-gap"）
- score 为 1-10 的数字（可带一位小数），基于情绪唤醒度、好奇心缺口、价值感知三维度综合评分
- content 控制在 20-60 字，语言要自然，不要说教
- 不要使用"你知道吗""今天给大家分享"等老旧模板
- 每个 Hook 必须适配指定平台的语言习惯和用户画像`;

    // ── 调用 DeepSeek ─────────────────────────────────
    const client = new OpenAI({
      apiKey,
      baseURL: 'https://api.deepseek.com',
    });

    const completion = await client.chat.completions.create({
      model: 'deepseek-chat',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: `请为主题"${topic.trim()}"生成 10 个不同风格的爆款 Hook 开头。` },
      ],
      temperature: 0.95,
      max_tokens: 4096,
      response_format: { type: 'json_object' },
    });

    const content = completion.choices[0]?.message?.content;
    if (!content) {
      throw new Error('模型返回为空');
    }

    // ── 解析结果 ──────────────────────────────────────
    const result = JSON.parse(content);
    const rawHooks = result.hooks || [];

    const validStyles = STYLE_DEFINITIONS.map((s) => s.key) as HookStyle[];
    const styleLabels: Record<string, string> = Object.fromEntries(
      STYLE_DEFINITIONS.map((s) => [s.key, s.label])
    );

    const hooks: HookResult[] = rawHooks.slice(0, 10).map((h: any, i: number) => ({
      id: `${Date.now().toString(36)}-${i}-${Math.random().toString(36).slice(2, 6)}`,
      content: String(h.content || '').trim(),
      style: validStyles.includes(h.style) ? h.style : validStyles[i % validStyles.length],
      styleLabel: styleLabels[h.style] || h.style || '未知风格',
      score: Math.min(10, Math.max(1, Number(h.score) || 7)),
      reason: String(h.reason || ''),
      isFavorite: false,
    }));

    return NextResponse.json({ success: true, hooks });
  } catch (error: any) {
    console.error('[Generate Error]', error.message);

    if (error.message?.includes('API key') || error.message?.includes('authentication') || error.message?.includes('Insufficient Balance')) {
      return NextResponse.json(
        { success: false, error: { code: 'NO_API_KEY', message: 'API Key 无效、已过期或余额不足，请检查 DeepSeek 账户' } },
        { status: 500 }
      );
    }

    if (error instanceof SyntaxError) {
      return NextResponse.json(
        { success: false, error: { code: 'API_ERROR', message: 'AI 返回格式异常，请重试' } },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { success: false, error: { code: 'API_ERROR', message: error.message || '生成失败，请稍后重试' } },
      { status: 500 }
    );
  }
}
