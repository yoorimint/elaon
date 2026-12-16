// 비교 페이지 데이터.
// 톤: 검색 데이터 기반 사실 중심. 한 쪽 편들지 않고 시나리오별 추천.

export type ComparisonSide = {
  name: string;
  blurb: string;
  emoji?: string;
  iconUrl?: string;
  pickRef?: { category: string; hub: string };
  recommendedFor: string[];
  pros: string[];
  cons: string[];
};

export type ScoreItem = {
  label: string;
  aScore: number;
  bScore: number;
  note?: string;
};

export type PricingItem = {
  plan: string;
  aPrice: string;
  bPrice: string;
  note?: string;
};

export type ScenarioMatch = {
  scenario: string;
  winner: "a" | "b" | "both";
  reason: string;
};

export type DetailRow = {
  label: string;
  aValue: string;
  bValue: string;
  bigger?: "a" | "b";
};

export type ComparisonFaq = { q: string; a: string };

export type Comparison = {
  slug: string;
  title: string;
  metaTitle: string;
  shortTitle: string;
  oneLiner: string;
  headline: string;
  description: string;
  longIntro: string[];
  a: ComparisonSide;
  b: ComparisonSide;
  scores: ScoreItem[];
  pricing: PricingItem[];
  scenarios: ScenarioMatch[];
  detailTable: DetailRow[];
  faq: ComparisonFaq[];
  relatedPicks?: { category: string; hub: string; label: string }[];
  relatedChecklists?: { slug: string; label: string }[];
  relatedKeywords: string[];
  publishedAt: string;
  updatedAt: string;
};

const TODAY = "2026-05-15";

// ===========================================================================
// 1. ChatGPT vs Claude — 한국 사용 비교
// ===========================================================================
const CHATGPT_VS_CLAUDE: Comparison = {
  slug: "chatgpt-vs-claude",
  title: "챗GPT vs 클로드 (ChatGPT vs Claude) — 가격·긴 문서·코딩",
  metaTitle: "챗GPT vs 클로드 (ChatGPT vs Claude) 비교 — 요금·기능 차이",
  shortTitle: "ChatGPT vs Claude",
  oneLiner: "기본 유료는 둘 다 월 $20, 이미지 생성은 ChatGPT, 긴 문서 입력은 Claude 가 앞섭니다.",
  headline: "싸게 시작하려면 ChatGPT Go(월 $8), 긴 문서는 Claude 무료부터.",
  description:
    "ChatGPT 와 Claude 차이: 요금(Go $8, Plus·Pro $20, 상위 $100~), 이미지 생성 유무, 긴 문서 입력 한도, 코딩 에이전트, 구글 앱 연결. 2026년 12월 기준.",
  longIntro: [
    "ChatGPT 는 OpenAI, Claude 는 Anthropic 의 AI 챗봇입니다. 둘 다 무료 플랜이 있고 기본 유료는 월 $20 입니다. ChatGPT 는 월 $8 Go 가 더 있고, Claude Pro 는 연간 결제 시 월 $17 입니다.",
    "가장 큰 차이는 이미지와 문서 길이입니다. ChatGPT 는 무료부터 이미지를 만들고, Claude 는 사진·그림을 만들지 않습니다. 대신 Claude 는 최신 모델에서 최대 1M 토큰을 한 번에 읽습니다(ChatGPT Plus 256K).",
  ],
  a: {
    name: "ChatGPT",
    blurb: "OpenAI 의 AI 챗봇. 이미지 생성 포함.",
    emoji: "💬",
    iconUrl: "https://www.google.com/s2/favicons?domain=openai.com&sz=128",
    pickRef: { category: "ai", hub: "chatgpt" },
    recommendedFor: [
      "이미지·일러스트를 자주 만드는 사람",
      "월 $8 로 유료를 시작할 사람",
      "무료로 코딩 에이전트를 써 볼 사람",
    ],
    pros: [
      "무료 플랜부터 이미지 생성",
      "월 $8 Go 요금제",
      "Codex 를 무료에서도 제한적 사용",
      "Plus 부터 Gmail·드라이브 연결",
      "Pro 는 $100·$200·$500 세 단계",
    ],
    cons: [
      "무료 컨텍스트 27K 토큰 (Instant)",
      "Plus 추론 모델 컨텍스트 256K",
      "Go 는 광고가 포함될 수 있음",
    ],
  },
  b: {
    name: "Claude",
    blurb: "Anthropic 의 AI 챗봇. 1M 토큰 입력.",
    emoji: "🧠",
    iconUrl: "https://www.google.com/s2/favicons?domain=claude.ai&sz=128",
    pickRef: { category: "ai", hub: "claude" },
    recommendedFor: [
      "무료로 긴 문서를 넣어 볼 사람",
      "수백 쪽 자료를 한 번에 읽힐 사람",
      "Claude Code 로 코딩할 개발자",
    ],
    pros: [
      "무료도 컨텍스트 최대 1M(모델별)",
      "Pro 연간 결제 시 월 $17",
      "Pro 부터 Claude Code 포함",
      "Max 5배·Ultra 10배 사용량 공개",
      "대화 안에서 도표·차트 제작",
    ],
    cons: [
      "사진·일러스트 생성 없음",
      "무료는 Opus 모델 사용 불가",
      "가장 싼 유료가 월 $20",
      "표시 가격에 세금 별도",
    ],
  },
  scores: [
    { label: "이미지 생성", aScore: 9, bScore: 0, note: "ChatGPT 는 무료부터 이미지 생성, Claude 는 사진·그림 생성 없음(도표만)" },
    { label: "무료 긴 문서 입력", aScore: 3, bScore: 9, note: "무료 컨텍스트 ChatGPT 27K(Instant), Claude 최대 1M(모델별)" },
    { label: "유료 긴 문서 입력", aScore: 6, bScore: 9, note: "월 $20 기준 ChatGPT Plus 추론 256K, Claude Pro 최신 모델 1M 토큰" },
    { label: "저가 요금", aScore: 8, bScore: 5, note: "ChatGPT Go 월 $8, Claude 유료는 Pro 월 $20(연간 $17)부터" },
    { label: "무료 코딩 에이전트", aScore: 7, bScore: 3, note: "Codex 는 무료도 데스크톱에서 제한적 사용, Claude Code 는 Pro 부터" },
    { label: "사용량 배수 공개", aScore: 5, bScore: 8, note: "Claude 는 Max 5배·Ultra 10배(Pro 대비) 공개, ChatGPT Pro 는 배수 미공개" },
  ],
  pricing: [
    { plan: "무료", aPrice: "Free (이미지·Codex 제한적)", bPrice: "Free (Sonnet·Haiku 모델)" },
    { plan: "저가 유료", aPrice: "Go 월 $8", bPrice: "없음", note: "ChatGPT Go 에는 광고가 포함될 수 있습니다." },
    { plan: "기본 유료", aPrice: "Plus 월 $20", bPrice: "Pro 월 $20 (연간 결제 시 월 $17)" },
    { plan: "상위 플랜", aPrice: "Pro 월 $100·$200·$500", bPrice: "Max 월 $100 · Ultra 월 $200", note: "2026년 12월 확인 기준 미국 요금. Claude 표시 가격은 세금 별도입니다." },
  ],
  scenarios: [
    { scenario: "사진·일러스트를 자주 만든다", winner: "a", reason: "ChatGPT 는 무료부터 이미지를 만들고, Claude 는 만들지 않습니다." },
    { scenario: "가장 싼 유료 플랜을 찾는다", winner: "a", reason: "ChatGPT Go 는 월 $8, Claude 유료는 월 $20 부터입니다." },
    { scenario: "수백 쪽 문서를 한 번에 넣는다", winner: "b", reason: "Claude 최신 모델은 1M, ChatGPT Plus 는 256K 토큰입니다." },
    { scenario: "무료로 코딩 에이전트를 써 본다", winner: "a", reason: "Codex 는 무료도 제한적으로 쓰고, Claude Code 는 Pro 부터." },
    { scenario: "Claude Code 로 개발한다", winner: "b", reason: "Claude Pro(월 $20)부터 Claude Code 사용량이 포함됩니다." },
    { scenario: "사용량을 아주 많이 쓴다", winner: "both", reason: "ChatGPT Pro 는 $500, Claude 는 $200 까지 있습니다." },
  ],
  detailTable: [
    { label: "운영사", aValue: "OpenAI (미국)", bValue: "Anthropic (미국)" },
    { label: "무료 플랜", aValue: "있음", bValue: "있음 (Opus 제외)" },
    { label: "가장 싼 유료", aValue: "Go 월 $8", bValue: "Pro 월 $20" },
    { label: "상위 플랜", aValue: "Pro $100·$200·$500", bValue: "Max $100·Ultra $200" },
    { label: "무료 컨텍스트", aValue: "27K (Instant)", bValue: "최대 1M (모델별)", bigger: "b" },
    { label: "유료 컨텍스트", aValue: "Plus 256K·Pro 400K", bValue: "최대 1M (최신 모델)", bigger: "b" },
    { label: "이미지 생성", aValue: "무료부터 가능", bValue: "없음 (도표·차트만)", bigger: "a" },
    { label: "코딩 에이전트", aValue: "Codex (무료 제한적)", bValue: "Claude Code (Pro 부터)" },
    { label: "Gmail·드라이브", aValue: "Plus 부터 앱 연결", bValue: "Pro 부터 커넥터 (베타)" },
    { label: "학습 사용 끄기", aValue: "설정에서 가능", bValue: "설정에서 가능" },
  ],
  faq: [
    {
      q: "ChatGPT 랑 Claude 가격 차이 있나요?",
      a: "기본 유료는 둘 다 월 $20 입니다(ChatGPT Plus, Claude Pro). ChatGPT 는 월 $8 Go 가 더 있고, Claude Pro 는 연간 결제 시 월 $17 입니다(2026년 12월 기준).",
    },
    {
      q: "Claude 로 이미지 만들 수 있나요?",
      a: "사진·일러스트는 만들지 않습니다. 도표·차트·인터랙티브 화면은 대화 안에서 만듭니다. 이미지 생성이 필요하면 ChatGPT 가 무료 플랜부터 제공합니다.",
    },
    {
      q: "긴 PDF 는 어느 쪽이 더 많이 들어가나요?",
      a: "Claude 입니다. 최신 모델은 최대 1M 토큰이고, 무료도 모델에 따라 최대 1M 입니다. ChatGPT 는 무료 27K(Instant), Plus 256K·Pro 400K(추론 모델)입니다.",
    },
    {
      q: "ChatGPT Pro 는 얼마인가요?",
      a: "Pro 100·Pro 200·Pro 500 세 단계로 월 $100·$200·$500 입니다. 단계가 높을수록 주간 사용량이 많고, Pro 200 부터 빠른 응답(Ultrafast)을 씁니다.",
    },
    {
      q: "Claude Max 20x 는 없어졌나요?",
      a: "Ultra 로 이름이 바뀌었습니다. 월 $200 이고 Pro 의 주간 사용량 10배입니다. Max 는 월 $100, Pro 의 5배입니다.",
    },
    {
      q: "코딩은 어느 쪽으로 하나요?",
      a: "둘 다 코딩 에이전트가 있습니다. ChatGPT 의 Codex 는 무료 플랜도 데스크톱에서 제한적으로 쓰고, Claude Code 는 Pro(월 $20)부터 씁니다.",
    },
    {
      q: "Gmail·구글 드라이브와 연결되나요?",
      a: "둘 다 유료 플랜에서 됩니다. ChatGPT 는 Plus 부터 Gmail·Google Drive 앱을 연결하고, Claude 는 Pro 부터 Google Workspace 커넥터(베타)를 씁니다.",
    },
    {
      q: "대화가 AI 학습에 쓰이나요?",
      a: "둘 다 끌 수 있습니다. ChatGPT 는 데이터 제어의 '모두를 위한 모델 개선'을 끕니다. Claude 는 학습을 켜 두면 대화를 비식별 상태로 최대 5년 보관합니다.",
    },
  ],
  relatedPicks: [
    { category: "ai", hub: "chatgpt", label: "ChatGPT 자세히" },
    { category: "ai", hub: "claude", label: "Claude 자세히" },
    { category: "ai", hub: "gemini", label: "Gemini" },
    { category: "ai", hub: "claude-code", label: "Claude Code" },
  ],
  relatedChecklists: [
    { slug: "ai-side-income-start", label: "AI 도구로 첫 부수입 시작" },
    { slug: "freelance-first-contract", label: "외주·프리랜서 첫 계약" },
  ],
  relatedKeywords: [
    "ChatGPT vs Claude",
    "ChatGPT Claude 비교",
    "Claude 가격",
    "Claude Pro 가격",
    "ChatGPT Plus 가격",
    "ChatGPT Go",
    "Claude Max Ultra",
    "Claude 이미지 생성",
    "Codex Claude Code 비교",
  ],
  publishedAt: "2026-05-15",
  updatedAt: "2026-12-16",
};

// 도메인 → favicon URL 헬퍼 (구글 favicon 서비스, 128px)
const fav = (domain: string) => `https://www.google.com/s2/favicons?domain=${domain}&sz=128`;

// ===========================================================================
// 2. ChatGPT vs Gemini
// ===========================================================================
const CHATGPT_VS_GEMINI: Comparison = {
  slug: "chatgpt-vs-gemini",
  title: "챗GPT vs 제미나이 (ChatGPT vs Gemini) — 가격·구글 연동",
  metaTitle: "챗GPT vs 제미나이 (ChatGPT vs Gemini) 비교 — 요금·구글 연동",
  shortTitle: "ChatGPT vs Gemini",
  oneLiner: "월 $20 급 가격은 비슷하고, Gmail·Docs 안에서 바로 쓰려면 Gemini 가 맞습니다.",
  headline: "구글 저장공간을 쓰고 있다면 Gemini 구독에 용량이 함께 들어 있습니다.",
  description: "ChatGPT 와 Gemini 차이: 요금(Go $8·Plus $20 vs AI Plus $4.99·Pro $19.99), 구글 앱, 저장공간, 긴 문서 한도, 학생 요금 (2026년 12월).",
  longIntro: [
    "ChatGPT 는 OpenAI, Gemini 는 구글의 AI 챗봇입니다. 미국 요금 기준 ChatGPT 는 Go 월 $8·Plus 월 $20, Gemini 는 AI Plus 월 $4.99·AI Pro 월 $19.99 입니다. 한국 Gemini 요금은 원화로 표시됩니다.",
    "Gemini 유료 플랜에는 구글 저장공간(Plus 400GB, Pro 5TB)이 들어 있고, Gmail·Docs 화면 안에서 바로 씁니다. ChatGPT 는 Plus 부터 Gmail·드라이브를 앱으로 연결해 대화창에서 씁니다.",
  ],
  a: {
    name: "ChatGPT", blurb: "OpenAI 의 AI 챗봇. 이미지 생성 포함.",
    iconUrl: fav("openai.com"), emoji: "💬", pickRef: { category: "ai", hub: "chatgpt" },
    recommendedFor: ["구글 계정 없이 쓰려는 사람", "무료로 코딩 에이전트를 써 볼 사람", "최상위 사용량이 필요한 사람"],
    pros: ["무료 플랜부터 이미지 생성", "Codex 를 무료에서도 제한적 사용", "Plus 부터 Gmail·드라이브 연결", "Pro 는 $100·$200·$500 세 단계"],
    cons: ["구글 저장공간 혜택 없음", "Plus 추론 모델 컨텍스트 256K", "Go 는 광고가 포함될 수 있음"],
  },
  b: {
    name: "Gemini", blurb: "구글의 AI 챗봇. Gmail·Docs 안에서 사용.",
    iconUrl: fav("gemini.google.com"), emoji: "✨", pickRef: { category: "ai", hub: "gemini" },
    recommendedFor: ["Gmail·Docs·드라이브를 매일 쓰는 사람", "구글 저장공간이 모자란 사람", "한국 대학생"],
    pros: ["AI Plus 월 $4.99 부터", "AI Pro 에 저장공간 5TB 포함", "AI Pro 부터 컨텍스트 1M 토큰", "Gmail·Docs 화면 안에서 사용", "대학생 AI Pro 월 7,300원"],
    cons: ["무료는 Gmail 속 Gemini 없음", "기록을 꺼도 약 2개월 보관", "일부 대화는 사람이 검토"],
  },
  scores: [
    { label: "저가 요금", aScore: 7, bScore: 8, note: "ChatGPT Go 월 $8, Google AI Plus 월 $4.99 (미국 요금)" },
    { label: "구글 앱 안 사용", aScore: 4, bScore: 9, note: "Gemini 는 Gmail·Docs 화면 안에서, ChatGPT 는 대화창에서 앱 연결" },
    { label: "유료 긴 문서 입력", aScore: 6, bScore: 9, note: "월 $20 급 기준 ChatGPT Plus 추론 256K, Google AI Pro 1M 토큰" },
    { label: "저장공간 혜택", aScore: 0, bScore: 9, note: "Gemini 는 Plus 400GB·Pro 5TB 포함, ChatGPT 는 없음" },
    { label: "무료 코딩 에이전트", aScore: 7, bScore: 7, note: "Codex·Antigravity 둘 다 무료 플랜에서 제한적으로 사용" },
    { label: "최상위 플랜 폭", aScore: 8, bScore: 6, note: "ChatGPT Pro 는 $500 단계까지, Gemini Ultra 는 $199.99 까지" },
  ],
  pricing: [
    { plan: "무료", aPrice: "Free (컨텍스트 27K)", bPrice: "무료 (컨텍스트 32K)" },
    { plan: "저가 유료", aPrice: "Go 월 $8", bPrice: "AI Plus 월 $4.99 (400GB)", note: "ChatGPT Go 에는 광고가 포함될 수 있습니다." },
    { plan: "기본 유료", aPrice: "Plus 월 $20", bPrice: "AI Pro 월 $19.99 (5TB)" },
    { plan: "상위 플랜", aPrice: "Pro 월 $100·$200·$500", bPrice: "AI Ultra 월 $99.99·$199.99", note: "2026년 12월 확인 기준 미국 요금. 한국 Gemini 는 원화 결제이며 AI Ultra 는 월 119,000원부터입니다." },
  ],
  scenarios: [
    { scenario: "Gmail 답장·Docs 초안을 자주 쓴다", winner: "b", reason: "Gemini 는 Plus 부터 Gmail, Pro 부터 Docs 안에서 씁니다." },
    { scenario: "구글 드라이브 용량이 모자라다", winner: "b", reason: "AI Pro 에 구글 저장공간 5TB 가 들어 있습니다." },
    { scenario: "한국 대학생이다", winner: "b", reason: "Gemini AI Pro 학생 요금이 월 7,300원(최대 4년)입니다." },
    { scenario: "긴 보고서·논문을 통째로 넣는다", winner: "b", reason: "AI Pro 는 1M, ChatGPT Plus 는 256K 토큰입니다." },
    { scenario: "구글 계정 없이 쓰고 싶다", winner: "a", reason: "Gemini 는 구글 계정이 필요하고, ChatGPT 는 이메일로도 가입합니다." },
    { scenario: "사용량을 아주 많이 쓴다", winner: "a", reason: "ChatGPT Pro 는 월 $500 단계까지 있어 고를 폭이 넓습니다." },
  ],
  detailTable: [
    { label: "운영사", aValue: "OpenAI", bValue: "Google" },
    { label: "가장 싼 유료", aValue: "Go 월 $8", bValue: "AI Plus 월 $4.99" },
    { label: "월 $20 급 플랜", aValue: "Plus 월 $20", bValue: "AI Pro 월 $19.99" },
    { label: "상위 플랜", aValue: "Pro $100·$200·$500", bValue: "AI Ultra $99.99·$199.99" },
    { label: "무료 컨텍스트", aValue: "27K (Instant)", bValue: "32K" },
    { label: "유료 컨텍스트", aValue: "Plus 256K·Pro 400K", bValue: "Plus 128K·Pro 1M", bigger: "b" },
    { label: "구글 저장공간", aValue: "없음", bValue: "Plus 400GB·Pro 5TB", bigger: "b" },
    { label: "Gmail·Docs", aValue: "Plus 부터 앱 연결", bValue: "화면 안에서 사용 (유료)", bigger: "b" },
    { label: "이미지 생성", aValue: "무료부터 (한도 있음)", bValue: "Nano Banana 3 (한도 있음)" },
    { label: "한국 표시 통화", aValue: "달러 (US$)", bValue: "원화 (₩)" },
  ],
  faq: [
    { q: "ChatGPT 랑 Gemini 가격 차이 있나요?", a: "월 $20 급은 ChatGPT Plus $20, Google AI Pro $19.99 로 비슷합니다. 저가 플랜은 ChatGPT Go $8, Google AI Plus $4.99 입니다(2026년 12월 기준)." },
    { q: "Gemini Advanced 는 없어졌나요?", a: "이름이 바뀌었습니다. 예전 Gemini Advanced(Google One AI Premium)는 Google AI Pro 가 됐고, 지금 유료 플랜은 AI Plus·Pro·Ultra 입니다." },
    { q: "Gemini 가 Gmail 을 직접 읽나요?", a: "유료 플랜에서 됩니다. AI Plus 부터 Gmail 안에서, AI Pro 부터 Docs·Sheets·드라이브에서도 씁니다. ChatGPT 는 Plus 부터 Gmail 앱을 연결해 대화창에서 씁니다." },
    { q: "Gemini 한국 요금은 원화인가요?", a: "네. 한국 Gemini 요금 페이지는 원화로 표시하고, AI Ultra 는 월 119,000원부터입니다. ChatGPT 한국어 요금 페이지는 달러(US$)로 표시합니다." },
    { q: "대학생 할인 있나요?", a: "Gemini 는 있습니다. 한국 대학생은 AI Pro 를 월 7,300원에 최대 4년 씁니다(학생 인증). AI Plus 12개월 무료는 2026년 12월 31일 신청 마감입니다." },
    { q: "긴 문서는 어느 쪽이 더 많이 들어가나요?", a: "월 $20 급 기준 Google AI Pro 1M 토큰, ChatGPT Plus 256K(추론 모델)입니다. 무료는 Gemini 32K, ChatGPT 27K(Instant)로 비슷합니다." },
    { q: "대화가 AI 학습에 쓰이나요?", a: "끌 수 있습니다. ChatGPT 는 데이터 제어의 '모두를 위한 모델 개선'을 끕니다. Gemini 는 기록을 끄면 학습에 쓰지 않지만 약 2개월은 보관합니다." },
  ],
  relatedPicks: [
    { category: "ai", hub: "chatgpt", label: "ChatGPT 자세히" },
    { category: "ai", hub: "gemini", label: "Gemini 자세히" },
    { category: "ai", hub: "claude", label: "Claude" },
    { category: "ai", hub: "notebooklm", label: "Gemini Notebook (구 NotebookLM)" },
  ],
  relatedChecklists: [{ slug: "ai-side-income-start", label: "AI 도구로 첫 부수입 시작" }],
  relatedKeywords: ["ChatGPT vs Gemini", "ChatGPT Gemini 비교", "Gemini 가격", "Google AI Pro 가격", "Google AI Plus", "ChatGPT Plus 가격", "ChatGPT Go", "Gemini 학생 할인", "Gemini Gmail"],
  publishedAt: "2026-05-15", updatedAt: "2026-12-16",
};

// ===========================================================================
// 3. Claude vs Gemini
// ===========================================================================
const CLAUDE_VS_GEMINI: Comparison = {
  slug: "claude-vs-gemini",
  title: "클로드 vs 제미나이 (Claude vs Gemini) — 가격·긴 문서",
  metaTitle: "클로드 vs 제미나이 (Claude vs Gemini) 비교 — 요금·긴 문서",
  shortTitle: "Claude vs Gemini",
  oneLiner: "Gmail·Docs 안에서 쓰고 이미지도 만들려면 Gemini, 무료로 긴 문서를 넣으려면 Claude.",
  headline: "월 $20 급은 둘 다 1M 토큰이라, 구글 앱을 매일 쓰는지로 고르세요.",
  description: "Claude 와 Gemini 차이: 요금(Pro $20·Max $100 vs AI Plus $4.99·Pro $19.99), 무료 컨텍스트, 이미지 생성, 구글 앱, 저장공간 (2026년 12월).",
  longIntro: [
    "Claude 는 Anthropic, Gemini 는 구글의 AI 챗봇입니다. 미국 요금 기준 Claude Pro 는 월 $20(연간 결제 시 월 $17), Google AI Pro 는 월 $19.99 이고, Gemini 엔 월 $4.99 AI Plus 가 더 있습니다.",
    "유료 최신 모델은 둘 다 최대 1M 토큰을 읽습니다. 무료 컨텍스트는 Claude 최대 1M(모델별), Gemini 32K 입니다. 이미지 생성과 구글 저장공간은 Gemini 에만 있습니다.",
  ],
  a: {
    name: "Claude", blurb: "Anthropic 의 AI 챗봇. 1M 토큰 입력.",
    iconUrl: fav("claude.ai"), emoji: "🧠", pickRef: { category: "ai", hub: "claude" },
    recommendedFor: ["무료로 긴 문서를 넣어 볼 사람", "Claude Code 로 코딩할 개발자", "구글 서비스를 잘 안 쓰는 사람"],
    pros: ["무료도 컨텍스트 최대 1M(모델별)", "Pro 부터 Claude Code 포함", "Max 5배·Ultra 10배 사용량 공개", "대화 안에서 도표·차트 제작"],
    cons: ["사진·일러스트 생성 없음", "구글 저장공간 혜택 없음", "무료는 Opus 모델 사용 불가", "구글 연결은 커넥터(베타)"],
  },
  b: {
    name: "Gemini", blurb: "구글의 AI 챗봇. Gmail·Docs 안에서 사용.",
    iconUrl: fav("gemini.google.com"), emoji: "✨", pickRef: { category: "ai", hub: "gemini" },
    recommendedFor: ["Gmail·Docs·드라이브를 매일 쓰는 사람", "이미지도 함께 만드는 사람", "한국 대학생"],
    pros: ["AI Plus 월 $4.99 부터", "Nano Banana 3 이미지 생성", "AI Pro 에 저장공간 5TB 포함", "Gmail·Docs 화면 안에서 사용", "대학생 AI Pro 월 7,300원"],
    cons: ["무료 컨텍스트 32K 토큰", "무료는 Gmail 속 Gemini 없음", "기록을 꺼도 약 2개월 보관"],
  },
  scores: [
    { label: "무료 긴 문서 입력", aScore: 9, bScore: 4, note: "무료 컨텍스트 Claude 최대 1M(모델별), Gemini 32K 토큰" },
    { label: "유료 긴 문서 입력", aScore: 9, bScore: 9, note: "Claude 유료 최신 모델, Google AI Pro 모두 최대 1M 토큰" },
    { label: "이미지 생성", aScore: 0, bScore: 9, note: "Gemini 는 Nano Banana 3 로 생성, Claude 는 도표·차트만 만듦" },
    { label: "구글 앱 안 사용", aScore: 4, bScore: 9, note: "Gemini 는 Gmail·Docs 화면 안에서, Claude 는 Pro 부터 커넥터(베타)" },
    { label: "저가 요금", aScore: 5, bScore: 8, note: "Claude 유료는 월 $20(연간 $17)부터, Google AI Plus 는 월 $4.99" },
    { label: "저장공간 혜택", aScore: 0, bScore: 9, note: "Gemini 는 Plus 400GB·Pro 5TB 포함, Claude 는 없음" },
  ],
  pricing: [
    { plan: "무료", aPrice: "Free (Sonnet·Haiku 모델)", bPrice: "무료 (컨텍스트 32K)" },
    { plan: "저가 유료", aPrice: "없음", bPrice: "AI Plus 월 $4.99 (400GB)" },
    { plan: "기본 유료", aPrice: "Pro 월 $20 (연간 결제 시 월 $17)", bPrice: "AI Pro 월 $19.99 (5TB)" },
    { plan: "상위 플랜", aPrice: "Max 월 $100 · Ultra 월 $200", bPrice: "AI Ultra 월 $99.99·$199.99", note: "2026년 12월 확인 기준 미국 요금. Claude 표시 가격은 세금 별도. 한국 Gemini 는 원화 결제이며 AI Ultra 는 월 119,000원부터입니다." },
  ],
  scenarios: [
    { scenario: "Gmail·Docs 를 매일 쓴다", winner: "b", reason: "Gemini 는 Plus 부터 Gmail, Pro 부터 Docs 안에서 씁니다." },
    { scenario: "무료로 긴 PDF 를 넣어 본다", winner: "a", reason: "무료 컨텍스트가 Claude 최대 1M, Gemini 32K 토큰입니다." },
    { scenario: "이미지도 같이 만든다", winner: "b", reason: "Gemini 는 이미지를 만들고, Claude 는 사진·그림을 만들지 않습니다." },
    { scenario: "Claude Code 로 개발한다", winner: "a", reason: "Claude Pro(월 $20)부터 Claude Code 사용량이 포함됩니다." },
    { scenario: "한국 대학생이다", winner: "b", reason: "Gemini AI Pro 학생 요금이 월 7,300원(최대 4년)입니다." },
    { scenario: "사용량을 아주 많이 쓴다", winner: "both", reason: "둘 다 월 $200 안팎 최상위 플랜(Ultra)이 있습니다." },
  ],
  detailTable: [
    { label: "운영사", aValue: "Anthropic", bValue: "Google" },
    { label: "가장 싼 유료", aValue: "Pro 월 $20", bValue: "AI Plus 월 $4.99" },
    { label: "월 $20 급 플랜", aValue: "Pro $20 (연간 월 $17)", bValue: "AI Pro 월 $19.99" },
    { label: "최상위 플랜", aValue: "Ultra 월 $200", bValue: "AI Ultra 월 $199.99" },
    { label: "무료 컨텍스트", aValue: "최대 1M (모델별)", bValue: "32K", bigger: "a" },
    { label: "유료 컨텍스트", aValue: "최대 1M (최신 모델)", bValue: "1M (AI Pro 이상)" },
    { label: "이미지 생성", aValue: "없음 (도표·차트만)", bValue: "Nano Banana 3", bigger: "b" },
    { label: "Gmail·Docs", aValue: "Pro 부터 커넥터 (베타)", bValue: "화면 안에서 사용 (유료)", bigger: "b" },
    { label: "구글 저장공간", aValue: "없음", bValue: "Plus 400GB·Pro 5TB", bigger: "b" },
    { label: "코딩 에이전트", aValue: "Claude Code (Pro 부터)", bValue: "Antigravity (무료 제한적)" },
  ],
  faq: [
    { q: "Claude 랑 Gemini 가격 차이 있나요?", a: "월 $20 급은 Claude Pro $20, Google AI Pro $19.99 로 비슷합니다. Gemini 는 월 $4.99 AI Plus 가 더 있고, Claude Pro 는 연간 결제 시 월 $17 입니다." },
    { q: "무료로 긴 문서 넣으면 어느 쪽이 나아요?", a: "Claude 입니다. 무료 컨텍스트가 Claude 는 최대 1M 토큰(모델별), Gemini 는 32K 토큰입니다. Gemini 는 AI Plus 128K, AI Pro 부터 1M 입니다." },
    { q: "Claude 로 이미지 만들 수 있나요?", a: "사진·일러스트는 만들지 않고, 도표·차트·인터랙티브 화면을 대화 안에서 만듭니다. Gemini 는 Nano Banana 3 로 이미지를 만들고 고칩니다(요금제별 한도)." },
    { q: "Claude 도 Gmail·드라이브와 연결되나요?", a: "Pro 부터 Google Workspace 커넥터(베타)로 연결합니다. Gemini 는 AI Plus 부터 Gmail, AI Pro 부터 Docs·Sheets·드라이브 화면 안에서 바로 씁니다." },
    { q: "Claude Ultra 랑 Gemini Ultra 차이는?", a: "Claude 는 Max 월 $100(Pro 의 5배), Ultra 월 $200(Pro 주간 사용량 10배)입니다. Gemini AI Ultra 는 월 $99.99·$199.99 로 AI Pro 의 5배·20배입니다." },
    { q: "대학생 할인 있나요?", a: "Gemini 는 있습니다. 한국 대학생은 AI Pro 를 월 7,300원에 최대 4년 씁니다(학생 인증). AI Plus 12개월 무료는 2026년 12월 31일 신청 마감입니다." },
    { q: "대화가 AI 학습에 쓰이나요?", a: "둘 다 끌 수 있습니다. Claude 는 학습을 켜 두면 비식별 상태로 최대 5년 보관합니다. Gemini 는 기록을 끄면 학습에 쓰지 않지만 약 2개월은 보관합니다." },
  ],
  relatedPicks: [
    { category: "ai", hub: "claude", label: "Claude 자세히" },
    { category: "ai", hub: "gemini", label: "Gemini 자세히" },
    { category: "ai", hub: "claude-code", label: "Claude Code" },
    { category: "ai", hub: "google-antigravity", label: "Google Antigravity" },
  ],
  relatedChecklists: [{ slug: "ai-side-income-start", label: "AI 도구로 첫 부수입 시작" }],
  relatedKeywords: ["Claude vs Gemini", "Claude Gemini 비교", "Claude 가격", "Claude Pro 가격", "Google AI Pro 가격", "Gemini 가격", "Claude Ultra", "Gemini 학생 할인", "긴 문서 AI"],
  publishedAt: "2026-05-15", updatedAt: "2026-12-16",
};

// ===========================================================================
// 4. Midjourney vs DALL-E
// ===========================================================================
const MIDJOURNEY_VS_DALLE: Comparison = {
  slug: "midjourney-vs-dalle",
  title: "미드저니 vs 달리 (Midjourney vs DALL-E) — 요금·무료",
  metaTitle: "미드저니 vs 달리 (Midjourney vs DALL-E) 비교 — ChatGPT 이미지",
  shortTitle: "Midjourney vs DALL-E",
  oneLiner: "DALL-E 는 ChatGPT 이미지로 바뀌어 무료로도 쓰고, Midjourney 는 월 $10부터입니다.",
  headline: "ChatGPT 무료로 먼저 그려 보고, 많이 뽑으려면 Midjourney 를 결제하세요.",
  description: "DALL-E 는 지금 ChatGPT 이미지(GPT Image)로 서비스됩니다. Midjourney 와 요금, 무료 범위, 상업 이용, 대량 생성, 한국어 사용 차이.",
  longIntro: [
    "OpenAI 는 2025년 3월 ChatGPT 기본 이미지 생성기를 DALL·E 3 에서 새 모델로 바꿨습니다. DALL·E 2·3 API 는 2026년 5월 12일 끝났고, ChatGPT 의 DALL·E GPT 도 2026년 8월 30일 빠졌습니다.",
    "지금 ChatGPT 이미지는 무료 플랜에서도 제한 안에서 쓰고, Go 월 $8·Plus 월 $20 이면 더 많이 만듭니다. Midjourney 는 무료 체험 없이 Basic 월 $10부터 결제하는 이미지·영상 전용 서비스입니다.",
  ],
  a: {
    name: "Midjourney", blurb: "이미지·짧은 영상 전용 유료 AI.",
    iconUrl: fav("midjourney.com"), emoji: "🎨", pickRef: { category: "ai", hub: "midjourney" },
    recommendedFor: ["이미지를 한 달에 많이 뽑는 사람", "같은 화풍으로 여러 장 만들 사람", "이미지를 짧은 영상으로 바꿀 사람"],
    pros: ["Standard 부터 이미지 Relax 무제한", "참고 이미지로 화풍 맞추기", "이미지를 짧은 영상으로 변환", "연간 결제 20% 할인"],
    cons: ["무료 체험 없음", "Basic·Standard 는 작품이 공개됨", "화면이 영어", "디즈니 등 영화사 소송 진행 중"],
  },
  b: {
    name: "ChatGPT 이미지 (구 DALL-E)", blurb: "ChatGPT 안에서 쓰는 OpenAI 이미지 생성.",
    iconUrl: fav("openai.com"), emoji: "🖼️", pickRef: { category: "ai", hub: "chatgpt-image" },
    recommendedFor: ["무료로 먼저 써 보려는 사람", "한국어로 대화하며 고칠 사람", "글·검색과 한 구독으로 쓸 사람", "이미 ChatGPT 를 구독 중인 사람"],
    pros: ["무료 플랜에서도 이미지 생성", "대화로 고칠 부분을 요청", "유료 시작가 Go 월 $8", "약관상 생성물 권리는 이용자"],
    cons: ["무료·Go 는 생성 횟수 제한", "한도 숫자를 공개하지 않음", "옛 DALL·E 모델은 종료됨"],
  },
  scores: [
    { label: "무료 사용", aScore: 1, bScore: 8, note: "ChatGPT 는 무료 플랜에서 제한 생성, Midjourney 는 무료 체험 없음" },
    { label: "유료 시작 가격", aScore: 7, bScore: 8, note: "Midjourney Basic 월 $10, ChatGPT Go 월 $8 (2026년 12월 확인)" },
    { label: "대량 생성", aScore: 9, bScore: 5, note: "Midjourney Standard 이상 이미지 Relax 무제한, ChatGPT 는 플랜별 한도" },
    { label: "한국어 사용", aScore: 4, bScore: 9, note: "ChatGPT 는 한국어 화면·대화 지원, Midjourney 화면은 영어" },
    { label: "상업 이용 조건", aScore: 6, bScore: 8, note: "OpenAI 약관은 무료 포함 권리 이전, Midjourney 는 유료만·큰 회사 Pro 이상" },
    { label: "다른 기능 포함", aScore: 3, bScore: 9, note: "ChatGPT 구독에 대화·검색·음성 포함, Midjourney 는 이미지·영상 전용" },
  ],
  pricing: [
    { plan: "무료", aPrice: "없음 (무료 체험 없음)", bPrice: "Free (이미지 생성 제한)" },
    { plan: "가장 싼 유료", aPrice: "Basic 월 $10 (Fast 3.3시간)", bPrice: "Go 월 $8", note: "ChatGPT Go 는 광고가 붙을 수 있습니다." },
    { plan: "많이 쓰는 플랜", aPrice: "Standard 월 $30 (Relax 무제한)", bPrice: "Plus 월 $20" },
    { plan: "상위", aPrice: "Pro $60 · Mega $120 (월)", bPrice: "Pro 월 $100부터", note: "2026년 12월 확인 기준. Midjourney 는 연간 결제 시 20% 할인됩니다." },
  ],
  scenarios: [
    { scenario: "돈 안 들이고 이미지를 만들어 본다", winner: "b", reason: "ChatGPT 무료 플랜에서 제한 횟수 안에서 만듭니다." },
    { scenario: "한국어로 말하며 이미지를 고친다", winner: "b", reason: "ChatGPT 에 고칠 부분을 한국어로 말하면 됩니다." },
    { scenario: "한 달에 이미지를 아주 많이 뽑는다", winner: "a", reason: "Midjourney Standard 이상은 Relax 로 이미지가 무제한입니다." },
    { scenario: "만든 이미지를 짧은 영상으로 만든다", winner: "a", reason: "Midjourney 는 모든 플랜에서 이미지를 영상으로 바꿉니다." },
    { scenario: "글쓰기·검색도 같이 쓸 구독이 필요하다", winner: "b", reason: "ChatGPT 구독 하나에 대화·검색·이미지가 들어 있습니다." },
  ],
  detailTable: [
    { label: "운영사", aValue: "Midjourney, Inc.", bValue: "OpenAI" },
    { label: "지금 이름", aValue: "Midjourney", bValue: "ChatGPT 이미지 (구 DALL·E)" },
    { label: "쓰는 곳", aValue: "midjourney.com 웹사이트", bValue: "ChatGPT 웹·앱" },
    { label: "무료 사용", aValue: "없음", bValue: "있음 (횟수 제한)", bigger: "b" },
    { label: "유료 시작가", aValue: "Basic 월 $10", bValue: "Go 월 $8" },
    { label: "대량 생성", aValue: "Standard 이상 Relax 무제한", bValue: "플랜별 한도 (숫자 비공개)", bigger: "a" },
    { label: "상업 이용", aValue: "유료 구독자 가능", bValue: "약관상 이용자가 권리 보유" },
    { label: "화면 언어", aValue: "영어", bValue: "한국어 지원", bigger: "b" },
  ],
  faq: [
    { q: "DALL-E 지금도 쓸 수 있나요?", a: "그 이름으로는 못 씁니다. ChatGPT 이미지 생성은 2025년 3월 새 모델로 바뀌었고, DALL·E 2·3 API 는 2026년 5월 12일, ChatGPT 의 DALL·E GPT 는 8월 30일 끝났습니다." },
    { q: "Midjourney 랑 DALL-E 가격 차이 있나요?", a: "Midjourney 는 Basic 월 $10부터이고 무료 체험이 없습니다. ChatGPT 이미지는 무료로도 제한 안에서 쓰고, Go 월 $8·Plus 월 $20 이면 더 많이 만듭니다(2026년 12월 확인 기준)." },
    { q: "Midjourney 무료로 쓸 수 있나요?", a: "안 됩니다. 무료 체험이 없어 Basic 월 $10 이상을 결제해야 합니다. 연간 결제는 20% 할인돼 Basic 이 월 $8 입니다." },
    { q: "ChatGPT 무료로 이미지 몇 장 만드나요?", a: "OpenAI 는 숫자를 공개하지 않습니다. 요금 페이지에는 무료가 '제한된 이미지 생성', Go 가 '더 많은 이미지 생성'으로만 나옵니다." },
    { q: "만든 이미지를 상업적으로 써도 되나요?", a: "Midjourney 는 유료 구독자만 되고, 연 매출 100만 달러 넘는 회사는 Pro·Mega 를 써야 합니다. OpenAI 약관은 생성물 권리를 이용자에게 넘깁니다. 유명 캐릭터·상표는 따로 문제가 됩니다." },
    { q: "한국어 프롬프트로 써도 되나요?", a: "ChatGPT 는 한국어로 요청하고 고칠 부분도 한국어로 말하면 됩니다. Midjourney 는 화면이 영어이고, 프롬프트도 영어로 쓰는 경우가 많습니다." },
    { q: "Midjourney 로 영상도 만드나요?", a: "만든 이미지를 짧은 영상으로 바꿉니다. 모든 플랜에서 Fast 모드로 되고, Basic 은 SD 화질만, Standard 부터 HD 가 됩니다." },
    { q: "Discord 없이 Midjourney 쓸 수 있나요?", a: "됩니다. midjourney.com 웹사이트에서 바로 만들고, 가입은 구글·Discord 계정으로 합니다." },
  ],
  relatedPicks: [
    { category: "ai", hub: "midjourney", label: "Midjourney 자세히" },
    { category: "ai", hub: "chatgpt-image", label: "ChatGPT 이미지 자세히" },
  ],
  relatedChecklists: [{ slug: "ai-side-income-start", label: "AI 도구로 첫 부수입 시작" }],
  relatedKeywords: ["Midjourney vs DALL-E", "DALL-E 종료", "DALL-E 지금", "ChatGPT 이미지 생성", "ChatGPT 이미지 무료", "Midjourney 가격", "미드저니 요금", "GPT Image", "AI 이미지 생성 비교"],
  publishedAt: "2026-05-15",
  updatedAt: "2026-12-16",
};

// ===========================================================================
// 5. Cursor vs GitHub Copilot
// ===========================================================================
const CURSOR_VS_COPILOT: Comparison = {
  slug: "cursor-vs-copilot",
  title: "커서 vs 깃허브 코파일럿 (Cursor vs Copilot) — 요금·기능",
  metaTitle: "커서 vs 깃허브 코파일럿 (Cursor·Grok Build vs Copilot) 비교",
  shortTitle: "Cursor(Grok Build) vs Copilot",
  oneLiner: "쓰던 에디터에 붙이려면 Copilot, 전용 AI 에디터를 원하면 Grok Build 입니다.",
  headline: "기존 Cursor Pro 구독은 바꾸지 않으면 외부 모델 포함 그대로 유지됩니다.",
  description: "Cursor(현 Grok Build)와 GitHub Copilot 비교. 요금, 무료 범위, 지원 에디터, Claude·GPT 모델 사용, 클라우드 에이전트 차이.",
  longIntro: [
    "Cursor 는 2026년 11월 30일 Grok Build 로 이름을 바꿨습니다. SpaceX 가 Anysphere 를 인수한 뒤의 변화이고, 에디터와 에이전트 기능은 그대로입니다. GitHub Copilot 은 쓰던 에디터에 확장으로 붙여 씁니다.",
    "새 가입 기준 Grok Build 는 Plus 월 $8, Premium 월 $30 이고 외부 모델은 Premium 이상에서 따로 냅니다. Copilot 은 Pro 월 $10 부터 Claude·GPT 를 고르고, 사용량은 월 AI 크레딧으로 셉니다.",
  ],
  a: {
    name: "Grok Build (구 Cursor)", blurb: "Cursor 가 이름을 바꾼 AI 코드 에디터.",
    iconUrl: fav("cursor.com"), emoji: "🖱️", pickRef: { category: "ai", hub: "cursor" },
    recommendedFor: ["VS Code 대신 AI 에디터를 쓸 사람", "Grok 채팅·X 혜택도 함께 쓸 사람", "기존 Cursor 플랜을 유지할 사람"],
    pros: ["유료 시작가 Plus 월 $8", "VS Code 설정·확장을 가져옴", "Grok 채팅·이미지·X 혜택 포함", "기존 Cursor 플랜은 그대로 유지"],
    cons: ["외부 모델은 Premium 이상·별도 과금", "클라우드 에이전트는 월 $30 부터", "무료 한도 숫자 비공개", "전용 앱을 따로 설치해야 함"],
  },
  b: {
    name: "GitHub Copilot", blurb: "쓰던 에디터에 붙는 AI 코딩 도구.",
    iconUrl: fav("github.com"), emoji: "🐙", pickRef: { category: "ai", hub: "copilot" },
    recommendedFor: ["JetBrains·Xcode 를 쓰는 개발자", "인증된 학생", "GitHub 이슈·PR 로 일하는 팀"],
    pros: ["VS Code·JetBrains·Xcode 등 지원", "Free 자동완성 월 2,000회", "Pro 월 $10 에 클라우드 에이전트", "Pro 부터 Claude·GPT 선택", "학생은 Student 플랜 무료"],
    cons: ["채팅·에이전트는 월 크레딧만큼", "Opus 등 상위 모델은 Pro+ 이상", "무료·학생은 모델 자동 선택"],
  },
  scores: [
    { label: "유료 시작 가격", aScore: 8, bScore: 7, note: "Grok Build Plus 월 $8, Copilot Pro 월 $10 (2026년 12월 확인)" },
    { label: "지원 에디터 폭", aScore: 5, bScore: 9, note: "Grok Build 는 전용 앱·터미널, Copilot 은 VS Code·JetBrains·Xcode 등" },
    { label: "무료 범위 공개", aScore: 4, bScore: 8, note: "Copilot Free 는 자동완성 월 2,000회 공개, Grok Build Free 는 '제한'만 표기" },
    { label: "외부 모델 사용", aScore: 5, bScore: 8, note: "Copilot 은 Pro 부터 크레딧 안에서, Grok Build 는 Premium 이상 API 정가 별도" },
    { label: "클라우드 에이전트", aScore: 5, bScore: 9, note: "클라우드 에이전트·코드 리뷰: Copilot Pro $10, Grok Build Premium $30 부터" },
    { label: "묶음 혜택", aScore: 8, bScore: 4, note: "Grok Build 플랜에 Grok 채팅·이미지·X 혜택 포함, Copilot 은 코딩 도구만" },
  ],
  pricing: [
    { plan: "무료", aPrice: "Free (한도 비공개)", bPrice: "Free (자동완성 월 2,000회)", note: "Grok Build Free 는 외부 모델을 쓸 수 없습니다." },
    { plan: "기본 유료", aPrice: "Plus 월 $8 (자체 모델만)", bPrice: "Pro 월 $10 (월 1,500 크레딧)" },
    { plan: "중간", aPrice: "Premium 월 $30", bPrice: "Pro+ 월 $39 (월 7,000 크레딧)", note: "Grok Build 외부 모델은 Premium 이상에서 API 정가로 따로 냅니다." },
    { plan: "상위", aPrice: "Super 월 $100 · Ultra 월 $200", bPrice: "Max 월 $100 (월 20,000 크레딧)", note: "2026년 12월 확인 기준. Grok Build 가격은 세금 별도. 기존 Cursor Pro $20 등은 바꾸지 않으면 유지됩니다." },
  ],
  scenarios: [
    { scenario: "JetBrains·Xcode 에서 계속 코딩한다", winner: "b", reason: "Copilot 은 JetBrains·Xcode 확장이 있습니다." },
    { scenario: "학생이라 무료로 쓰고 싶다", winner: "b", reason: "인증된 학생은 Copilot Student 플랜을 무료로 씁니다." },
    { scenario: "적은 돈으로 클라우드 에이전트를 쓴다", winner: "b", reason: "Copilot 은 월 $10, Grok Build 는 월 $30 부터입니다." },
    { scenario: "VS Code 대신 AI 에디터로 옮긴다", winner: "a", reason: "Grok Build 는 VS Code 설정·확장을 가져오는 전용 에디터입니다." },
    { scenario: "Grok 채팅·X 혜택도 함께 쓴다", winner: "a", reason: "Grok Build 플랜 하나에 Grok 채팅·X 혜택이 묶여 있습니다." },
    { scenario: "기존 Cursor Pro 를 쓰고 있다", winner: "a", reason: "바꾸지 않으면 외부 모델이 포함된 Pro $20 이 유지됩니다." },
  ],
  detailTable: [
    { label: "운영", aValue: "SpaceX (Anysphere 인수)", bValue: "GitHub (Microsoft)" },
    { label: "이전 이름", aValue: "Cursor (2026.11.30 변경)", bValue: "변경 없음" },
    { label: "쓰는 방식", aValue: "전용 에디터 앱·터미널 앱", bValue: "기존 에디터 확장·CLI" },
    { label: "지원 에디터", aValue: "자체 앱 (VS Code 기반)", bValue: "VS Code·JetBrains·Xcode 등", bigger: "b" },
    { label: "무료 플랜", aValue: "있음 (한도 비공개)", bValue: "자동완성 월 2,000회" },
    { label: "유료 시작가", aValue: "Plus 월 $8", bValue: "Pro 월 $10" },
    { label: "Claude·GPT 모델", aValue: "Premium 이상, API 정가 별도", bValue: "Pro 부터 크레딧 안에서", bigger: "b" },
    { label: "클라우드 에이전트", aValue: "Premium (월 $30) 이상", bValue: "Pro (월 $10) 이상", bigger: "b" },
    { label: "사용량 단위", aValue: "Grok 과 함께 쓰는 주간 풀", bValue: "월 AI 크레딧" },
    { label: "묶음 혜택", aValue: "Grok 채팅·X 혜택", bValue: "없음 (Copilot 만)", bigger: "a" },
  ],
  faq: [
    { q: "Cursor 랑 Copilot 가격 차이 있나요?", a: "유료 시작가는 Grok Build Plus 월 $8, Copilot Pro 월 $10 입니다. 클라우드 에이전트는 Copilot 이 월 $10, Grok Build 가 월 $30 부터입니다(2026년 12월 기준)." },
    { q: "Cursor 가 Grok Build 로 바뀌었나요?", a: "네. SpaceX 가 Cursor 를 만든 Anysphere 를 인수했고, 2026년 11월 30일 이름을 Grok Build 로 바꿨습니다. 에디터·에이전트 기능은 그대로입니다." },
    { q: "Cursor 랑 Copilot 무료로 쓸 수 있나요?", a: "둘 다 됩니다. Copilot Free 는 자동완성 월 2,000회와 제한된 채팅·에이전트를 줍니다. Grok Build Free 는 한도 숫자가 공개되지 않았고 외부 모델은 못 씁니다." },
    { q: "Claude·GPT 모델은 어디서 쓰나요?", a: "Copilot 은 Pro 부터 Claude·GPT 등을 골라 월 크레딧 안에서 씁니다. Grok Build 새 플랜은 Premium 이상에서 API 정가로 따로 내고, Plus 는 자체 모델만 씁니다." },
    { q: "기존 Cursor Pro 구독은 어떻게 되나요?", a: "바꾸지 않으면 Pro $20·Pro+ $60·Ultra $200 플랜이 외부 모델 사용량 포함 그대로 유지됩니다. 새 플랜으로 바꾸면 되돌릴 수 없습니다." },
    { q: "JetBrains 에서도 쓸 수 있나요?", a: "Copilot 은 JetBrains IDE·Visual Studio·Xcode·Neovim·Eclipse·Zed 에서 씁니다. Grok Build 는 VS Code 기반 전용 에디터와 터미널 앱으로 씁니다." },
  ],
  relatedPicks: [
    { category: "ai", hub: "cursor", label: "Grok Build (구 Cursor) 자세히" },
    { category: "ai", hub: "copilot", label: "GitHub Copilot 자세히" },
    { category: "ai", hub: "claude-code", label: "Claude Code 자세히" },
  ],
  relatedChecklists: [{ slug: "ai-side-income-start", label: "AI 도구로 첫 부수입 시작" }],
  relatedKeywords: ["Cursor vs Copilot", "Grok Build vs Copilot", "Cursor Grok Build", "Cursor 가격", "Grok Build 가격", "GitHub Copilot 가격", "Copilot 무료", "AI 코딩 도구 비교"],
  publishedAt: "2026-05-15",
  updatedAt: "2026-12-16",
};

// ===========================================================================
// 6. Suno vs Udio (AI 음악)
// ===========================================================================
const SUNO_VS_UDIO: Comparison = {
  slug: "suno-vs-udio",
  title: "수노 vs 유디오 (Suno vs Udio) — 다운로드·상업 이용",
  metaTitle: "수노 vs 유디오 (Suno vs Udio) 비교 — 다운로드·상업 이용",
  shortTitle: "Suno vs Udio",
  oneLiner: "곡을 내려받아 유튜브 등에 쓰려면 Suno 입니다. Udio 는 지금 다운로드가 막혀 있습니다.",
  headline: "Suno 는 유료 플랜 월 다운로드 한도 안에서 쓸 곡만 골라 받으세요.",
  description: "Suno 와 Udio 비교. Udio 는 2025년 10월부터 다운로드를 막았고, Suno 는 2026년 9월부터 유료 플랜만 내려받습니다. 요금·무료 한도·상업 이용 차이.",
  longIntro: [
    "두 서비스 모두 음반사 소송 뒤 규칙이 바뀌었습니다. Udio 는 Universal 과 합의한 2025년 10월 29일부터 곡 다운로드를 막았고, 약관상 생성곡은 개인·비상업 용도로만 씁니다.",
    "Suno 는 2026년 9월 v6 모델을 내고 규칙을 바꿨습니다. 무료 곡은 듣기·공유만 되고, Pro 월 20곡·Premier 월 60곡 한도 안에서 내려받아 상업적으로 씁니다.",
  ],
  a: {
    name: "Suno", blurb: "가사·장르로 노래를 만드는 AI.",
    iconUrl: fav("suno.com"), emoji: "🎵", pickRef: { category: "ai", hub: "suno" },
    recommendedFor: ["유튜브·릴스에 쓸 곡이 필요한 사람", "곡을 파일로 받아 편집할 사람", "한국어 가사로 노래 만들 사람"],
    pros: ["유료 플랜은 곡 다운로드 가능", "유료 곡은 상업 이용 가능", "무료로 하루 50크레딧", "한국어 가사 입력 가능"],
    cons: ["무료 곡은 내려받을 수 없음", "유료도 월 다운로드 수 제한", "남은 크레딧은 이월 안 됨", "Universal·Sony 소송 진행 중"],
  },
  b: {
    name: "Udio", blurb: "Udio 안에서만 듣는 AI 음악 생성.",
    iconUrl: fav("udio.com"), emoji: "🎶", pickRef: { category: "ai", hub: "udio" },
    recommendedFor: ["만든 곡을 Udio 안에서만 들을 사람", "링크로만 곡을 공유할 사람", "음반사 라이선스 새 서비스를 기다릴 사람"],
    pros: ["무료 하루 10·월 100크레딧", "Standard 7일 무료 체험 1회", "udio.com 링크는 누구나 들음", "Universal·Warner 와 소송 합의"],
    cons: ["오디오·영상·스템 다운로드 불가", "약관상 개인·비상업 용도만", "유튜브·스포티파이 등 게시 금지", "구독료는 환불 안 됨 (약관)", "Sony 소송 진행 중"],
  },
  scores: [
    { label: "곡 다운로드", aScore: 7, bScore: 1, note: "Suno 유료 월 20~120곡, Udio 는 2025년 10월부터 다운로드 불가" },
    { label: "상업 이용", aScore: 7, bScore: 1, note: "Suno 는 유료 플랜에서 받은 곡 상업 이용, Udio 약관은 비상업만" },
    { label: "유료 시작 가격", aScore: 7, bScore: 7, note: "Suno Pro·Udio Standard 모두 월 $10 (2026년 12월 확인)" },
    { label: "음반사 소송", aScore: 5, bScore: 7, note: "Suno 는 Universal·Sony, Udio 는 Sony 와 소송 중 (2026년 12월)" },
  ],
  pricing: [
    { plan: "무료", aPrice: "하루 50크레딧 (다운로드 없음)", bPrice: "하루 10·월 100크레딧" },
    { plan: "기본 유료", aPrice: "Pro 월 $10 (월 20곡 다운로드)", bPrice: "Standard 월 $10 (월 2,400크레딧)", note: "연간 결제 시 Suno Pro 는 월 $8, Udio Standard 는 연 $96 입니다." },
    { plan: "상위", aPrice: "Premier $30 · Platinum $120", bPrice: "Pro 월 $30 (월 6,000크레딧)", note: "2026년 12월 확인 기준. Udio 는 모든 플랜에서 다운로드가 막혀 있습니다. 둘 다 남은 크레딧은 이월되지 않습니다." },
  ],
  scenarios: [
    { scenario: "유튜브 영상 배경음악을 만든다", winner: "a", reason: "Suno 유료 곡은 되고, Udio 약관은 유튜브 게시를 막습니다." },
    { scenario: "곡을 파일로 받아 편집한다", winner: "a", reason: "Udio 는 오디오·스템 다운로드가 막혀 있습니다." },
    { scenario: "광고·판매용 곡이 필요하다", winner: "a", reason: "Suno 는 유료 플랜에서 받은 곡을 상업적으로 씁니다." },
    { scenario: "무료로 만들어 듣기만 한다", winner: "both", reason: "둘 다 무료 플랜이 있고, 무료 곡은 내려받지 못합니다." },
    { scenario: "링크로 친구에게 곡을 들려준다", winner: "both", reason: "Suno 는 공유 기능, Udio 는 udio.com 링크로 공유합니다." },
  ],
  detailTable: [
    { label: "운영사", aValue: "Suno, Inc.", bValue: "Uncharted Labs" },
    { label: "현재 모델", aValue: "v6 계열 (2026년 9월)", bValue: "v1.5 Allegro (전환 기간)" },
    { label: "곡 다운로드", aValue: "유료 월 20~120곡", bValue: "불가 (2025.10.29부터)", bigger: "a" },
    { label: "상업 이용", aValue: "유료 플랜에서 받은 곡", bValue: "불가 (개인·비상업만)", bigger: "a" },
    { label: "무료 플랜", aValue: "하루 50크레딧", bValue: "하루 10·월 100크레딧" },
    { label: "기본 유료", aValue: "Pro 월 $10", bValue: "Standard 월 $10" },
    { label: "상위 플랜", aValue: "Premier $30·Platinum $120", bValue: "Pro 월 $30" },
    { label: "음반사 합의", aValue: "Warner (2025.11)", bValue: "Universal·Warner (2025)" },
    { label: "진행 중 소송", aValue: "Universal·Sony", bValue: "Sony (2건)" },
  ],
  faq: [
    { q: "Udio 다운로드 안 되나요?", a: "안 됩니다. Universal 과 합의한 2025년 10월 29일부터 오디오·영상·스템 다운로드가 막혔습니다. 곡은 Udio 안에서 듣고 udio.com 링크로 공유합니다(2026년 12월 확인 기준)." },
    { q: "Suno 다운로드 제한 있나요?", a: "있습니다. 2026년 9월 3일부터 무료는 다운로드가 없고, Pro 월 20곡·Premier 월 60곡·Platinum 월 120곡입니다. 남은 횟수는 넘어가지 않습니다." },
    { q: "Suno 랑 Udio 가격 차이 있나요?", a: "기본 유료는 Suno Pro, Udio Standard 모두 월 $10 입니다. 상위는 Suno Premier, Udio Pro 가 월 $30 이고, Suno 에는 Platinum 월 $120 도 있습니다." },
    { q: "유튜브 배경음악으로 써도 되나요?", a: "Suno 는 유료 플랜에서 내려받은 곡이면 됩니다. Udio 약관은 생성곡을 유튜브·인스타그램·스포티파이 등에 올리는 것을 금지하고 개인·비상업 용도만 허용합니다." },
    { q: "무료로 어디까지 쓸 수 있나요?", a: "Suno 무료는 하루 50크레딧, Udio 무료는 하루 10·월 100크레딧입니다. Udio 무료는 2분 곡을 하루 3곡까지 만듭니다. 둘 다 무료 곡은 내려받지 못합니다." },
    { q: "AI 음악 소송은 어떻게 됐나요?", a: "Suno 는 Warner 와 합의했고 Universal·Sony 와 소송 중입니다. Udio 는 Universal·Warner 와 합의했고, Sony 는 2026년 7월 두 번째 소송을 냈습니다." },
    { q: "Udio 새 서비스는 언제 나오나요?", a: "Universal·Warner 라이선스로 아티스트 목소리·스타일을 쓰는 새 서비스를 준비한다고 밝혔습니다. 공식 블로그에 출시 공지는 아직 없습니다(2026년 12월 확인 기준)." },
    { q: "Udio 구독 환불 되나요?", a: "약관상 구독료는 환불되지 않습니다. 해지해도 결제한 기간 끝까지 쓰고, 해지는 udio.com/account 에서 합니다." },
  ],
  relatedPicks: [
    { category: "ai", hub: "suno", label: "Suno 자세히" },
    { category: "ai", hub: "udio", label: "Udio 자세히" },
  ],
  relatedKeywords: ["Suno vs Udio", "Udio 다운로드", "Udio 다운로드 안됨", "Suno 다운로드 제한", "Suno 가격", "Udio 가격", "AI 음악 상업 이용", "AI 음원 저작권", "AI 작곡 사이트"],
  publishedAt: "2026-05-15",
  updatedAt: "2026-12-16",
};

// ===========================================================================
// 7. 디딤돌 vs 보금자리 (주담대 정책 금융)
// ===========================================================================
const DIDIMDOL_VS_BOGEUMJARI: Comparison = {
  slug: "didimdol-vs-bogeumjari",
  title: "디딤돌 대출 vs 보금자리론 비교 — 금리·소득·한도 차이",
  metaTitle: "디딤돌 대출 vs 보금자리론 비교 (금리·한도)",
  shortTitle: "디딤돌 vs 보금자리",
  oneLiner: "디딤돌 자격이 되면 금리가 낮은 디딤돌, 소득·집값 기준을 넘으면 보금자리론입니다.",
  headline: "기금e든든에서 디딤돌 조건을 먼저 보고, 안 되면 보금자리론을 보세요.",
  description: "디딤돌 대출과 보금자리론의 금리, 소득·집값 기준, 대출 한도, LTV·DTI, 금리 방식 차이. 2025년 6월 한도 축소와 2026년 12월 금리 반영.",
  longIntro: [
    "디딤돌 대출은 국토교통부 주택도시기금의 무주택 세대주용 구입자금 대출입니다. 부부합산 연소득 6천만 원(생애최초·2자녀 7천만, 신혼 8,500만) 이하, 집값 5억 원(신혼·2자녀 6억) 이하가 대상이고 기본금리는 연 2.85~4.15%입니다.",
    "보금자리론은 한국주택금융공사의 장기 고정금리 대출입니다. 연소득 7천만 원(자녀가 있으면 최대 1억) 이하, 집값 6억 원 이하면 되고 한도는 3억 6천만 원입니다. 2026년 12월 금리는 아낌e 기준 연 5.00~5.30%입니다.",
  ],
  a: {
    name: "디딤돌 대출",
    blurb: "주택도시기금의 무주택 서민 구입자금",
    iconUrl: fav("nhuf.molit.go.kr"),
    emoji: "🏠",
    pickRef: { category: "money", hub: "didim-bottm" },
    recommendedFor: [
      "부부합산 연소득 6천만 원 이하",
      "5억 원 이하 집을 사는 무주택 세대주",
      "신혼·2자녀 이상 가구 (집값 6억 이하)",
    ],
    pros: [
      "기본금리 연 2.85~4.15%",
      "지방 주택은 금리 0.2%p 인하",
      "우대금리 최대 0.5%p (다자녀 0.7%p)",
      "DSR 대신 DTI 60% 적용",
    ],
    cons: [
      "일반 한도 2억 원 (생애최초 2.4억)",
      "순자산 5억 1,100만 원 이하만 가능",
      "수도권 아파트는 방공제로 한도 감소",
      "고정금리를 고르면 0.3%p 가산",
    ],
  },
  b: {
    name: "보금자리론",
    blurb: "주택금융공사의 장기 고정금리 대출",
    iconUrl: fav("hf.go.kr"),
    emoji: "🏘️",
    pickRef: { category: "money", hub: "hf" },
    recommendedFor: [
      "소득이 디딤돌 기준을 넘는 가구",
      "5억~6억 원 집을 사는 사람",
      "최장 50년 고정금리를 원하는 사람",
    ],
    pros: [
      "한도 3.6억 원 (생애최초 4.2억)",
      "소득 7천만 원, 다자녀는 1억까지",
      "만기 10~50년 고정금리",
      "1주택자도 기존 집 처분 조건으로 가능",
    ],
    cons: [
      "금리 연 5.00~5.30% (아낌e 기준)",
      "집값 6억 원 초과면 불가",
      "u·t보금자리론은 금리 0.1%p 높음",
    ],
  },
  scores: [
    { label: "금리", aScore: 9, bScore: 6, note: "디딤돌 연 2.85~4.15%, 보금자리론 연 5.00~5.30%(2026년 12월, 아낌e)" },
    { label: "소득 기준 폭", aScore: 5, bScore: 8, note: "디딤돌 6천만 원(신혼 8,500만), 보금자리론 7천만 원(다자녀 1억) 이하" },
    { label: "대출 한도", aScore: 5, bScore: 8, note: "디딤돌 일반 2억·최대 3.2억, 보금자리론 3.6억·최대 4.2억 원" },
    { label: "집값 기준", aScore: 6, bScore: 8, note: "디딤돌 5억 원(신혼·2자녀 6억), 보금자리론 6억 원 이하" },
    { label: "고정금리 기간", aScore: 6, bScore: 9, note: "보금자리론은 최장 50년 고정, 디딤돌은 고정 선택 시 0.3%p 가산·만기 30년" },
  ],
  pricing: [
    { plan: "기본 금리", aPrice: "연 2.85~4.15%", bPrice: "연 5.00~5.30% (아낌e)", note: "2026년 12월 확인 기준. 디딤돌은 지방 주택 0.2%p 인하, 보금자리론 u·t 방식은 0.1%p 높음" },
    { plan: "최대 우대", aPrice: "0.5%p (다자녀 0.7%p)", bPrice: "1.0%p" },
    { plan: "최대 한도", aPrice: "2억 (신혼·2자녀 3.2억)", bPrice: "3.6억 (생애최초 4.2억)" },
  ],
  scenarios: [
    { scenario: "연소득 6천만 원 이하, 5억 이하 집", winner: "a", reason: "기본금리가 보금자리론보다 낮고 우대금리도 붙음" },
    { scenario: "생애최초 아닌 연소득 6천~7천만 원", winner: "b", reason: "디딤돌 일반 소득 기준 6천만 원을 넘음" },
    { scenario: "5억~6억 원 집 (신혼·2자녀 아님)", winner: "b", reason: "디딤돌은 5억 원 넘는 집을 받지 않음" },
    { scenario: "신혼, 부부합산 8,500만 원 이하", winner: "a", reason: "디딤돌 신혼 기준도 8,500만 원·한도 3.2억 원" },
    { scenario: "서울 아파트, 한도가 더 필요", winner: "b", reason: "디딤돌은 방공제 5,500만 원이 빠지고 한도도 낮음" },
    { scenario: "50년 고정금리로 나눠 갚기", winner: "b", reason: "보금자리론 만기 10~50년, 전 기간 고정금리" },
  ],
  detailTable: [
    { label: "운영", aValue: "국토부 주택도시기금", bValue: "한국주택금융공사" },
    { label: "소득 기준", aValue: "6천만 (신혼 8,500만)", bValue: "7천만 (다자녀 1억)", bigger: "b" },
    { label: "주택 보유", aValue: "세대원 전원 무주택", bValue: "무주택 또는 1주택", bigger: "b" },
    { label: "집값 기준", aValue: "5억 (신혼·2자녀 6억)", bValue: "6억 원 이하", bigger: "b" },
    { label: "최대 한도", aValue: "2억~3.2억 원", bValue: "3.6억~4.2억 원", bigger: "b" },
    { label: "기본 금리", aValue: "연 2.85~4.15%", bValue: "연 5.00~5.30%", bigger: "a" },
    { label: "금리 방식", aValue: "변동 기본, 고정 선택", bValue: "만기까지 고정" },
    { label: "만기", aValue: "10~30년", bValue: "10~50년", bigger: "b" },
    { label: "LTV", aValue: "70% (생애최초 지방 80%)", bValue: "70% (생애최초 지방 80%)" },
    { label: "DTI", aValue: "60%", bValue: "60%" },
  ],
  faq: [
    { q: "디딤돌이랑 보금자리론 금리 차이 얼마나 나나요?", a: "2026년 12월 확인 기준 디딤돌은 연 2.85~4.15%, 보금자리론은 아낌e 기준 연 5.00~5.30%입니다. 디딤돌은 소득·만기별, 보금자리론은 만기별로 금리가 정해집니다." },
    { q: "디딤돌 대출 한도는 얼마인가요?", a: "일반 2억, 생애최초 2.4억, 신혼·2자녀 이상 3.2억 원입니다. 2025년 6월 대책으로 줄었고, 수도권 아파트는 방공제(서울 5,500만 원)만큼 더 빠집니다." },
    { q: "보금자리론은 누가 받을 수 있나요?", a: "부부합산 연소득 7천만 원(신혼 8,500만, 1자녀 9천만, 다자녀 1억) 이하이고 6억 원 이하 집을 사는 무주택자·1주택자입니다. 1주택자는 기존 집 처분 조건이 붙습니다." },
    { q: "디딤돌·보금자리론도 DSR 규제를 받나요?", a: "받지 않습니다. 둘 다 정책대출이라 DSR 대신 DTI 60% 안에서 한도를 정합니다." },
    { q: "디딤돌 순자산 기준은 얼마인가요?", a: "부부합산 순자산 5억 1,100만 원 이하입니다(2026년 기준). 이 금액은 통계청 조사에 맞춰 해마다 바뀝니다." },
    { q: "보금자리론 아낌e, u, t는 뭐가 다른가요?", a: "아낌e는 주택금융공사 누리집에서 직접 신청하는 방식으로 금리가 가장 낮습니다. u(비대면)·t(은행 창구) 방식은 0.1%p 높습니다." },
    { q: "디딤돌 신청은 어디서 하나요?", a: "주택도시기금 '기금e든든'에서 온라인으로 신청하거나 수탁은행 창구에서 신청합니다." },
  ],
  relatedChecklists: [
    { slug: "loan-before-checklist", label: "대출 받기 전 체크리스트" },
    { slug: "jeonse-contract-safety", label: "전세 계약 체크리스트" },
  ],
  relatedKeywords: ["디딤돌 vs 보금자리론", "디딤돌 대출 금리", "디딤돌 대출 한도", "보금자리론 금리", "보금자리론 자격", "아낌e 보금자리론", "디딤돌 방공제", "생애최초 주택구입 대출"],
  publishedAt: "2026-05-15",
  updatedAt: "2026-12-16",
};

// ===========================================================================
// 8. 버팀목 vs 일반 시중 전세대출
// ===========================================================================
const BEOTIMMOK_VS_BANK: Comparison = {
  slug: "beotimmok-vs-bank-jeonse",
  title: "버팀목 전세대출 vs 시중은행 전세대출 비교 — 금리·한도·자격",
  metaTitle: "버팀목 vs 시중은행 전세대출 비교",
  shortTitle: "버팀목 vs 시중은행",
  oneLiner: "소득·보증금 기준에 맞으면 금리가 낮은 버팀목, 넘으면 시중은행 전세대출입니다.",
  headline: "버팀목 한도로 보증금이 모자라면 은행 전세대출 한도와 비교하세요.",
  description: "버팀목 전세자금대출과 시중은행 전세대출의 금리, 소득·자산 기준, 보증금·대출 한도, DSR 차이. 2025년 청년·신혼 한도 축소 반영.",
  longIntro: [
    "버팀목 전세자금대출은 주택도시기금의 무주택 세대주용 전세대출입니다. 부부합산 연소득 5천만 원(신혼 7,500만) 이하, 순자산 3억 4,500만 원 이하가 대상이고 기본금리는 수도권 연 2.5~3.5%, 지방은 0.2%p 낮습니다.",
    "시중은행 전세대출은 보증기관 보증을 받아 은행 돈으로 빌려줍니다. 버팀목 소득·자산 기준이 없고 1주택자도 받을 수 있지만, 2026년 10월 은행 신규 전세대출 평균 금리는 연 4.63%(한국은행)였습니다.",
  ],
  a: {
    name: "버팀목 전세대출",
    blurb: "주택도시기금의 무주택 세대주 전세대출",
    iconUrl: fav("nhuf.molit.go.kr"),
    emoji: "🪜",
    pickRef: { category: "money", hub: "didim-bottm" },
    recommendedFor: [
      "부부합산 연소득 5천만 원 이하",
      "만 19~34세 무주택 청년",
      "보증금 수도권 3억 원 이하 전세",
    ],
    pros: [
      "기본금리 연 2.5~3.5% (수도권)",
      "청년전용 연 2.2~3.3%",
      "지방 주택은 금리 0.2%p 인하",
      "중도상환수수료 없음",
    ],
    cons: [
      "일반 한도 수도권 1.2억·지방 8천만",
      "청년 한도 1.5억 (2025년 축소)",
      "세대원 전원 무주택이어야 함",
      "순자산 3억 4,500만 원 초과면 불가",
    ],
  },
  b: {
    name: "시중은행 전세대출",
    blurb: "보증기관 보증으로 받는 은행 전세대출",
    emoji: "🏦",
    recommendedFor: [
      "소득이 버팀목 기준을 넘는 사람",
      "보증금이 버팀목 기준을 넘는 전세",
      "집이 한 채 있는 세입자",
    ],
    pros: [
      "버팀목 소득·자산 기준 미적용",
      "1주택자도 조건에 따라 가능",
      "인터넷은행 비대면 신청 가능",
    ],
    cons: [
      "평균 금리 연 4.63% (2026년 10월)",
      "은행·신용점수별 금리 차이 큼",
      "1주택자는 수도권 DSR에 이자 반영",
    ],
  },
  scores: [
    { label: "금리", aScore: 9, bScore: 5, note: "버팀목 수도권 연 2.5~3.5%, 은행 신규 평균 연 4.63%(2026년 10월)" },
    { label: "소득·자산 조건", aScore: 4, bScore: 8, note: "버팀목은 소득 5천만·순자산 3억 4,500만 원 이하, 은행은 이 기준 없음" },
    { label: "보증금 기준", aScore: 5, bScore: 8, note: "버팀목 수도권 3억(신혼·2자녀 4억) 이하, 은행은 보증기관 기준" },
    { label: "대출 한도", aScore: 5, bScore: 8, note: "버팀목 일반 수도권 1.2억·청년 1.5억, 은행은 보증기관 한도 안에서 더 큼" },
    { label: "1주택자 이용", aScore: 1, bScore: 7, note: "버팀목은 세대원 전원 무주택, 은행은 1주택자도 가능(수도권 DSR 반영)" },
  ],
  pricing: [
    { plan: "기본 금리", aPrice: "연 2.5~3.5% (수도권)", bPrice: "평균 연 4.63% (10월)", note: "버팀목은 지방 0.2%p 인하. 은행 평균은 한국은행 2026년 10월 신규취급 기준" },
    { plan: "청년 금리", aPrice: "연 2.2~3.3%", bPrice: "은행별 상이" },
    { plan: "최대 한도", aPrice: "수도권 1.2억 (신혼 2.5억)", bPrice: "보증기관·은행별 상이" },
  ],
  scenarios: [
    { scenario: "연소득 5천만 원 이하 무주택 세대주", winner: "a", reason: "버팀목 금리가 은행 평균보다 1%p 이상 낮음" },
    { scenario: "만 19~34세, 보증금 3억 이하", winner: "a", reason: "청년전용 연 2.2~3.3%, 최대 1억 5천만 원" },
    { scenario: "신혼, 부부합산 7,500만 원 이하", winner: "a", reason: "신혼은 보증금 수도권 4억·한도 2억 5천만 원까지" },
    { scenario: "부부합산 소득 7,500만 원 초과", winner: "b", reason: "버팀목 소득 기준을 넘음" },
    { scenario: "수도권 보증금 4억 원 초과", winner: "b", reason: "버팀목 보증금 기준(최대 4억)을 넘음" },
    { scenario: "집이 한 채 있는 세입자", winner: "b", reason: "버팀목은 세대원 전원이 무주택이어야 함" },
  ],
  detailTable: [
    { label: "운영", aValue: "주택도시기금 (수탁은행)", bValue: "각 은행 (보증기관 보증)" },
    { label: "소득 기준", aValue: "5천만 (신혼 7,500만)", bValue: "버팀목 기준 없음", bigger: "b" },
    { label: "순자산 기준", aValue: "3억 4,500만 원 이하", bValue: "버팀목 기준 없음", bigger: "b" },
    { label: "주택 보유", aValue: "세대원 전원 무주택", bValue: "1주택자도 가능", bigger: "b" },
    { label: "보증금 기준", aValue: "수도권 3억·지방 2억", bValue: "보증기관 기준" },
    { label: "일반 한도", aValue: "수도권 1.2억·지방 8천만", bValue: "보증기관·은행별" },
    { label: "금리", aValue: "연 2.5~3.5% (수도권)", bValue: "평균 연 4.63%", bigger: "a" },
    { label: "금리 방식", aValue: "변동 (국토부 고시)", bValue: "은행별 상품" },
    { label: "DSR", aValue: "적용 안 함", bValue: "1주택자 수도권 이자 반영", bigger: "a" },
    { label: "중도상환수수료", aValue: "없음", bValue: "은행별 상이" },
  ],
  faq: [
    { q: "버팀목이랑 은행 전세대출 금리 차이 얼마나 나나요?", a: "버팀목 기본금리는 수도권 연 2.5~3.5%, 지방은 0.2%p 낮습니다. 은행 신규 전세대출 평균은 2026년 10월 연 4.63%(한국은행)라 1%p 이상 차이 납니다." },
    { q: "버팀목 소득·자산 기준은 얼마인가요?", a: "부부합산 연소득 5천만 원(2자녀 이상 6천만, 신혼 7,500만) 이하, 순자산 3억 4,500만 원 이하, 세대원 전원 무주택인 세대주여야 합니다." },
    { q: "청년 버팀목 한도가 줄었나요?", a: "네. 2025년 6월 대책으로 최대 2억에서 1억 5천만 원으로 줄었습니다. 만 25세 미만 단독세대주는 1억 2천만 원입니다." },
    { q: "신혼부부 버팀목은 조건이 다른가요?", a: "부부합산 연소득 7,500만 원 이하까지 되고, 보증금은 수도권 4억·지방 3억, 한도는 수도권 2억 5천만·지방 1억 6천만 원입니다." },
    { q: "1주택자 전세대출도 DSR이 적용되나요?", a: "1주택자가 수도권·규제지역에서 받는 은행 전세대출은 2025년 10월 29일부터 이자 상환액이 DSR에 들어갑니다. 버팀목은 무주택 세대주만 받을 수 있습니다." },
    { q: "버팀목 중도상환수수료가 있나요?", a: "없습니다. 다만 2년마다 연장할 때 처음 대출금의 10% 이상을 갚지 않으면 금리가 가산될 수 있습니다." },
    { q: "버팀목은 어디서 신청하나요?", a: "주택도시기금 수탁은행 창구·앱이나 주택도시기금 '기금e든든'에서 신청합니다." },
  ],
  relatedChecklists: [
    { slug: "jeonse-contract-safety", label: "전세 계약 체크리스트" },
    { slug: "loan-before-checklist", label: "대출 받기 전 체크리스트" },
  ],
  relatedKeywords: ["버팀목 vs 시중은행 전세대출", "버팀목 전세대출 금리", "청년 버팀목 한도", "신혼부부 버팀목", "전세대출 금리 비교", "전세대출 DSR", "버팀목 소득 기준", "정책 전세대출"],
  publishedAt: "2026-05-15",
  updatedAt: "2026-12-16",
};

// ===========================================================================
// 9. 청년 주택드림 vs 일반 청약통장
// ===========================================================================
const YOUTH_DREAM_VS_GENERAL: Comparison = {
  slug: "youth-housing-dream-vs-general-subscription",
  title: "청년주택드림 vs 일반 청약통장 비교 — 금리·비과세·가입 조건",
  metaTitle: "청년주택드림 vs 일반 청약통장 비교",
  shortTitle: "청년드림 vs 일반",
  oneLiner: "만 19~34세 무주택·연소득 7천만 원 이하면 최고 연 4.5%인 청년주택드림이 유리합니다.",
  headline: "일반 청약통장이 있다면 해지하지 말고 청년주택드림으로 전환하세요.",
  description: "청년주택드림 청약통장과 일반 주택청약종합저축의 금리, 가입 조건, 비과세·소득공제, 납입 한도, 연계 대출 차이. 2026년 10월 소득 기준 완화 반영.",
  longIntro: [
    "청년주택드림 청약통장은 만 19~34세 무주택 청년용 주택청약종합저축입니다. 국토교통부가 2026년 10월 가입 소득 기준을 연 5천만 원에서 7천만 원 이하로 넓혔습니다. 청약 자격은 일반 통장과 같고 금리·세제 혜택이 더 붙습니다.",
    "일반 통장 금리는 가입기간별 연 2.3~3.1%입니다. 청년주택드림은 2년 이상 유지하면 납입원금 5천만 원까지 최고 연 4.5%를 받습니다. 당첨되면 분양가 80%까지 최저 연 2.2%인 청년주택드림대출도 쓸 수 있습니다.",
  ],
  a: {
    name: "청년주택드림 청약통장",
    blurb: "만 19~34세 무주택 청년 우대 청약통장",
    iconUrl: fav("nhuf.molit.go.kr"),
    emoji: "🌟",
    recommendedFor: [
      "만 19~34세 무주택 청년",
      "직전 연도 소득 7천만 원 이하",
      "일반 청약통장을 가진 청년",
    ],
    pros: [
      "최고 연 4.5%, 일반보다 1.4%p 높음",
      "월 최대 100만 원 납입",
      "이자 500만 원 비과세 (소득 요건)",
      "당첨 시 청년주택드림대출 연계",
    ],
    cons: [
      "우대금리는 2년 이상 유지해야 붙음",
      "우대 대상 원금은 5천만 원까지",
      "비과세는 총급여 3,600만 원 이하만",
      "우대금리는 무주택 기간에만 적용",
    ],
  },
  b: {
    name: "주택청약종합저축 (일반)",
    blurb: "나이·소득 제한 없는 일반 청약통장",
    iconUrl: fav("nhuf.molit.go.kr"),
    emoji: "🏦",
    recommendedFor: [
      "만 35세 이상",
      "소득 7천만 원 초과 또는 유주택자",
      "자녀 명의로 미리 만들 통장",
    ],
    pros: [
      "나이·소득 제한 없이 1인 1계좌",
      "2년 이상 유지 시 연 3.1%",
      "청약 자격·인정 회차는 청년드림과 같음",
    ],
    cons: [
      "청년주택드림보다 금리 최대 1.4%p 낮음",
      "이자 비과세 없음",
      "월 납입 최대 50만 원",
    ],
  },
  scores: [
    { label: "금리", aScore: 9, bScore: 6, note: "청년주택드림 최고 연 4.5%, 일반 최고 연 3.1%(2년 이상)" },
    { label: "세금 혜택", aScore: 8, bScore: 5, note: "소득공제 최대 120만 원은 같고, 이자 비과세는 청년주택드림만(소득 요건)" },
    { label: "가입 조건 폭", aScore: 4, bScore: 10, note: "청년주택드림은 만 19~34세·무주택·소득 7천만 원 이하, 일반은 제한 없음" },
    { label: "월 납입 한도", aScore: 9, bScore: 6, note: "청년주택드림 월 100만 원, 일반 월 50만 원까지" },
    { label: "청약 자격", aScore: 10, bScore: 10, note: "청약 순위와 국민주택 회차당 인정액(25만 원)은 두 통장이 같음" },
  ],
  pricing: [
    { plan: "금리", aPrice: "최고 연 4.5%", bPrice: "연 2.3~3.1%", note: "2026년 12월 확인 기준. 청년주택드림 우대는 2년 이상 유지 시 원금 5천만 원까지" },
    { plan: "이자 비과세", aPrice: "500만 원까지 (소득 요건)", bPrice: "없음" },
    { plan: "소득공제", aPrice: "연 300만 원의 40%", bPrice: "연 300만 원의 40%" },
    { plan: "월 납입 한도", aPrice: "100만 원", bPrice: "50만 원" },
  ],
  scenarios: [
    { scenario: "만 19~34세, 소득 7천만 원 이하", winner: "a", reason: "청약 자격은 같고 금리가 최대 1.4%p 높음" },
    { scenario: "일반 통장을 가진 만 34세 이하", winner: "a", reason: "전환해도 기존 가입기간·납입 회차가 이어짐" },
    { scenario: "만 35세 이상", winner: "b", reason: "청년주택드림은 만 34세까지만 가입" },
    { scenario: "연소득 7천만 원 초과", winner: "b", reason: "청년주택드림 가입 소득 기준을 넘음" },
    { scenario: "총급여 3,600만 원 이하 세대주", winner: "a", reason: "이자 500만 원 비과세까지 받을 수 있음" },
    { scenario: "분양 당첨 후 대출이 필요한 청년", winner: "a", reason: "1년·1천만 원 이상 납입 시 분양가 80% 대출" },
  ],
  detailTable: [
    { label: "운영", aValue: "주택도시기금", bValue: "주택도시기금" },
    { label: "가입 나이", aValue: "만 19~34세", bValue: "제한 없음", bigger: "b" },
    { label: "소득 기준", aValue: "연 7천만 원 이하", bValue: "없음", bigger: "b" },
    { label: "주택 기준", aValue: "무주택", bValue: "없음", bigger: "b" },
    { label: "금리", aValue: "최고 연 4.5%", bValue: "연 2.3~3.1%", bigger: "a" },
    { label: "우대 조건", aValue: "2년 이상, 원금 5천만 원", bValue: "없음" },
    { label: "이자 비과세", aValue: "500만 원 (소득 요건)", bValue: "없음", bigger: "a" },
    { label: "소득공제", aValue: "연 300만 원의 40%", bValue: "연 300만 원의 40%" },
    { label: "월 납입", aValue: "2만~100만 원", bValue: "2만~50만 원", bigger: "a" },
    { label: "연계 대출", aValue: "청년주택드림대출", bValue: "없음", bigger: "a" },
  ],
  faq: [
    { q: "청년주택드림 청약통장 금리는 몇 %인가요?", a: "2년 이상 유지하면 납입원금 5천만 원까지 최고 연 4.5%입니다. 일반 통장 최고 3.1%보다 1.4%p 높고, 우대금리는 가입 후 10년 안 무주택 기간에만 붙습니다." },
    { q: "연봉 6천만 원인데 가입할 수 있나요?", a: "가능합니다. 국토교통부가 2026년 10월 가입 소득 기준을 연 5천만 원에서 7천만 원 이하로 넓혔습니다. 직전 연도 근로·사업·기타 신고소득으로 봅니다." },
    { q: "이자 비과세는 누구나 받나요?", a: "아닙니다. 무주택 세대주(또는 배우자)이면서 총급여 3,600만 원(종합소득 2,600만 원) 이하여야 하고 2년 이상 유지해야 합니다. 한도는 이자 500만 원입니다." },
    { q: "일반 청약통장에서 전환하면 손해 없나요?", a: "기존 가입기간·납입 회차·금액은 이어집니다. 다만 옮겨 온 원금에는 우대금리가 붙지 않고, 당첨된 적 있는 통장은 전환할 수 없습니다." },
    { q: "만 35세가 되면 우대금리가 끊기나요?", a: "나이는 가입할 때만 봅니다. 가입 후 10년 안 무주택 기간에는 우대금리가 붙고, 집을 사면 산 해의 전년도 말까지만 적용됩니다." },
    { q: "청년주택드림대출 조건은 무엇인가요?", a: "통장에 1년 이상 가입해 1천만 원 이상 넣고 분양주택에 당첨되면 받습니다. 분양가 80%까지 최저 연 2.2%이고, 소득은 미혼 7천만·기혼 1억 원 이하입니다." },
    { q: "청약통장 소득공제는 얼마까지 되나요?", a: "두 통장이 같습니다. 총급여 7천만 원 이하 무주택 세대주가 연 300만 원까지 낸 돈의 40%, 최대 120만 원을 소득공제받습니다." },
  ],
  relatedChecklists: [{ slug: "housing-subscription-account", label: "청약통장 가입·전환 체크리스트" }],
  relatedKeywords: ["청년주택드림 청약통장", "청년주택드림 금리", "청년주택드림 소득 기준", "청약통장 전환", "청약통장 비과세", "청약통장 소득공제", "청년주택드림대출", "주택청약종합저축 금리"],
  publishedAt: "2026-05-15",
  updatedAt: "2026-12-16",
};

// ===========================================================================
// 10. 노란우산공제 vs IRP
// ===========================================================================
const NORANUMBRELLA_VS_IRP: Comparison = {
  slug: "noranumbrella-vs-irp",
  title: "노란우산공제 vs IRP 비교 — 공제 한도·세액공제율·해지 세금",
  metaTitle: "노란우산공제 vs IRP 비교",
  shortTitle: "노란우산 vs IRP",
  oneLiner: "노란우산은 최대 600만 원 소득공제, IRP는 연금저축 합산 900만 원에 13.2~16.5% 세액공제.",
  headline: "사업자는 둘 다 받을 수 있고, 소득이 높을수록 노란우산 한도가 줄어듭니다.",
  description: "노란우산공제와 IRP의 공제 한도, 세액공제율, 중도 해지 세금, 대출·인출 조건, 가입 대상 차이. 사업소득금액별 노란우산 한도표 포함.",
  longIntro: [
    "노란우산공제는 중소기업중앙회가 운영하는 소기업·소상공인 대표자용 공제입니다. 낸 돈을 소득금액에서 빼 주는 소득공제이며, 한도는 사업소득금액에 따라 연 200만~600만 원입니다(2025년 납입분부터).",
    "IRP는 근로자와 자영업자가 가입하는 개인형 퇴직연금 계좌입니다. 연금저축과 합쳐 연 900만 원까지 납입액의 13.2% 또는 16.5%를 세금에서 빼 줍니다. 두 공제는 근거 법이 달라 함께 받을 수 있습니다.",
  ],
  a: {
    name: "노란우산공제",
    blurb: "소기업·소상공인 대표자의 소득공제 적립",
    iconUrl: fav("kbiz.or.kr"),
    emoji: "☂️",
    recommendedFor: [
      "사업소득금액 6천만 원 이하 사장님",
      "폐업 때 쓸 목돈이 필요한 자영업자",
      "사업 사실이 확인되는 프리랜서",
    ],
    pros: [
      "소득공제 연 최대 600만 원",
      "기준이율 3.4% 연복리(2026년 4분기)",
      "해약환급금 90% 안에서 대출",
      "공제금 압류 금지",
    ],
    cons: [
      "사업소득 1억 원 초과면 한도 200만 원",
      "임의 해지 시 기타소득세 16.5%",
      "부동산임대업 소득은 공제 제외",
    ],
  },
  b: {
    name: "IRP (개인형 퇴직연금)",
    blurb: "연금저축 합산 900만 원 세액공제 계좌",
    emoji: "💰",
    recommendedFor: [
      "근로소득자·자영업자 모두",
      "55세 이후 연금으로 받을 돈",
      "예금·펀드·ETF를 직접 고를 사람",
    ],
    pros: [
      "세액공제율 13.2~16.5%",
      "연금저축 합산 연 900만 원까지 공제",
      "예금·TDF·ETF·펀드 중 선택",
      "근로자·자영업자 모두 가입",
    ],
    cons: [
      "중도인출은 주택구입·요양 등 법정 사유만",
      "중도 해지 시 기타소득세 16.5%",
      "위험자산은 적립금의 70%까지",
    ],
  },
  scores: [
    { label: "공제 한도 금액", aScore: 7, bScore: 9, note: "노란우산 소득공제 최대 600만 원, IRP 세액공제 대상 900만 원(연금저축 합산)" },
    { label: "고소득자 절세액", aScore: 5, bScore: 8, note: "사업소득 1억 원 초과 시 노란우산 77만~99만 원, IRP 최대 118.8만 원(13.2%)" },
    { label: "급할 때 돈 쓰기", aScore: 8, bScore: 4, note: "노란우산은 해약환급금 90% 안에서 대출, IRP는 법정 사유에만 중도인출" },
    { label: "가입 대상 폭", aScore: 5, bScore: 9, note: "노란우산은 소기업·소상공인 대표·프리랜서, IRP는 소득 있는 근로자·자영업자" },
    { label: "운용 선택 폭", aScore: 3, bScore: 9, note: "노란우산은 기준이율로 적립, IRP는 예금·TDF·ETF·펀드 중 선택(위험자산 70%까지)" },
  ],
  pricing: [
    { plan: "공제 방식", aPrice: "소득공제", bPrice: "세액공제 13.2~16.5%" },
    { plan: "연 공제 한도", aPrice: "200만~600만 원 (소득별)", bPrice: "900만 원 (연금저축 합산)" },
    { plan: "중도 해지 세금", aPrice: "기타소득세 16.5%", bPrice: "기타소득세 16.5%" },
  ],
  scenarios: [
    { scenario: "사업소득금액 4천만 원 이하 사장님", winner: "both", reason: "노란우산 600만 원 소득공제에 IRP 세액공제를 더할 수 있음" },
    { scenario: "사업소득금액 1억 원 초과", winner: "b", reason: "노란우산 한도가 200만 원으로 줄어듦" },
    { scenario: "근로소득만 있는 직장인", winner: "b", reason: "노란우산은 소기업·소상공인 대표자가 가입 대상" },
    { scenario: "폐업 대비 목돈과 급전이 필요", winner: "a", reason: "폐업 공제금과 해약환급금 90% 대출이 있음" },
    { scenario: "펀드·ETF로 노후 자금 운용", winner: "b", reason: "IRP는 예금·TDF·ETF·펀드 중 직접 고름" },
  ],
  detailTable: [
    { label: "운영", aValue: "중소기업중앙회 (중기부 감독)", bValue: "은행·증권사·보험사" },
    { label: "가입 대상", aValue: "소기업·소상공인 대표자", bValue: "소득 있는 근로자·자영업자", bigger: "b" },
    { label: "공제 방식", aValue: "소득공제", bValue: "세액공제 13.2~16.5%" },
    { label: "한도 (4천만 이하)", aValue: "600만 원", bValue: "900만 원 (연금저축 합산)" },
    { label: "한도 (1억 초과)", aValue: "200만 원", bValue: "900만 원 (연금저축 합산)", bigger: "b" },
    { label: "적립·운용", aValue: "기준이율 3.4% 연복리", bValue: "예금·TDF·ETF·펀드" },
    { label: "급할 때", aValue: "해약환급금 90% 안에서 대출", bValue: "법정 사유만 중도인출", bigger: "a" },
    { label: "중도 해지 세금", aValue: "기타소득세 16.5%", bValue: "기타소득세 16.5%" },
    { label: "받을 때 세금", aValue: "퇴직소득세 (폐업 등 공제금)", bValue: "연금 수령 시 연금소득세" },
  ],
  faq: [
    { q: "노란우산과 IRP 둘 다 공제받을 수 있나요?", a: "받을 수 있습니다. 노란우산은 조세특례제한법의 소득공제, IRP는 소득세법의 세액공제라 근거가 달라 함께 적용됩니다." },
    { q: "노란우산 소득공제 한도는 얼마인가요?", a: "사업소득금액 4천만 원 이하 600만, 4천만~6천만 원 500만, 6천만~1억 원 400만, 1억 원 초과 200만 원입니다(2025년 납입분부터)." },
    { q: "IRP 세액공제율은 몇 %인가요?", a: "종합소득금액 4,500만 원(근로소득만 있으면 총급여 5,500만 원) 이하 16.5%, 넘으면 13.2%입니다. 지방소득세 포함이며 연금저축과 합쳐 900만 원까지입니다." },
    { q: "중간에 해지하면 세금은 얼마인가요?", a: "둘 다 기타소득세 16.5%입니다. 노란우산은 소득공제받은 부금과 이자에, IRP는 세액공제받은 납입금과 운용수익에 붙습니다." },
    { q: "직장인도 노란우산에 가입할 수 있나요?", a: "근로소득만 있으면 대상이 아닙니다. 소기업·소상공인 대표자와 사업 사실이 확인되는 프리랜서가 대상입니다. 법인 대표는 총급여 8천만 원 이하일 때 공제됩니다." },
    { q: "노란우산에서 급하게 돈을 빼려면?", a: "해지하지 않고 공제계약대출을 씁니다. (해약환급금 − 원천징수 예상세액)의 90%까지 빌리며 일반대출 금리는 4.1%입니다(2026년 12월 확인 기준)." },
    { q: "2027년에 IRP 공제율이 바뀌나요?", a: "정부는 2026년 8월 세제개편안에서 15~34세 청년의 퇴직연금계좌 공제율을 소득과 관계없이 15%로 하는 안을 냈습니다. 시행 여부는 국세청 안내로 확인하세요." },
  ],
  relatedChecklists: [{ slug: "business-registration-30day", label: "사업자등록 후 30일 체크리스트" }],
  relatedKeywords: ["노란우산 IRP 비교", "노란우산 소득공제 한도", "IRP 세액공제율", "노란우산 해지 세금", "IRP 중도인출", "노란우산 대출", "사업자 절세", "프리랜서 절세"],
  publishedAt: "2026-05-15",
  updatedAt: "2026-12-16",
};

// ===========================================================================
// 11. 간이과세 vs 일반과세
// ===========================================================================
const SIMPLE_VS_GENERAL_TAX: Comparison = {
  slug: "simple-vs-general-tax",
  title: "간이과세자 vs 일반과세자 비교 — 기준 금액·세율·세금계산서",
  metaTitle: "간이과세 vs 일반과세 비교",
  shortTitle: "간이 vs 일반",
  oneLiner: "연 매출 1억 400만 원 미만·소비자 상대면 간이, 매입 환급·세금계산서가 중요하면 일반입니다.",
  headline: "창업 초기 인테리어·설비 매입이 크면 일반과세 환급액부터 계산하세요.",
  description: "간이과세자와 일반과세자의 기준 금액(연 1억 400만 원), 실제 세율 1.5~4%, 세금계산서 발급, 매입세액 공제·환급, 신고 횟수, 과세유형 전환 차이.",
  longIntro: [
    "간이과세자는 직전 연도 매출(공급대가)이 1억 400만 원 미만인 개인사업자입니다. 매출에 업종별 부가가치율(15~40%)과 10%를 곱해 세금을 내므로 실제 세율은 매출의 1.5~4%이고, 연 매출 4,800만 원 미만이면 납부가 면제됩니다.",
    "일반과세자는 매출세액(10%)에서 매입세액을 빼고 내며, 매입이 더 많으면 환급받습니다. 간이과세자는 매입액의 0.5%만 빼고 환급이 없습니다. 부동산임대업·과세유흥장소의 간이 기준은 4,800만 원입니다.",
  ],
  a: {
    name: "간이과세자",
    blurb: "연 매출 1억 400만 원 미만 개인사업자",
    iconUrl: fav("hometax.go.kr"),
    emoji: "🟢",
    recommendedFor: [
      "연 매출 1억 400만 원 미만 예상",
      "소비자 상대 음식점·소매업",
      "매입·설비 투자가 적은 업종",
    ],
    pros: [
      "실제 세율 매출의 1.5~4%",
      "연 매출 4,800만 원 미만은 납부 면제",
      "확정신고 연 1회 (1월)",
    ],
    cons: [
      "매입세액은 매입액의 0.5%만 공제",
      "부가세 환급을 받을 수 없음",
      "4,800만 원 미만이면 세금계산서 불가",
      "도매업·전문직 등은 적용 불가",
    ],
  },
  b: {
    name: "일반과세자",
    blurb: "매입세액 공제·환급이 되는 과세 유형",
    iconUrl: fav("hometax.go.kr"),
    emoji: "🔵",
    recommendedFor: [
      "거래처가 세금계산서를 요구하는 B2B",
      "창업 초기 설비·인테리어 매입이 큰 사업",
      "연 매출 1억 400만 원 이상",
    ],
    pros: [
      "매입세액 전액 공제",
      "매입이 많으면 부가세 환급",
      "세금계산서 발급 제한 없음",
    ],
    cons: [
      "매출세액은 공급가액의 10%",
      "확정신고 연 2회 (1·7월)",
      "개인은 4·10월 예정고지 납부",
    ],
  },
  scores: [
    { label: "매출 대비 세금", aScore: 9, bScore: 5, note: "간이는 매출의 1.5~4%, 일반은 매출세액 10%에서 매입세액 차감" },
    { label: "매입 공제·환급", aScore: 3, bScore: 10, note: "간이는 매입액의 0.5%만 공제·환급 없음, 일반은 전액 공제·환급" },
    { label: "세금계산서 발급", aScore: 5, bScore: 10, note: "간이는 직전 연도 매출 4,800만 원 이상만 발급, 일반은 모두 발급" },
    { label: "신고 횟수", aScore: 9, bScore: 6, note: "간이는 1월 확정신고 1회, 일반은 1·7월 확정신고에 4·10월 예정고지" },
    { label: "적용 범위", aScore: 4, bScore: 10, note: "간이는 매출 1억 400만 원 미만·일부 업종 배제, 일반은 제한 없음" },
  ],
  pricing: [
    { plan: "세금 계산", aPrice: "매출 × 부가가치율 × 10%", bPrice: "매출세액 − 매입세액" },
    { plan: "실제 세율", aPrice: "매출의 1.5~4%", bPrice: "공급가액의 10% − 매입세액" },
    { plan: "매입 공제", aPrice: "매입액(공급대가)의 0.5%", bPrice: "매입세액 전액" },
    { plan: "납부 면제", aPrice: "연 매출 4,800만 원 미만", bPrice: "없음" },
  ],
  scenarios: [
    { scenario: "소비자 상대 음식점, 연 매출 8천만", winner: "a", reason: "음식점 부가가치율 15%라 세금이 매출의 1.5%" },
    { scenario: "거래처가 사업자인 B2B", winner: "b", reason: "간이 매출 4,800만 원 미만은 세금계산서를 못 끊음" },
    { scenario: "창업 때 인테리어·설비를 크게 삼", winner: "b", reason: "매입세액이 매출세액보다 많으면 환급받음" },
    { scenario: "직전 연도 매출 1억 400만 원 이상", winner: "b", reason: "다음 해 7월 1일부터 일반과세자로 바뀜" },
    { scenario: "연 매출 4,800만 원 미만 부업", winner: "a", reason: "부가세 납부 의무가 면제됨" },
    { scenario: "도매업·변호사 등 배제 업종", winner: "b", reason: "매출과 관계없이 간이과세를 받을 수 없음" },
  ],
  detailTable: [
    { label: "기준 금액", aValue: "연 1억 400만 원 미만", bValue: "제한 없음" },
    { label: "임대·유흥업", aValue: "연 4,800만 원 미만", bValue: "제한 없음" },
    { label: "세금 계산", aValue: "매출×업종률×10%", bValue: "매출세액−매입세액" },
    { label: "부가가치율", aValue: "업종별 15~40%", bValue: "해당 없음" },
    { label: "매입세액 공제", aValue: "매입액의 0.5%", bValue: "전액", bigger: "b" },
    { label: "환급", aValue: "불가", bValue: "가능", bigger: "b" },
    { label: "세금계산서", aValue: "4,800만 원 이상만 발급", bValue: "발급", bigger: "b" },
    { label: "납부 면제", aValue: "연 4,800만 원 미만", bValue: "없음", bigger: "a" },
    { label: "확정신고", aValue: "연 1회 (1월)", bValue: "연 2회 (1·7월)", bigger: "a" },
    { label: "중간 납부", aValue: "7월 예정부과", bValue: "4·10월 예정고지 (개인)" },
  ],
  faq: [
    { q: "간이과세자 기준 금액은 얼마인가요?", a: "직전 연도 매출(공급대가) 1억 400만 원 미만인 개인사업자입니다. 2024년 7월 1일 8천만 원에서 올랐고, 부동산임대업·과세유흥장소는 4,800만 원 미만입니다." },
    { q: "간이과세자 부가세율은 몇 %인가요?", a: "매출에 업종별 부가가치율과 10%를 곱합니다. 소매·음식점 15%, 제조 20%, 숙박 25%, 건설·운수·정보통신 30%, 부동산임대 등 40%라 매출의 1.5~4%입니다." },
    { q: "간이과세자도 세금계산서를 발급할 수 있나요?", a: "직전 연도 매출이 4,800만 원 이상인 간이과세자는 발급해야 합니다. 4,800만 원 미만이거나 신규 간이과세자는 영수증만 발급합니다." },
    { q: "간이에서 일반으로 언제 바뀌나요?", a: "1년 매출이 1억 400만 원 이상이면 다음 해 7월 1일부터 일반과세자가 됩니다. 일반과세자 매출이 기준 미만으로 줄면 같은 시점에 간이로 바뀝니다." },
    { q: "간이로 바뀌기 싫으면 어떻게 하나요?", a: "간이과세 포기신고를 하면 일반과세가 적용됩니다. 포기 후 3년간은 간이를 받을 수 없지만, 매출 4,800만~1억 400만 원이면 재적용 신고가 가능합니다." },
    { q: "신규 사업자는 어떻게 정해지나요?", a: "사업자등록 때 예상 매출이 1억 400만 원 미만이고 배제 업종이 아니면 간이과세 적용을 신청할 수 있습니다. 신청하지 않으면 일반과세자입니다." },
    { q: "2027년에 간이과세 기준이 바뀌나요?", a: "2026년 12월 확인 기준 시행이 확정된 변경은 없습니다. 1억 400만 원은 시행령으로 올릴 수 있는 최대치라 더 올리려면 법 개정이 필요합니다." },
  ],
  relatedChecklists: [
    { slug: "business-registration-30day", label: "사업자등록 후 30일 체크리스트" },
    { slug: "freelance-first-contract", label: "외주·프리랜서 첫 계약" },
  ],
  relatedKeywords: ["간이과세 일반과세 차이", "간이과세자 기준 1억 400만원", "간이과세자 부가세율", "간이과세자 세금계산서", "간이과세 포기", "일반과세자 부가세 환급", "업종별 부가가치율", "과세유형 전환"],
  publishedAt: "2026-05-15",
  updatedAt: "2026-12-16",
};

// ===========================================================================
// 12. 업비트 vs 빗썸
// ===========================================================================
const UPBIT_VS_BITHUMB: Comparison = {
  slug: "upbit-vs-bithumb",
  title: "업비트 vs 빗썸 비교 — 수수료·종목 수·은행 차이",
  metaTitle: "업비트 vs 빗썸 비교",
  shortTitle: "업비트 vs 빗썸",
  oneLiner: "거래량은 업비트, 원화마켓 종목 수는 빗썸이 많고 수수료는 쿠폰 등록 여부로 갈립니다.",
  headline: "빗썸은 수수료 쿠폰을 등록해야 0.04%, 안 하면 0.25%입니다.",
  description: "업비트와 빗썸 비교. 거래대금 점유율, 원화마켓 종목 수, 수수료와 쿠폰 조건, 입출금 은행, API 수수료, 해킹·오지급 사고와 금융정보분석원 제재 차이.",
  longIntro: [
    "업비트와 빗썸은 금융정보분석원에 신고한 국내 1·2위 코인 거래소입니다. 2026년 8월 평균 거래대금 점유율은 업비트 68.11%, 빗썸 28.95%였습니다.",
    "원화마켓 종목은 빗썸 488개, 업비트 306개입니다(2026년 12월 16일). 수수료는 업비트 0.05%, 빗썸 기본 0.25%·쿠폰 등록 시 0.04%입니다. 은행은 업비트 케이뱅크, 빗썸 KB국민은행입니다.",
  ],
  a: {
    name: "업비트", blurb: "두나무 운영. 거래대금 1위, 케이뱅크.",
    iconUrl: fav("upbit.com"), emoji: "🟦", pickRef: { category: "coin", hub: "upbit" },
    recommendedFor: ["케이뱅크 계좌가 있는 사람", "거래가 많은 곳에서 사고팔 사람", "쿠폰 없이 0.05%로 거래할 사람"],
    pros: ["2026년 8월 점유율 68.11%", "원화마켓 일반 주문 0.05%", "시세 API 무료 (초당 10회)"],
    cons: ["원화 입출금은 케이뱅크만", "원화마켓 306개로 빗썸보다 적음", "2025년 11월 445억 원 해킹", "FIU 과태료 352억 원 (2025.11)"],
  },
  b: {
    name: "빗썸", blurb: "빗썸코리아 운영. 종목 488개, KB국민은행.",
    iconUrl: fav("bithumb.com"), emoji: "🟥", pickRef: { category: "coin", hub: "bithumb" },
    recommendedFor: ["KB국민은행 계좌가 있는 사람", "업비트에 없는 종목을 찾는 사람", "API 로 자동 주문하는 사람"],
    pros: ["원화마켓 488개", "쿠폰 등록 시 수수료 0.04%", "API 주문 수수료 0% (2026.8~)"],
    cons: ["쿠폰 미등록 시 수수료 0.25%", "2026년 2월 비트코인 오지급 사고", "FIU 과태료 368억 원 (2026.3)"],
  },
  scores: [
    { label: "거래량", aScore: 10, bScore: 7, note: "2026년 8월 평균 거래대금 점유율 업비트 68.11%, 빗썸 28.95%." },
    { label: "원화마켓 종목 수", aScore: 6, bScore: 10, note: "2026년 12월 16일 공개 API 기준 업비트 306개, 빗썸 488개." },
    { label: "거래 수수료", aScore: 8, bScore: 8, note: "업비트 0.05%. 빗썸은 쿠폰 등록 시 0.04%, 미등록 시 0.25%." },
    { label: "API 주문 수수료", aScore: 7, bScore: 10, note: "업비트 0.05%. 빗썸은 2026년 8월 21일부터 0%(일부 종목 제외)." },
  ],
  pricing: [
    { plan: "원화마켓 수수료", aPrice: "0.05% (일반 주문)", bPrice: "0.25% / 쿠폰 등록 시 0.04%", note: "빗썸 쿠폰은 앱에서 직접 등록합니다. 2026년 12월 확인 기준." },
    { plan: "API 주문 수수료", aPrice: "0.05%", bPrice: "0% (2026.8.21~, 일부 제외)" },
    { plan: "원화 입출금 은행", aPrice: "케이뱅크", bPrice: "KB국민은행 (2025.3.24~)" },
  ],
  scenarios: [
    { scenario: "케이뱅크 계좌만 있다", winner: "a", reason: "업비트 원화 입출금은 케이뱅크 계좌로만 됩니다." },
    { scenario: "KB국민은행 계좌만 있다", winner: "b", reason: "빗썸은 2025년 3월부터 KB국민은행 계좌를 씁니다." },
    { scenario: "업비트에 없는 종목을 사고 싶다", winner: "b", reason: "원화마켓 종목이 빗썸 488개, 업비트 306개입니다." },
    { scenario: "쿠폰 신경 안 쓰고 거래하고 싶다", winner: "a", reason: "업비트는 0.05%, 빗썸은 쿠폰 미등록 시 0.25%입니다." },
    { scenario: "API 로 자동 주문을 돌린다", winner: "b", reason: "빗썸은 2026년 8월 21일부터 API 주문 수수료가 0%입니다." },
    { scenario: "거래가 많은 곳에서 사고팔고 싶다", winner: "a", reason: "2026년 8월 거래대금 점유율이 업비트 68.11%입니다." },
  ],
  detailTable: [
    { label: "운영사", aValue: "두나무", bValue: "빗썸코리아" },
    { label: "거래대금 점유율", aValue: "68.11% (2026년 8월)", bValue: "28.95% (2026년 8월)", bigger: "a" },
    { label: "원화마켓 종목", aValue: "306개", bValue: "488개", bigger: "b" },
    { label: "원화마켓 수수료", aValue: "0.05%", bValue: "0.25% (쿠폰 시 0.04%)" },
    { label: "API 주문 수수료", aValue: "0.05%", bValue: "0% (일부 제외)", bigger: "b" },
    { label: "입출금 은행", aValue: "케이뱅크", bValue: "KB국민은행" },
    { label: "최근 사고", aValue: "2025.11 해킹 445억 원", bValue: "2026.2 BTC 62만 개 오지급" },
    { label: "FIU 제재", aValue: "과태료 352억·정지 3개월", bValue: "과태료 368억·정지 6개월" },
    { label: "정지 처분 현황", aValue: "1심 취소, FIU 항소", bValue: "집행정지 (2026.4)" },
  ],
  faq: [
    { q: "업비트랑 빗썸 수수료 차이 있나요?", a: "업비트 원화마켓 일반 주문은 0.05%입니다. 빗썸은 기본 0.25%이고 상시 지급 쿠폰을 등록하면 0.04%입니다. 빗썸을 쓴다면 쿠폰 등록부터 확인하세요." },
    { q: "업비트와 빗썸은 어느 은행 계좌가 필요한가요?", a: "업비트는 케이뱅크, 빗썸은 2025년 3월 24일부터 KB국민은행입니다. 연결한 은행 계좌로만 원화 입출금이 됩니다." },
    { q: "코인 종류는 어디가 많나요?", a: "빗썸입니다. 2026년 12월 16일 공개 API 기준 원화마켓 종목은 빗썸 488개, 업비트 306개입니다." },
    { q: "업비트·빗썸에 사고가 있었나요?", a: "업비트는 2025년 11월 솔라나 계열 코인 약 445억 원어치가 해킹됐고 회원 피해 보전을 밝혔습니다. 빗썸은 2026년 2월 비트코인 62만 개를 잘못 지급했다가 대부분 회수했습니다." },
    { q: "업비트·빗썸 제재는 어떻게 됐나요?", a: "FIU 는 업비트에 과태료 352억 원·영업 일부정지 3개월, 빗썸에 368억 원·6개월을 매겼습니다. 업비트 정지는 2026년 4월 1심에서 취소됐고(FIU 항소), 빗썸 정지는 집행정지로 멈췄습니다." },
    { q: "둘 다 가입해도 되나요?", a: "됩니다. 각각 지정 은행 계좌(케이뱅크·KB국민은행)가 필요합니다. 두 곳 모두 금융정보분석원 신고 거래소이고 예치금은 분리 보관됩니다." },
  ],
  relatedPicks: [
    { category: "coin", hub: "upbit", label: "업비트 자세히" },
    { category: "coin", hub: "bithumb", label: "빗썸 자세히" },
  ],
  relatedKeywords: ["업비트 빗썸 비교", "업비트 빗썸 수수료", "빗썸 수수료 쿠폰", "업비트 케이뱅크", "빗썸 KB국민은행", "코인 거래소 점유율", "빗썸 상장 코인 수", "국내 코인 거래소 비교"],
  publishedAt: "2026-05-15",
  updatedAt: "2026-12-16",
};

// ===========================================================================
// 13. 업비트 vs 코인원
// ===========================================================================
const UPBIT_VS_COINONE: Comparison = {
  slug: "upbit-vs-coinone",
  title: "업비트 vs 코인원 비교 — 수수료·거래량·은행 차이",
  metaTitle: "업비트 vs 코인원 비교",
  shortTitle: "업비트 vs 코인원",
  oneLiner: "거래량은 업비트가 훨씬 크고, 수수료는 바우처로 0%인 코인원이 낮습니다.",
  headline: "코인원 0%는 30일짜리 바우처를 발급받아야 적용됩니다.",
  description: "업비트와 코인원 비교. 거래대금 점유율, 원화마켓 종목 수, 수수료(코인원 0% 바우처 조건), 입출금 은행, 비트코인 스테이킹, 금융정보분석원 제재 차이.",
  longIntro: [
    "업비트와 코인원은 금융정보분석원에 신고한 국내 코인 거래소입니다. 2026년 8월 평균 거래대금 점유율은 업비트 68.11%, 코인원 2.39%로 차이가 큽니다.",
    "수수료는 업비트 원화마켓 0.05%, 코인원은 2026년 8월 26일부터 바우처 발급 시 0%입니다. 원화마켓 종목은 코인원 338개, 업비트 306개입니다(2026년 12월 16일). 은행은 업비트 케이뱅크, 코인원 카카오뱅크입니다.",
  ],
  a: {
    name: "업비트", blurb: "두나무 운영. 거래대금 1위, 케이뱅크.",
    iconUrl: fav("upbit.com"), emoji: "🟦", pickRef: { category: "coin", hub: "upbit" },
    recommendedFor: ["케이뱅크 계좌가 있는 사람", "거래가 많은 곳에서 사고팔 사람", "바우처 없이 바로 거래할 사람"],
    pros: ["2026년 8월 점유율 68.11%", "원화마켓 일반 주문 0.05%", "시세 API 무료 (초당 10회)"],
    cons: ["원화 입출금은 케이뱅크만", "수수료 0%인 코인원보다 비쌈", "2025년 11월 445억 원 해킹"],
  },
  b: {
    name: "코인원", blurb: "2014년 설립. 카카오뱅크, 수수료 0%.",
    iconUrl: fav("coinone.co.kr"), emoji: "🟧",
    recommendedFor: ["카카오뱅크 계좌가 있는 사람", "수수료를 아끼려는 사람", "비트코인 스테이킹을 해 볼 사람"],
    pros: ["바우처 발급 시 수수료 0%", "원화마켓 338개", "국내 첫 비트코인 스테이킹 (2025.8)"],
    cons: ["2026년 8월 점유율 2.39%", "0%는 30일마다 바우처 재발급", "FIU 과태료 52억 원 (2026.4)"],
  },
  scores: [
    { label: "거래량", aScore: 10, bScore: 3, note: "2026년 8월 평균 거래대금 점유율 업비트 68.11%, 코인원 2.39%." },
    { label: "거래 수수료", aScore: 7, bScore: 10, note: "업비트 0.05%. 코인원은 2026년 8월 26일부터 바우처 발급 시 0%." },
    { label: "원화마켓 종목 수", aScore: 9, bScore: 10, note: "2026년 12월 16일 공개 API 기준 업비트 306개, 코인원 338개." },
    { label: "API 주문 수수료", aScore: 7, bScore: 10, note: "업비트 0.05%. 코인원은 2026년 8월 21일부터 오픈 API 주문 0%." },
  ],
  pricing: [
    { plan: "원화마켓 수수료", aPrice: "0.05% (일반 주문)", bPrice: "0% (바우처 발급 시)", note: "코인원 0%는 2026년 8월 26일부터 '별도 공지 시까지'. 바우처는 30일마다 다시 받습니다." },
    { plan: "API 주문 수수료", aPrice: "0.05%", bPrice: "0% (2026.8.21~)" },
    { plan: "원화 입출금 은행", aPrice: "케이뱅크", bPrice: "카카오뱅크" },
  ],
  scenarios: [
    { scenario: "케이뱅크 계좌만 있다", winner: "a", reason: "업비트 원화 입출금은 케이뱅크 계좌로만 됩니다." },
    { scenario: "카카오뱅크 계좌만 있다", winner: "b", reason: "코인원 원화 입출금은 카카오뱅크 계좌로 합니다." },
    { scenario: "수수료를 최대한 아끼고 싶다", winner: "b", reason: "코인원은 바우처를 받으면 원화마켓 수수료가 0%입니다." },
    { scenario: "거래가 많은 곳에서 사고팔고 싶다", winner: "a", reason: "2026년 8월 거래대금 점유율이 업비트 68.11%, 코인원 2.39%." },
    { scenario: "비트코인을 맡기고 보상받고 싶다", winner: "b", reason: "코인원 자유형 스테이킹은 맡긴 중에도 거래·출금이 됩니다." },
  ],
  detailTable: [
    { label: "운영사", aValue: "두나무", bValue: "코인원" },
    { label: "거래대금 점유율", aValue: "68.11% (2026년 8월)", bValue: "2.39% (2026년 8월)", bigger: "a" },
    { label: "원화마켓 종목", aValue: "306개", bValue: "338개", bigger: "b" },
    { label: "원화마켓 수수료", aValue: "0.05%", bValue: "0% (바우처 발급 시)", bigger: "b" },
    { label: "입출금 은행", aValue: "케이뱅크", bValue: "카카오뱅크" },
    { label: "FIU 제재", aValue: "과태료 352억·정지 3개월", bValue: "과태료 52억·정지 3개월" },
    { label: "정지 처분 현황", aValue: "1심 취소, FIU 항소", bValue: "집행정지 (2026.5)" },
  ],
  faq: [
    { q: "업비트랑 코인원 수수료 차이 있나요?", a: "업비트 원화마켓 일반 주문은 0.05%입니다. 코인원은 2026년 8월 26일부터 웹·앱에서 30일짜리 바우처를 받으면 전 종목 0%이고, 횟수 제한 없이 다시 받을 수 있습니다." },
    { q: "코인원 수수료 0%는 언제까지인가요?", a: "종료일 없이 '별도 공지 시까지'로 발표됐습니다. 2026년 10월 말 보도까지 시행 중이었으니 거래 전 코인원 공지를 확인하세요." },
    { q: "코인원은 어느 은행 계좌가 필요한가요?", a: "카카오뱅크입니다. 2026년 8월 실명계좌 계약을 1년 연장했다고 보도됐습니다. 업비트는 케이뱅크입니다." },
    { q: "코인원 비트코인 스테이킹은 어떤 건가요?", a: "2025년 8월 29일 출시한 국내 첫 비트코인 스테이킹입니다. 바빌론 기반이고 보상은 비트코인이 아닌 BABY 토큰입니다. 원금 보장 상품이 아닙니다." },
    { q: "코인원이 받은 제재는 무엇인가요?", a: "FIU 는 2026년 4월 미신고 해외 사업자와의 거래, 고객확인 의무 위반 등으로 과태료 52억 원과 영업 일부정지 3개월을 매겼습니다. 법원이 5월 29일 집행정지를 받아들였습니다." },
    { q: "거래량이 적으면 뭐가 불리한가요?", a: "호가가 얇은 종목은 큰 주문을 넣으면 원하는 가격보다 불리하게 체결될 수 있습니다. 주문 전에 호가창의 물량을 확인하세요." },
  ],
  relatedPicks: [
    { category: "coin", hub: "upbit", label: "업비트 자세히" },
  ],
  relatedKeywords: ["업비트 코인원 비교", "코인원 수수료 0%", "코인원 바우처", "코인원 카카오뱅크", "코인원 비트코인 스테이킹", "코인 거래소 점유율", "업비트 수수료", "국내 코인 거래소 비교"],
  publishedAt: "2026-05-15",
  updatedAt: "2026-12-16",
};

// ===========================================================================
// 14. 코빗 vs 코인원
// ===========================================================================
const KORBIT_VS_COINONE: Comparison = {
  slug: "korbit-vs-coinone",
  title: "디지털엑스(구 코빗) vs 코인원 비교 — 수수료 0%·은행 차이",
  metaTitle: "디지털엑스(구 코빗) vs 코인원 비교",
  shortTitle: "디지털엑스(구 코빗) vs 코인원",
  oneLiner: "둘 다 원화마켓 수수료 0%이고, 신한은행이면 디지털엑스, 카카오뱅크면 코인원입니다.",
  headline: "디지털엑스는 신청 없이 0%, 코인원은 30일 바우처를 받아야 0%입니다.",
  description: "디지털엑스(구 코빗)와 코인원 비교. 수수료 0% 조건과 기간, 입출금 은행, 거래대금 점유율, 스테이킹, 금융정보분석원 제재 차이.",
  longIntro: [
    "코빗은 2026년 미래에셋컨설팅이 인수해 9월 16일 '디지털엑스'로 이름을 바꿨습니다. 코인원은 2014년 문을 연 거래소입니다. 2026년 8월 평균 거래대금 점유율은 코인원 2.39%, 코빗 0.52%였습니다.",
    "두 곳 모두 원화마켓 수수료가 0%입니다. 디지털엑스는 2026년 8월 24일부터 1년간 신청 없이, 코인원은 8월 26일부터 30일짜리 바우처를 받아야 적용됩니다. 은행은 디지털엑스 신한은행, 코인원 카카오뱅크입니다.",
  ],
  a: {
    name: "디지털엑스 (구 코빗)", blurb: "옛 코빗. 미래에셋 계열, 신한은행.",
    iconUrl: fav("korbit.co.kr"), emoji: "🟪", pickRef: { category: "coin", hub: "korbit" },
    recommendedFor: ["신한은행 계좌가 있는 사람", "신청 없이 수수료 0%를 쓸 사람", "ETH·SOL 등 스테이킹을 할 사람"],
    pros: ["2027년 8월까지 수수료 0%, 신청 불필요", "미래에셋컨설팅이 지분 97.15% 보유", "보상을 매주 주는 스테이킹"],
    cons: ["2026년 8월 점유율 0.52%", "원화 입출금은 신한은행만", "FIU 기관경고·과태료 27.3억 원"],
  },
  b: {
    name: "코인원", blurb: "2014년 설립. 카카오뱅크, 수수료 0%.",
    iconUrl: fav("coinone.co.kr"), emoji: "🟧",
    recommendedFor: ["카카오뱅크 계좌가 있는 사람", "비트코인 스테이킹을 해 볼 사람", "API 로 자동 주문하는 사람"],
    pros: ["바우처 발급 시 수수료 0%", "원화마켓 338개 (2026.12.16)", "국내 첫 비트코인 스테이킹 (2025.8)"],
    cons: ["0%는 30일마다 바우처 재발급", "0% 종료일 미정 (별도 공지 시까지)", "FIU 과태료 52억 원 (2026.4)"],
  },
  scores: [
    { label: "거래량", aScore: 3, bScore: 5, note: "2026년 8월 평균 거래대금 점유율 코빗 0.52%, 코인원 2.39%." },
    { label: "수수료 0% 조건", aScore: 10, bScore: 8, note: "디지털엑스는 신청 없이 1년 확정, 코인원은 30일 바우처 재발급·종료일 미정." },
    { label: "스테이킹", aScore: 8, bScore: 8, note: "디지털엑스는 ETH·SOL·ADA·TRX·DOT, 코인원은 비트코인 자유형 스테이킹." },
  ],
  pricing: [
    { plan: "원화마켓 수수료", aPrice: "0% (2026.8.24부터 1년)", bPrice: "0% (바우처 발급 시)", note: "디지털엑스는 신청 없이 적용됩니다. 코인원 바우처는 30일짜리이고 횟수 제한 없이 다시 받습니다." },
    { plan: "0% 적용 기간", aPrice: "2027년 8월 23일까지", bPrice: "별도 공지 시까지" },
    { plan: "원화 입출금 은행", aPrice: "신한은행", bPrice: "카카오뱅크" },
  ],
  scenarios: [
    { scenario: "신한은행 계좌만 있다", winner: "a", reason: "디지털엑스 원화 입출금은 신한은행 계좌로만 됩니다." },
    { scenario: "카카오뱅크 계좌만 있다", winner: "b", reason: "코인원 원화 입출금은 카카오뱅크 계좌로 합니다." },
    { scenario: "바우처 챙기지 않고 0%로 쓰고 싶다", winner: "a", reason: "디지털엑스는 2027년 8월까지 신청 없이 0%입니다." },
    { scenario: "비트코인을 맡기고 보상받고 싶다", winner: "b", reason: "코인원은 2025년 8월 비트코인 자유형 스테이킹을 냈습니다." },
    { scenario: "조금이라도 거래가 많은 곳이 좋다", winner: "b", reason: "2026년 8월 점유율이 코인원 2.39%, 코빗 0.52%입니다." },
  ],
  detailTable: [
    { label: "설립", aValue: "2013년 (국내 첫 거래소)", bValue: "2014년" },
    { label: "거래대금 점유율", aValue: "0.52% (2026년 8월)", bValue: "2.39% (2026년 8월)", bigger: "b" },
    { label: "원화마켓 수수료", aValue: "0% (신청 불필요)", bValue: "0% (30일 바우처)" },
    { label: "0% 기간", aValue: "2027년 8월 23일까지", bValue: "별도 공지 시까지" },
    { label: "입출금 은행", aValue: "신한은행", bValue: "카카오뱅크" },
    { label: "스테이킹", aValue: "ETH·SOL·ADA·TRX·DOT", bValue: "비트코인 자유형 등" },
    { label: "FIU 제재", aValue: "기관경고·과태료 27.3억", bValue: "과태료 52억·정지 3개월" },
  ],
  faq: [
    { q: "코빗이랑 코인원 수수료 차이 있나요?", a: "둘 다 원화마켓 0%입니다. 디지털엑스(구 코빗)는 2026년 8월 24일부터 1년간 신청 없이, 코인원은 8월 26일부터 30일짜리 바우처를 받으면 0%이고 종료일은 미정입니다." },
    { q: "코빗이 디지털엑스로 바뀐 건가요?", a: "네. 미래에셋컨설팅이 2026년 지분 97.15%를 가진 최대주주가 됐고, 9월 16일 서비스 이름·주소가 디지털엑스로 바뀌었습니다. 자산·거래 내역은 그대로입니다." },
    { q: "어느 은행 계좌가 필요한가요?", a: "디지털엑스는 신한은행, 코인원은 카카오뱅크입니다. 연결한 은행 계좌로만 원화 입출금이 됩니다." },
    { q: "스테이킹은 어떻게 다른가요?", a: "디지털엑스는 2026년 3월 기준 ETH·SOL·ADA·TRX·DOT 를 지원하고 보상을 매주 줍니다. 코인원은 비트코인 자유형 스테이킹(보상 BABY 토큰)이 있습니다. 둘 다 원금 보장이 아닙니다." },
    { q: "두 거래소가 받은 제재는?", a: "FIU 는 2025년 12월 코빗에 기관경고와 과태료 27.3억 원, 2026년 4월 코인원에 과태료 52억 원과 영업 일부정지 3개월을 결정했습니다. 코인원 정지는 집행정지로 멈췄습니다." },
    { q: "점유율이 낮은 거래소를 써도 괜찮나요?", a: "두 곳 모두 금융정보분석원 신고 거래소이고 예치금은 분리 보관됩니다. 다만 거래가 적은 종목은 호가가 얇아 큰 주문이 불리한 가격에 체결될 수 있습니다." },
  ],
  relatedPicks: [
    { category: "coin", hub: "korbit", label: "디지털엑스(구 코빗) 자세히" },
  ],
  relatedKeywords: ["코빗 코인원 비교", "디지털엑스 코인원", "디지털엑스 수수료", "코인원 수수료 0%", "코빗 신한은행", "코인원 카카오뱅크", "코인 수수료 무료 거래소", "국내 코인 거래소 비교"],
  publishedAt: "2026-05-15",
  updatedAt: "2026-12-16",
};

// ===========================================================================
// 15. 호갱노노 vs 직방
// ===========================================================================
const HOGANGNONO_VS_ZIGBANG: Comparison = {
  slug: "hogangnono-vs-zigbang",
  title: "호갱노노 vs 직방 비교 — 아파트 단지 정보·원룸 매물 차이",
  metaTitle: "호갱노노 vs 직방 비교",
  shortTitle: "호갱노노 vs 직방",
  oneLiner: "아파트 단지를 고를 땐 호갱노노, 원룸·단기임대를 구할 땐 직방이 맞습니다.",
  headline: "같은 회사 앱이라 집을 내놓으면 두 앱에 함께 뜹니다.",
  description: "호갱노노와 직방 비교. 직방이 2018년 호갱노노를 인수한 관계, 매물 종류, 단기임대, 학군·입주민 이야기, 헛걸음보상제·지킴진단, 이용료 차이.",
  longIntro: [
    "직방이 2018년 4월 호갱노노 경영권을 인수했고, 두 앱은 따로 운영됩니다. 한쪽에 집을 내놓으면 다른 앱에도 함께 노출되고, AI중개사는 두 앱 데이터를 함께 씁니다.",
    "호갱노노는 아파트 실거래가와 입주민 이야기, 학군·학원가 같은 단지 정보가 중심입니다. 직방은 원룸·투룸부터 아파트, 1주~3개월 단기임대까지 매물 찾기가 중심입니다.",
  ],
  a: {
    name: "호갱노노", blurb: "아파트 실거래가·단지 정보 앱.",
    iconUrl: fav("hogangnono.com"), emoji: "📊", pickRef: { category: "realestate", hub: "hogangnono" },
    recommendedFor: ["아파트 단지를 비교하는 사람", "학군·학원가를 보는 학부모", "입주민 후기가 궁금한 사람"],
    pros: ["입주민 이야기(층간소음·주차)", "초등학교 도보거리·학원비", "용적률·갭·전세가율 필터", "App Store 평점 4.6"],
    cons: ["실거래가는 신고 뒤 반영돼 늦음", "입주민 후기는 개인 의견", "매물 가격은 호가"],
  },
  b: {
    name: "직방", blurb: "원룸~아파트·단기임대 매물 앱.",
    iconUrl: fav("zigbang.com"), emoji: "🔑", pickRef: { category: "realestate", hub: "zigbang" },
    recommendedFor: ["원룸·오피스텔 전월세를 찾는 사람", "1주~3개월 머물 집이 필요한 사람", "계약 전 위험을 점검할 사람"],
    pros: ["1주~3개월 단기임대", "헛걸음보상제(원룸·오피스텔·빌라)", "지킴진단 리포트", "VR홈투어"],
    cons: ["헛걸음보상제는 아파트 제외", "아파트 단지 정보는 호갱노노가 자세함", "App Store 평점 4.2"],
  },
  scores: [
    { label: "아파트 단지 정보", aScore: 9, bScore: 7, note: "호갱노노는 입주민 이야기·학원가·용적률 필터 제공. 직방은 실거래가·3D단지투어." },
    { label: "원룸·단기 매물", aScore: 6, bScore: 9, note: "직방은 원룸·투룸 필터와 1주~3개월 단기임대 제공. 호갱노노도 원룸 매물은 다룸." },
    { label: "앱 평점", aScore: 9, bScore: 8, note: "2026년 12월 App Store 호갱노노 4.6(1.3만 개), 직방 4.2(1.8만 개)." },
  ],
  pricing: [
    { plan: "매물 검색·문의", aPrice: "무료", bPrice: "무료" },
    { plan: "중개보수", aPrice: "계약 때 중개사무소에 냄", bPrice: "계약 때 중개사무소에 냄", note: "법정 요율 안에서 중개사무소와 정합니다." },
  ],
  scenarios: [
    { scenario: "아파트 단지 여러 곳을 비교한다", winner: "a", reason: "호갱노노는 용적률·갭·전세가율·주차로 단지를 거릅니다." },
    { scenario: "아이 학교·학원가가 중요하다", winner: "a", reason: "호갱노노는 초등학교 도보거리와 동네 학원비를 보여 줍니다." },
    { scenario: "원룸·오피스텔 월세를 구한다", winner: "b", reason: "직방은 구조·옵션·주차 필터와 헛걸음보상제가 있습니다." },
    { scenario: "출장으로 한 달만 살 집이 필요하다", winner: "b", reason: "직방 단기임대는 최소 1주~최대 3개월입니다." },
    { scenario: "전세 계약 전 위험을 점검한다", winner: "b", reason: "직방 지킴진단은 권리관계·시세·치안·맞춤 특약을 정리합니다." },
    { scenario: "집을 내놓으려 한다", winner: "both", reason: "어느 앱에 내놓아도 두 앱에 함께 노출됩니다." },
  ],
  detailTable: [
    { label: "운영", aValue: "직방 계열 (2018.4 인수)", bValue: "직방" },
    { label: "출시", aValue: "2015년 8월", bValue: "2012년 (앱)" },
    { label: "매물 종류", aValue: "아파트·오피스텔·빌라·원룸", bValue: "원룸·투룸·오피스텔·빌라·아파트" },
    { label: "대표 기능", aValue: "입주민 이야기·학군·학원가", bValue: "단기임대·헛걸음보상제" },
    { label: "AI중개사", aValue: "있음 (두 앱 데이터)", bValue: "있음 (두 앱 데이터)" },
    { label: "청약 진단", aValue: "있음", bValue: "있음" },
    { label: "집 내놓기", aValue: "직방에도 함께 노출", bValue: "호갱노노에도 함께 노출" },
    { label: "3D단지투어", aValue: "있음", bValue: "있음 (VR홈투어도)" },
    { label: "이용료", aValue: "무료", bValue: "무료" },
    { label: "App Store 평점", aValue: "4.6 (1.3만 개)", bValue: "4.2 (1.8만 개)", bigger: "a" },
  ],
  faq: [
    { q: "호갱노노와 직방은 같은 회사인가요?", a: "네. 직방이 2018년 4월 호갱노노 경영권을 인수했습니다. 앱은 따로 운영되고, 한쪽에 내놓은 집은 다른 앱에도 함께 노출됩니다." },
    { q: "호갱노노랑 직방 둘 다 무료인가요?", a: "네. 매물 검색과 중개사무소 문의는 둘 다 무료입니다. 계약이 되면 중개보수를 중개사무소에 법정 요율 안에서 냅니다." },
    { q: "원룸 구할 땐 어느 앱이 낫나요?", a: "직방입니다. 원룸·투룸 필터와 1주~3개월 단기임대가 있고, 원룸·오피스텔·빌라 매물이 상담 내용과 다르면 헛걸음보상제를 신청합니다." },
    { q: "아파트 살 땐 어느 앱이 낫나요?", a: "단지를 고를 땐 호갱노노입니다. 입주민 이야기, 초등학교 도보거리, 학원가, 용적률·갭 필터로 단지를 비교합니다. 매물은 두 앱에 함께 뜹니다." },
    { q: "두 앱 실거래가가 다르면 뭘 믿나요?", a: "둘 다 국토교통부 실거래가 신고 자료를 씁니다. 신고 기한이 계약 후 30일이라 최근 거래는 늦게 보일 수 있으니 국토교통부 공개시스템 원본을 확인하세요." },
    { q: "직방 쓰면 전세 사기 막을 수 있나요?", a: "지킴진단이 권리관계·시세·대출 정보를 정리해 주지만 보증은 아닙니다. 계약 전 등기부등본을 직접 보고, 전입신고와 확정일자를 받으세요." },
  ],
  relatedPicks: [
    { category: "realestate", hub: "hogangnono", label: "호갱노노 자세히" },
    { category: "realestate", hub: "zigbang", label: "직방 자세히" },
  ],
  relatedChecklists: [{ slug: "jeonse-contract-safety", label: "전세 계약 체크리스트" }],
  relatedKeywords: ["호갱노노 직방 비교", "호갱노노 직방 같은 회사", "부동산 앱 비교", "직방 단기임대", "직방 헛걸음보상제", "호갱노노 학군", "아파트 시세 앱", "원룸 구하기 앱"],
  publishedAt: "2026-05-15",
  updatedAt: "2026-12-16",
};

// ===========================================================================
// 16. 야놀자 vs 여기어때
// ===========================================================================
const YANOLJA_VS_YEOGI: Comparison = {
  slug: "yanolja-vs-yeogi",
  title: "야놀자(NOL) vs 여기어때 비교 — 숙소 예약 앱 어디가 맞나",
  metaTitle: "야놀자(NOL) vs 여기어때 비교 (숙소 예약 앱)",
  shortTitle: "야놀자 vs 여기어때",
  oneLiner: "공연 예매·포인트 통합은 야놀자(NOL), 등급 쿠폰·24시간 채팅 상담은 여기어때가 강점입니다.",
  headline: "같은 숙소를 두 앱에서 검색해 쿠폰 적용 금액과 무료 취소 기한을 비교하세요.",
  description: "야놀자(NOL)와 여기어때 비교. 판매 상품, 계정·포인트 통합, 회원 등급, 고객센터 운영시간, 예약 변경·취소 규정, 이용자 수 차이.",
  longIntro: [
    "야놀자와 여기어때는 숙소·항공권·레저를 파는 여행 앱입니다. 공정위는 2025년 8월 두 회사를 온라인 숙박예약 1·2위로 봤습니다. 야놀자는 2025년 앱 이름을 'NOL'로 바꾸고 인터파크 투어·티켓을 합쳤습니다.",
    "NOL은 공연·스포츠 예매와 야놀자·인터파크·트리플 포인트 통합이 강점입니다. 여기어때는 렌터카·공간대여 메뉴, 조건이 공개된 무료 등급 '엘리트', 24시간 채팅 상담이 강점입니다.",
  ],
  a: {
    name: "야놀자 (NOL)", blurb: "놀유니버스 운영. 숙소·항공·공연 예약 앱.",
    iconUrl: fav("yanolja.com"), emoji: "🏨", pickRef: { category: "travel", hub: "yanolja" },
    recommendedFor: ["숙소와 공연 표를 한 앱에서 살 사람", "인터파크·트리플 포인트를 이어 쓸 사람", "해외 숙소까지 넓게 찾을 사람"],
    pros: ["공연·스포츠 예매까지 한 앱에서", "야놀자·인터파크·트리플 포인트 통합", "국내외 320만 숙소 (앱스토어 설명)", "2026년 12월 AI 서비스 'AI 노리' 출시"],
    cons: ["통합이 이어져 메뉴 구성이 자주 바뀜", "회원 등급 세부 조건은 앱에서 확인", "2025년 8월 공정위 과징금 5억 4천만 원"],
  },
  b: {
    name: "여기어때", blurb: "숙소·항공·렌터카·공간대여 예약 앱.",
    iconUrl: fav("yeogi.com"), emoji: "🏩", pickRef: { category: "travel", hub: "yeogi" },
    recommendedFor: ["렌터카·공간대여까지 한 앱에서 할 사람", "꾸준히 예약해 등급 쿠폰을 받을 사람", "밤늦게 채팅 상담이 필요한 사람"],
    pros: ["렌터카 비교·공간대여(파티룸 등) 메뉴", "엘리트 등급 조건 공개, 가입비 없음", "숙소 채팅 상담 24시간", "앱·웹에서 직접 예약 취소"],
    cons: ["결제 후 날짜·객실 변경 불가", "공연 예매는 안내돼 있지 않음", "패키지·항공 상담은 평일 9~18시", "2025년 8월 공정위 과징금 10억 원"],
  },
  scores: [
    { label: "여행 상품 범위", aScore: 9, bScore: 9, note: "NOL은 공연·인터파크투어, 여기어때는 렌터카·패키지·공간대여. 폭은 비슷합니다." },
    { label: "공연·스포츠 예매", aScore: 9, bScore: 5, note: "NOL은 콘서트·뮤지컬·스포츠 예매 제공. 여기어때는 레저·입장권까지 안내." },
    { label: "계정·포인트 통합", aScore: 9, bScore: 7, note: "NOL은 야놀자·인터파크·트리플 계정·포인트 통합. 여기어때는 자체 포인트." },
    { label: "하루 이용자 수", aScore: 9, bScore: 7, note: "모바일인덱스 2026년 9월 1~13일 일평균. NOL 수치엔 티켓·투어 통합 효과 포함." },
    { label: "앱스토어 평점", aScore: 9, bScore: 9, note: "2026년 12월 16일 App Store 기준 둘 다 4.8점 (평가 98만·17만 개)." },
  ],
  pricing: [
    { plan: "가입·예약 이용료", aPrice: "무료", bPrice: "무료" },
    { plan: "회원 등급", aPrice: "NOL 등급제 (조건은 앱에서)", bPrice: "엘리트(2년 3회↑), 가입비 없음", note: "여기어때는 실결제 5만 원 이상 예약만 세고 패키지는 제외. 7회↑ 엘리트 플러스." },
    { plan: "포인트", aPrice: "NOL 포인트 (3개 서비스 통합)", bPrice: "리뷰 작성 시 최대 2,000P" },
  ],
  scenarios: [
    { scenario: "공연 보러 가며 근처 숙소도 예약", winner: "a", reason: "NOL은 2026년 9월 NOL 티켓(옛 인터파크 티켓)을 앱에 합쳤습니다." },
    { scenario: "인터파크·트리플 포인트가 남았다", winner: "a", reason: "각 포인트는 NOL 포인트로 전환됩니다." },
    { scenario: "밤늦게 체크인 문제로 상담", winner: "b", reason: "여기어때 숙소 채팅 상담은 24시간입니다. NOL 운영시간은 앱에서 확인하세요." },
    { scenario: "꾸준히 예약해 등급 쿠폰 받기", winner: "b", reason: "여기어때는 최근 2년 3회 이상 이용하면 엘리트가 됩니다." },
    { scenario: "같은 숙소를 가장 싸게", winner: "both", reason: "앱별 쿠폰으로 금액이 달라집니다. 같은 날짜로 양쪽을 비교하세요." },
  ],
  detailTable: [
    { label: "운영사", aValue: "놀유니버스", bValue: "여기어때컴퍼니 (2019 CVC 인수)" },
    { label: "예약할 수 있는 것", aValue: "숙소·항공·레저·공연·입장권", bValue: "숙소·항공·패키지·렌터카·공간대여" },
    { label: "숙소 수 (앱 설명)", aValue: "국내외 320만", bValue: "국내 5만 (해외 미공개)" },
    { label: "회원 등급", aValue: "골드 등, 조건은 앱에서", bValue: "엘리트 2년 3회↑·플러스 7회↑" },
    { label: "고객센터", aValue: "1644-1346, 카카오톡 문의", bValue: "1670-6250, 채팅 24시간" },
    { label: "예약 변경", aValue: "상품별 취소 규정", bValue: "날짜·객실 변경 불가 (재결제)" },
    { label: "하루 이용자 (9월)", aValue: "74만 8,143명", bValue: "34만 1,015명", bigger: "a" },
    { label: "공정위 과징금", aValue: "5억 4천만 원 (2025.8)", bValue: "10억 원 (2025.8)" },
  ],
  faq: [
    { q: "야놀자랑 여기어때 가격 차이 있나요?", a: "어느 쪽이 항상 싸다는 근거는 없습니다. 같은 숙소도 앱별 쿠폰·특가로 달라지니, 같은 날짜로 양쪽을 검색해 쿠폰 적용 금액과 무료 취소 기한을 비교하세요." },
    { q: "야놀자가 NOL로 바뀐 건가요?", a: "네. 2025년 3월 이름 변경을 발표했고 4월 앱 이름이 바뀌었습니다. 2026년 9월에는 NOL 인터파크투어·NOL 티켓도 NOL 앱으로 옮겼습니다. yanolja.com 도 NOL 사이트로 연결됩니다." },
    { q: "야놀자와 여기어때 멤버십(등급) 차이는?", a: "여기어때는 최근 2년 실결제 5만 원 이상 이용 3번이면 엘리트, 7번이면 엘리트 플러스입니다. NOL도 등급제가 있지만 조건은 앱에서 확인합니다. '여기어때 블랙'은 고급 숙소 모음입니다." },
    { q: "예약 취소·환불은 어떻게 되나요?", a: "숙소·상품별 취소 규정을 따르고, 입점 판매자 상품은 환불 책임이 판매자에게 있다고 고지합니다. 여기어때는 결제 후 날짜·객실 변경이 안 돼 취소 후 다시 결제해야 합니다." },
    { q: "야놀자·여기어때 고객센터 운영시간은?", a: "여기어때는 숙소·해외 투어 전화 오전 9시~새벽 3시, 채팅 24시간, 패키지·항공 평일 9~18시입니다. NOL은 전화 1644-1346·앱 문의·카카오톡 'NOL 고객센터'를 안내합니다." },
    { q: "야놀자·여기어때가 받은 공정위 제재는 무엇인가요?", a: "2025년 8월 숙박업소 광고 상품의 미사용 할인 쿠폰을 보상 없이 소멸시켰다며 시정명령과 과징금을 받았습니다. 야놀자 5억 4천만 원, 여기어때 10억 원입니다." },
  ],
  relatedPicks: [
    { category: "travel", hub: "yanolja", label: "야놀자 자세히" },
    { category: "travel", hub: "yeogi", label: "여기어때 자세히" },
  ],
  relatedKeywords: [
    "야놀자 여기어때 비교",
    "야놀자 NOL",
    "숙소 예약 앱 비교",
    "여기어때 엘리트",
    "여기어때 고객센터",
    "NOL 고객센터",
    "숙소 예약 취소 규정",
    "야놀자 여기어때 가격 차이",
    "해외 숙소 예약 앱",
  ],
  publishedAt: "2026-05-15",
  updatedAt: "2026-12-16",
};

// ===========================================================================
// 17. 쿠팡 vs 네이버쇼핑
// ===========================================================================
const COUPANG_VS_NAVER_SHOPPING: Comparison = {
  slug: "coupang-vs-naver-shopping",
  title: "쿠팡 vs 네이버쇼핑 비교 — 멤버십 요금·무료배송·적립 차이",
  metaTitle: "쿠팡 vs 네이버쇼핑 비교 (와우 vs 네이버 멤버십)",
  shortTitle: "쿠팡 vs 네이버쇼핑",
  oneLiner: "멤버십은 네이버가 월 4,900원으로 싸고, 금액 조건 없는 무료배송은 쿠팡 와우입니다.",
  headline: "같은 상품을 두 앱에서 검색해 쿠폰·배송비 적용 후 금액을 비교하세요.",
  description: "쿠팡 와우(월 7,890원)와 네이버 멤버십(월 4,900원)의 무료배송 조건, 적립, 콘텐츠 혜택, 가격 비교 범위 차이. 2026년 12월 확인 기준.",
  longIntro: [
    "쿠팡 와우는 월 7,890원에 로켓배송을 금액 조건 없이 무료로 받고, 쿠팡플레이와 쿠팡이츠 무료배달을 함께 씁니다. 비회원은 할인 후 19,800원 이상이어야 로켓배송이 무료입니다.",
    "네이버는 2026년 12월 멤버십 이름을 '네이버 멤버십'으로 바꿨습니다. 월 4,900원이고, N배송 상품 1만 원 이상 무료배송·반품, 쇼핑 적립, 넷플릭스 등 콘텐츠 1종을 줍니다.",
  ],
  a: {
    name: "쿠팡", blurb: "로켓배송·와우 멤버십 쇼핑 앱.",
    iconUrl: fav("coupang.com"), emoji: "📦", pickRef: { category: "shopping", hub: "coupang" },
    recommendedFor: ["1만 원 미만 생필품을 자주 삼", "쿠팡이츠 배달을 자주 시킴", "쿠팡플레이로 영화·드라마를 봄"],
    pros: ["와우는 금액 조건 없이 로켓배송 무료", "와우 회원 무료 반품", "쿠팡이츠 무료배달 포함"],
    cons: ["와우 월 7,890원 (네이버보다 2,990원↑)", "다른 쇼핑몰 가격 비교 없음", "2026년 6월 개인정보 과징금 6,246억 원"],
  },
  b: {
    name: "네이버쇼핑", blurb: "가격비교·네이버플러스 스토어 쇼핑.",
    iconUrl: fav("shopping.naver.com"), emoji: "🟩", pickRef: { category: "shopping", hub: "naver-shopping" },
    recommendedFor: ["여러 쇼핑몰 가격을 비교하고 삼", "넷플릭스를 멤버십으로 보려 함", "네이버페이 포인트를 모음"],
    pros: ["멤버십 월 4,900원 (연간 월 3,900원)", "15억 개 상품 가격비교", "월 20만 원까지 5% 적립"],
    cons: ["멤버십 무료배송은 N배송 1만 원↑", "N배송 아닌 상품은 판매자별 배송비", "반품 규정이 판매자마다 다름"],
  },
  scores: [
    { label: "멤버십 요금", aScore: 6, bScore: 9, note: "와우 월 7,890원, 네이버 멤버십 월 4,900원(연간 이용권 월 3,900원)입니다." },
    { label: "멤버십 무료배송", aScore: 9, bScore: 7, note: "와우는 로켓배송 금액 조건이 없고, 네이버는 N배송 상품 1만 원 이상입니다." },
    { label: "가격 비교 범위", aScore: 5, bScore: 9, note: "네이버 가격비교는 15억 개 상품을 비교하고, 쿠팡은 자사 앱 판매 상품만 봅니다." },
    { label: "무료 반품", aScore: 9, bScore: 7, note: "와우는 로켓배송 상품 무료 반품, 네이버는 멤버십 N배송 1만 원 이상만 무료 반품입니다." },
    { label: "콘텐츠·생활 혜택", aScore: 8, bScore: 8, note: "와우는 쿠팡플레이·쿠팡이츠 무료배달, 네이버는 넷플릭스 등 매달 1종 선택입니다." },
  ],
  pricing: [
    { plan: "멤버십 월 요금", aPrice: "와우 7,890원", bPrice: "네이버 멤버십 4,900원", note: "네이버는 연간 이용권 구매 시 월 3,900원입니다." },
    { plan: "멤버십 무료배송", aPrice: "로켓배송 금액 조건 없음", bPrice: "N배송 상품 1만 원 이상" },
    { plan: "비회원 무료배송", aPrice: "로켓배송 할인 후 19,800원 이상", bPrice: "판매자마다 다름" },
  ],
  scenarios: [
    { scenario: "1만 원 미만 생필품을 자주 산다", winner: "a", reason: "와우는 금액 조건 없이 로켓배송이 무료입니다." },
    { scenario: "넷플릭스를 따로 내고 있다", winner: "b", reason: "네이버 멤버십 4,900원 안에서 넷플릭스 광고형을 고를 수 있습니다." },
    { scenario: "같은 상품을 여러 쇼핑몰에서 비교한다", winner: "b", reason: "네이버 가격비교는 15억 개 상품의 쇼핑몰별 가격을 보여 줍니다." },
    { scenario: "배달 음식을 자주 시킨다", winner: "a", reason: "와우에는 쿠팡이츠 무료배달 혜택이 들어 있습니다." },
    { scenario: "멤버십 없이 가끔 산다", winner: "both", reason: "쿠팡은 할인 후 19,800원 이상 무료, 네이버는 판매자별 배송비입니다." },
  ],
  detailTable: [
    { label: "멤버십 이름", aValue: "와우", bValue: "네이버 멤버십 (2026.12 개명)" },
    { label: "월 요금", aValue: "7,890원", bValue: "4,900원 (연간 월 3,900원)", bigger: "b" },
    { label: "멤버십 무료배송", aValue: "로켓배송 금액 조건 없음", bValue: "N배송 1만 원 이상", bigger: "a" },
    { label: "비회원 무료배송", aValue: "로켓배송 할인 후 19,800원↑", bValue: "판매자마다 다름" },
    { label: "무료 반품", aValue: "와우 회원 로켓배송 상품", bValue: "멤버십 N배송 1만 원 이상" },
    { label: "콘텐츠", aValue: "쿠팡플레이", bValue: "넷플릭스 등 매달 1종 선택" },
    { label: "가격 비교", aValue: "쿠팡 판매 상품만", bValue: "15억 개 상품 가격비교", bigger: "b" },
  ],
  faq: [
    { q: "쿠팡이랑 네이버쇼핑 중 어디가 더 싼가요?", a: "정해져 있지 않습니다. 같은 상품도 쿠폰·배송비에 따라 결제 금액이 바뀌니, 두 앱에서 검색해 최종 결제 금액으로 비교하세요." },
    { q: "쿠팡 와우 멤버십 요금은 얼마인가요?", a: "월 7,890원입니다. 2024년 4,990원에서 올랐습니다. 로켓배송 무료배송·무료 반품, 새벽배송, 쿠팡플레이, 쿠팡이츠 무료배달이 들어 있습니다." },
    { q: "네이버플러스 멤버십 이름이 바뀌었나요?", a: "네. 2026년 12월 1일부터 '네이버 멤버십'입니다. 요금은 월 4,900원 그대로이고, 연간 이용권은 월 3,900원꼴입니다." },
    { q: "네이버 멤버십 적립률은?", a: "네이버 쇼핑·예약 결제 금액 월 20만 원까지 5%, 그 뒤 300만 원까지 2%를 적립합니다. 슈퍼적립 대상 상품은 10%입니다(2026년 9~12월 보도 기준)." },
    { q: "무료배송 조건은 어떻게 다른가요?", a: "와우 회원은 로켓배송 금액 조건이 없습니다. 네이버 멤버십은 N배송 상품 1만 원 이상이 무료배송·반품입니다. 쿠팡 비회원은 할인 후 19,800원 이상이어야 합니다." },
    { q: "쿠팡 개인정보 유출 제재는 어떻게 됐나요?", a: "개인정보보호위원회는 2026년 6월 과징금 총 6,246억 8,100만 원을 부과했습니다. 계정 3,322만여 건 유출분 약 4,200억 원, 활동기록 무단 수집분 약 2,000억 원이고, 쿠팡이 소송 중입니다." },
    { q: "와우 멤버십을 해지하면 환불되나요?", a: "혜택을 쓰지 않았다면 기간과 상관없이 즉시 해지·환불됩니다." },
  ],
  relatedPicks: [
    { category: "shopping", hub: "coupang", label: "쿠팡 자세히" },
    { category: "shopping", hub: "naver-shopping", label: "네이버 쇼핑 자세히" },
  ],
  relatedKeywords: ["쿠팡 네이버쇼핑 비교", "와우 멤버십 요금", "네이버 멤버십", "네이버플러스 멤버십", "쿠팡 무료배송 기준", "N배송 무료배송", "쇼핑 멤버십 비교"],
  publishedAt: "2026-05-15", updatedAt: "2026-12-16",
};

// ===========================================================================
// 18. 11번가 vs G마켓
// ===========================================================================
const ELEVENST_VS_GMARKET: Comparison = {
  slug: "11st-vs-gmarket",
  title: "11번가 vs G마켓 비교 — 멤버십·빠른배송·무료반품 차이",
  metaTitle: "11번가 vs G마켓 비교 (꼭 멤버십 vs 11번가플러스)",
  shortTitle: "11번가 vs G마켓",
  oneLiner: "적립은 G마켓 꼭 멤버십(월 2,900원), 회비 없는 빠른배송은 11번가 슈팅배송입니다.",
  headline: "같은 상품을 두 앱에서 쿠폰·배송비 적용 후 금액으로 비교하세요.",
  description: "11번가와 G마켓 비교. G마켓 꼭 멤버십(월 2,900원) 적립, 11번가 무료 멤버십·슈팅배송, 무료반품 조건, 바뀐 운영 회사. 2026년 12월 확인 기준.",
  longIntro: [
    "11번가는 2025년 10월 SK플래닛 자회사가 됐습니다. 빠른배송 '슈팅배송'은 월회비·최소 주문금액이 없고, 무료 멤버십 '11번가플러스' 회원은 무료 반품·교환을 받습니다.",
    "G마켓은 2025년 9월 출범한 신세계·알리바바 합작사 산하입니다. 2026년 4월 유료 '꼭 멤버십'(월 2,900원)을 내놓았고, 구매액 일부를 스마일캐시로 적립해 줍니다.",
  ],
  a: {
    name: "11번가", blurb: "SK플래닛 자회사. 슈팅배송·무료 멤버십.",
    iconUrl: fav("11st.co.kr"), emoji: "1️⃣", pickRef: { category: "shopping", hub: "11st" },
    recommendedFor: ["회비 없이 빠른배송을 원함", "단순 변심 반품이 잦음", "그랜드십일절 할인을 노림"],
    pros: ["슈팅배송 월회비·최소금액 없음", "무료 멤버십으로 무료 반품·교환", "도착 지연 시 11pay 1,000P"],
    cons: ["아마존 스토어 2026년 6월 종료", "슈팅배송 외 상품은 판매자 배송비"],
  },
  b: {
    name: "G마켓", blurb: "신세계·알리바바 합작사 산하. 꼭 멤버십.",
    iconUrl: fav("gmarket.co.kr"), emoji: "🇬", pickRef: { category: "shopping", hub: "gmarket" },
    recommendedFor: ["매달 꾸준히 사는 사람", "디즈니+를 함께 볼 사람", "옥션도 함께 쓰는 사람"],
    pros: ["꼭 월 20만 원까지 5% 적립", "적립이 회비보다 적으면 차액 보전", "라이프+에 디즈니+ 광고형 포함"],
    cons: ["꼭 월 2,900원 (라이프+ 4,900원)", "무료 반품은 유료 꼭 회원 스타배송", "유니버스 클럽 2026년 말 종료"],
  },
  scores: [
    { label: "멤버십 비용", aScore: 9, bScore: 7, note: "11번가플러스는 무료, G마켓 꼭 멤버십은 월 2,900원(라이프+ 4,900원)입니다." },
    { label: "구매 적립", aScore: 5, bScore: 9, note: "꼭 멤버십은 월 20만 원까지 5% 적립. 11번가플러스 혜택은 반품·지연 보상입니다." },
    { label: "무료 반품 조건", aScore: 8, bScore: 7, note: "11번가는 무료 회원 슈팅배송, G마켓은 유료 꼭 회원 스타배송(월 3회)입니다." },
    { label: "배송 지연 보상", aScore: 8, bScore: 8, note: "11번가 11pay 포인트 1,000P, G마켓 스마일캐시 1,000원(주문 1건당)입니다." },
  ],
  pricing: [
    { plan: "기본 이용", aPrice: "무료", bPrice: "무료" },
    { plan: "멤버십", aPrice: "11번가플러스 무료", bPrice: "꼭 월 2,900원", note: "G마켓 꼭 라이프+는 월 4,900원이고 디즈니+ 광고형 스탠다드가 들어 있습니다." },
    { plan: "빠른배송 조건", aPrice: "슈팅배송 회비·최소금액 없음", bPrice: "스타배송 (도착 보장)" },
  ],
  scenarios: [
    { scenario: "회비 없이 빠른배송을 받고 싶다", winner: "a", reason: "슈팅배송은 월회비·최소 주문금액 없이 당일·익일 배송합니다." },
    { scenario: "매달 20만 원 안팎을 산다", winner: "b", reason: "꼭 멤버십은 월 20만 원까지 5%를 스마일캐시로 적립합니다." },
    { scenario: "디즈니+도 같이 보고 싶다", winner: "b", reason: "꼭 라이프+(월 4,900원)에 디즈니+ 광고형이 들어 있습니다." },
    { scenario: "단순 변심 반품이 잦다", winner: "a", reason: "11번가는 무료 멤버십 회원에게 슈팅배송 무료 반품을 줍니다." },
    { scenario: "큰 금액을 결제하기 전", winner: "both", reason: "같은 상품도 판매자·쿠폰·카드 할인에 따라 금액이 다릅니다." },
  ],
  detailTable: [
    { label: "운영 회사", aValue: "SK플래닛 자회사 (2025.10~)", bValue: "신세계·알리바바 합작사 산하" },
    { label: "자체 멤버십", aValue: "11번가플러스 (무료)", bValue: "꼭 (월 2,900원)" },
    { label: "적립 수단", aValue: "11pay 포인트", bValue: "스마일캐시" },
    { label: "빠른배송", aValue: "슈팅배송 (주 7일 당일·익일)", bValue: "스타배송 (도착 보장)" },
    { label: "무료 반품", aValue: "11번가플러스 회원 슈팅배송", bValue: "꼭 회원 스타배송 월 3회" },
    { label: "배송 지연 보상", aValue: "11pay 포인트 1,000P", bValue: "스마일캐시 1,000원" },
    { label: "계열 서비스", aValue: "OK캐쉬백 (SK플래닛)", bValue: "옥션 (같은 회사)" },
  ],
  faq: [
    { q: "11번가랑 G마켓 중 어디가 더 싼가요?", a: "정해져 있지 않습니다. 같은 상품도 판매자·쿠폰·카드 할인에 따라 다릅니다. 두 앱에서 최종 결제 금액으로 비교하세요." },
    { q: "G마켓 유료 멤버십은 무엇인가요?", a: "2026년 4월 23일 나온 '꼭 멤버십'(월 2,900원)입니다. 11월에는 디즈니+가 든 '꼭 라이프+'(월 4,900원)가 나왔습니다. 신세계 유니버스 클럽은 2026년 말 종료됩니다." },
    { q: "G마켓 꼭 멤버십 적립률은?", a: "월 20만 원까지 5%, 그 뒤 320만 원까지 2%를 스마일캐시로 적립합니다. 월 최대 7만 원이고, 적립이 회비보다 적으면 차액을 줍니다." },
    { q: "11번가 멤버십은 유료인가요?", a: "11번가 자체 멤버십 '11번가플러스'는 무료입니다. 슈팅배송 무료 반품·교환과 도착 지연 보상을 줍니다. SK텔레콤 'T 우주패스'는 별도 유료 상품입니다." },
    { q: "G마켓이 알리바바 회사가 됐나요?", a: "합작입니다. 2025년 9월 신세계와 알리바바가 50%씩 가진 '그랜드오푸스홀딩'이 출범했고 G마켓은 그 산하입니다. 공정위는 두 회사의 국내 소비자 데이터 공유를 막았습니다." },
    { q: "11번가 주인이 바뀌었나요?", a: "네. 2025년 10월 SK스퀘어가 11번가 지분 100%를 자회사 SK플래닛에 넘기기로 했습니다. 지금은 OK캐쉬백 운영사 SK플래닛의 자회사입니다." },
    { q: "11번가 아마존 직구 아직 되나요?", a: "안 됩니다. 11번가 아마존 글로벌 스토어는 2026년 6월 30일 주문을 끝으로 종료됐습니다." },
    { q: "옥션과 G마켓은 같은 회사인가요?", a: "네. 신세계가 2021년 G마켓과 옥션을 함께 인수했습니다. 꼭 멤버십은 G마켓과 옥션에서 따로 운영합니다." },
  ],
  relatedPicks: [
    { category: "shopping", hub: "11st", label: "11번가 자세히" },
    { category: "shopping", hub: "gmarket", label: "G마켓 자세히" },
  ],
  relatedKeywords: ["11번가 G마켓 비교", "G마켓 꼭 멤버십", "꼭 멤버십 적립률", "11번가플러스", "11번가 슈팅배송", "G마켓 스타배송", "11번가 SK플래닛", "G마켓 알리바바 합작"],
  publishedAt: "2026-05-15", updatedAt: "2026-12-16",
};

// ===========================================================================
// 19. 크몽 vs 숨고
// ===========================================================================
const KMONG_VS_SOOMGO: Comparison = {
  slug: "kmong-vs-soomgo",
  title: "크몽 vs 숨고 비교 — 수수료·결제 방식·환불 차이",
  metaTitle: "크몽 vs 숨고 비교 — 수수료·결제·환불",
  shortTitle: "크몽 vs 숨고",
  oneLiner: "가격이 정해진 온라인 작업은 크몽, 이사·청소처럼 견적을 받아야 하는 일은 숨고가 맞습니다.",
  headline: "크몽은 수수료 포함 총액을, 숨고는 여러 고수 견적을 비교하세요.",
  description: "크몽과 숨고의 수수료, 결제 방식, 구매 확정·환불, 주력 분야 차이. 크몽은 의뢰인 수수료 4.5%, 숨고는 고수가 견적 발송 비용을 냅니다.",
  longIntro: [
    "크몽은 전문가가 올린 서비스를 정해진 가격에 사는 마켓입니다. 디자인·IT·영상·마케팅·전자책이 중심이고 생활서비스·레슨 분야도 있습니다. 결제 대금은 작업물을 받을 때까지 크몽이 맡아 둡니다.",
    "숨고는 요청서를 쓰면 고수들이 견적을 보내는 방식입니다. 이사·청소·인테리어·레슨이 중심입니다. 2026년 10월부터 가격·작업 범위가 정해진 75개 서비스는 바로예약으로 살 수 있습니다.",
  ],
  a: {
    name: "크몽",
    blurb: "정가 상품형 외주 마켓. 에스크로 결제.",
    iconUrl: fav("kmong.com"),
    emoji: "💼",
    recommendedFor: [
      "로고·상세페이지 디자인 의뢰",
      "앱·홈페이지 개발 외주",
      "가격을 먼저 보고 고르려는 사람",
    ],
    pros: [
      "서비스마다 가격·옵션 공개",
      "작업물 받을 때까지 대금 보호",
      "구매 확정·환불 규칙 공개",
      "판매 수수료 구간표·계산기 공개",
    ],
    cons: [
      "의뢰인 구매 수수료 4.5% 별도",
      "구매 확정 후 환불 요청 불가",
      "전자책은 단순 변심 환불 불가",
    ],
  },
  b: {
    name: "숨고",
    blurb: "요청서를 쓰면 견적이 오는 생활 서비스.",
    iconUrl: fav("soomgo.com"),
    emoji: "🤝",
    recommendedFor: [
      "이사·청소·인테리어 견적 비교",
      "과외·취미 레슨 선생님 찾기",
      "여러 업체 가격을 받아 보려는 사람",
    ],
    pros: [
      "요청서 하나로 여러 고수 견적",
      "분야별 평균 견적가 공개",
      "바로예약 75개 서비스는 정가",
      "고수와 실시간 채팅 상담",
    ],
    cons: [
      "견적 전에는 가격을 알기 어려움",
      "바로예약은 5개 지역에서만 운영",
      "고수는 견적마다 발송 비용 부담",
    ],
  },
  scores: [
    { label: "가격 미리 확인", aScore: 9, bScore: 6, note: "크몽은 서비스마다 판매가 표시, 숨고는 요청서 뒤 견적(바로예약 75개만 정가)" },
    { label: "여러 견적 비교", aScore: 6, bScore: 9, note: "숨고는 요청서 하나로 여러 고수 견적과 분야별 평균가 제공, 크몽은 상품 구매 중심" },
    { label: "결제 대금 보호", aScore: 9, bScore: 8, note: "크몽은 에스크로로 작업물 수령까지 보호, 숨고는 결제대행 숨고페이 안전결제 제공" },
    { label: "의뢰인 수수료", aScore: 6, bScore: 9, note: "크몽은 주문 금액 4.5%(최대 135,000원), 숨고는 견적 비용을 고수가 부담" },
    { label: "생활 서비스", aScore: 6, bScore: 9, note: "숨고는 이사·청소·인테리어 중심에 바로예약, 크몽도 청소·수리·인테리어 분야 운영" },
    { label: "디자인·IT 외주", aScore: 9, bScore: 6, note: "크몽은 디자인·IT·영상·마케팅이 주 분야, 숨고 앱 소개 분야는 이사·청소·취미·인테리어" },
  ],
  pricing: [
    { plan: "가입", aPrice: "무료", bPrice: "무료" },
    { plan: "의뢰인 비용", aPrice: "주문 금액의 4.5%", bPrice: "견적 받기 무료", note: "크몽은 최소 900원~최대 135,000원, 세무·법무·노무 분야 제외. 2026년 12월 확인 기준." },
    { plan: "판매자 비용", aPrice: "판매액 구간별 4.4~16.4%", bPrice: "견적 발송 비용(숨고캐시)", note: "크몽은 결제망 이용료 3.3%와 부가세 별도. 숨고는 고객이 견적을 열람할 때만 차감되고 48시간 안에 열람하지 않으면 보너스캐시로 돌려줍니다." },
  ],
  scenarios: [
    { scenario: "로고·상세페이지 디자인을 맡긴다", winner: "a", reason: "가격·옵션·리뷰를 보고 주문하고, 작업물 받을 때까지 대금이 보호됩니다." },
    { scenario: "이사·입주청소 견적을 비교한다", winner: "b", reason: "요청서 하나로 여러 고수 견적을 받고 분야별 평균 견적가를 봅니다." },
    { scenario: "정해진 가격으로 청소를 바로 예약", winner: "b", reason: "바로예약 75개 서비스는 가격·작업 범위가 정해져 있습니다." },
    { scenario: "과외·취미 레슨 선생님을 찾는다", winner: "b", reason: "레슨 요청서를 쓰면 선생님들이 견적을 보냅니다." },
    { scenario: "전자책·템플릿을 산다", winner: "a", reason: "크몽에 전자책 분야가 있습니다. 단순 변심 환불은 안 됩니다." },
    { scenario: "프리랜서로 판매를 시작한다", winner: "both", reason: "크몽은 판매액 구간 수수료, 숨고는 견적 발송 비용을 냅니다." },
  ],
  detailTable: [
    { label: "거래 방식", aValue: "정가 상품 구매", bValue: "요청서 → 견적 (바로예약 일부)" },
    { label: "주력 분야", aValue: "디자인·IT·영상·마케팅", bValue: "이사·청소·인테리어·레슨" },
    { label: "의뢰인 수수료", aValue: "주문 금액의 4.5%", bValue: "견적 받기 무료" },
    { label: "판매자 비용", aValue: "4.4~16.4% + 결제망 3.3%", bValue: "견적 발송 비용 (열람 시)" },
    { label: "결제 보호", aValue: "에스크로 결제", bValue: "숨고페이 안전결제" },
    { label: "가격 정보", aValue: "서비스별 판매가 표시", bValue: "분야별 평균 견적가 공개" },
    { label: "정가 바로 구매", aValue: "모든 상품", bValue: "바로예약 75개·5개 지역" },
  ],
  faq: [
    { q: "크몽이랑 숨고 수수료 차이는?", a: "크몽은 의뢰인이 주문 금액의 4.5%를, 전문가가 판매액 구간별 4.4~16.4%와 결제망 이용료 3.3%를 냅니다. 숨고는 고수가 견적 발송 비용을 냅니다." },
    { q: "크몽 구매 수수료 얼마인가요?", a: "주문 금액의 4.5%입니다. 최소 900원, 최대 135,000원이고 세무·법무·노무 분야는 붙지 않습니다. 거래가 취소되면 함께 환불되고, 구매 확정 후에는 환불되지 않습니다." },
    { q: "크몽 환불 되나요?", a: "구매 확정 전에는 크몽에서 취소·환불을 요청합니다. 작업물을 받고 7일 동안 응답이 없으면 8일째 자동 확정되고, 확정 후에는 크몽에서 요청할 수 없습니다." },
    { q: "크몽 판매 수수료는 어떻게 계산하나요?", a: "70만 원까지 16.4%, 200만 원까지 9.4%, 그 이상 4.4%를 구간별로 매기고 결제망 이용료 3.3%와 부가세를 더합니다. 350만 원을 팔면 수익금은 3,039,650원입니다." },
    { q: "숨고 견적 비용은 누가 내나요?", a: "고수가 냅니다. 견적 발송 비용은 고객이 견적을 열람했을 때만 숨고캐시로 차감되고, 48시간 안에 열람하지 않으면 보너스캐시로 돌려받습니다." },
    { q: "숨고 바로예약이 뭔가요?", a: "작업 범위와 가격이 정해진 서비스를 날짜만 골라 예약하는 기능입니다. 2026년 10월 기준 75개 서비스, 서울·경기·인천·대구·부산에서 운영합니다." },
    { q: "숨고페이는 뭔가요?", a: "숨고가 결제대행업자를 통해 제공하는 안전결제 서비스입니다. 고객과 고수가 대금을 주고받을 때 씁니다." },
  ],
  relatedPicks: [], // 크몽·숨고는 주소모음에 없음
  relatedChecklists: [
    { slug: "freelance-first-contract", label: "외주·프리랜서 첫 계약 체크리스트" },
    { slug: "ai-side-income-start", label: "AI 도구로 첫 부수입 시작" },
  ],
  relatedKeywords: [
    "크몽 숨고 비교",
    "크몽 수수료",
    "크몽 구매 수수료",
    "크몽 환불",
    "숨고 견적 비용",
    "숨고 바로예약",
    "숨고페이",
    "외주 사이트 수수료",
    "프리랜서 플랫폼",
  ],
  publishedAt: "2026-05-15",
  updatedAt: "2026-12-16",
};

// ===========================================================================
// 20. 잡코리아 vs 사람인
// ===========================================================================
const JOBKOREA_VS_SARAMIN: Comparison = {
  slug: "jobkorea-vs-saramin",
  title: "잡코리아 vs 사람인 비교 — 연봉정보·축하금·제안 방식 차이",
  metaTitle: "잡코리아 vs 사람인 비교",
  shortTitle: "잡코리아 vs 사람인",
  oneLiner: "직급·연차별 연봉은 잡코리아, 신입 초봉과 기업리뷰는 사람인이 보기 편합니다.",
  headline: "두 곳에 이력서를 올리되, 공개 전에 지금 회사를 열람제한에 넣으세요.",
  description: "잡코리아와 사람인의 연봉정보, 기업리뷰, 합격축하금, AI 서류 도구, 이력서 공개 설정 차이. 구직자는 두 곳 모두 무료입니다.",
  longIntro: [
    "두 사이트 모두 공채달력, 헤드헌팅 공고, 연봉정보, 기업리뷰, AI 모의면접이 있습니다. 차이는 연봉정보를 보여 주는 방식, 기업 제안 방식, AI 서류 도구의 유료 여부입니다.",
    "공고 수는 두 회사가 같은 기준으로 공개하지 않습니다. 이용자 수도 웍스피어(잡코리아 운영사) 발표와 2024년 모바일인덱스 보도의 순위가 서로 다릅니다.",
  ],
  a: {
    name: "잡코리아",
    blurb: "웍스피어 운영. 알바몬·잡플래닛과 같은 그룹.",
    iconUrl: fav("jobkorea.co.kr"),
    emoji: "💼",
    pickRef: { category: "jobs", hub: "jobkorea" },
    recommendedFor: [
      "직급·연차별 평균 연봉을 보려는 사람",
      "이력서를 AI로 무료로 다듬으려는 사람",
      "잡플래닛 기업리뷰를 같이 보려는 사람",
    ],
    pros: [
      "연봉정보 직급·경력·연령별 제공",
      "AI 이력서 에이전트 개인회원 무료",
      "원픽 합격축하금 조건 공개",
    ],
    cons: [
      "연봉정보 산정 출처 안내 없음",
      "원픽하기를 누르면 이력서 공개",
    ],
  },
  b: {
    name: "사람인",
    blurb: "(주)사람인 운영. 점핏과 같은 회사.",
    iconUrl: fav("saramin.co.kr"),
    emoji: "👥",
    pickRef: { category: "jobs", hub: "saramin" },
    recommendedFor: [
      "회사별 신입 초봉을 비교하려는 사람",
      "연락처 없이 기업과 대화하려는 사람",
      "AI로 자소서 초안을 받으려는 사람",
    ],
    pros: [
      "기업리뷰 38만 9천여 건 공개",
      "연봉 추정 출처를 화면에 명시",
      "포지션제안은 전용 메신저로 대화",
    ],
    cons: [
      "AI 서류 코칭·모의면접은 이용권",
      "취업축하금 세부 조건은 공고 확인",
    ],
  },
  scores: [
    { label: "연봉정보 세분화", aScore: 9, bScore: 7, note: "잡코리아는 직급·경력·연령별 평균, 사람인은 기업형태·업종·대졸초임 중심" },
    { label: "연봉 출처 공개", aScore: 5, bScore: 9, note: "사람인은 하우머니·크레딧잡 등 추정 출처 명시, 잡코리아는 안내 없음" },
    { label: "기업리뷰", aScore: 7, bScore: 8, note: "사람인 자체 리뷰 38만여 건, 잡코리아는 잡플래닛 리뷰 연동 진행 중" },
    { label: "AI 서류 도움 무료", aScore: 9, bScore: 6, note: "잡코리아 AI 이력서 에이전트는 무료, 사람인 AI 서류합격 코칭은 이용권" },
    { label: "제안 시 정보 보호", aScore: 7, bScore: 8, note: "사람인 포지션제안은 연락처 공개 없이 전용 메신저로 대화 가능" },
  ],
  pricing: [
    { plan: "구직자", aPrice: "무료", bPrice: "무료" },
    { plan: "합격 축하금", aPrice: "원픽 공고 50만 원부터", bPrice: "취업축하금 공고 50만 원", note: "대상 공고로 합격한 경우만. 2026년 12월 확인 기준." },
    { plan: "AI 서류 도구", aPrice: "AI 이력서 에이전트 무료", bPrice: "AI 서류합격 코칭 이용권", note: "사람인은 첫 구매 시 5회 무료." },
  ],
  scenarios: [
    { scenario: "같은 직급·연차 평균 연봉이 궁금하다", winner: "a", reason: "직급(사원~부장)·경력·연령별 평균을 따로 보여 줍니다." },
    { scenario: "회사별 신입 초봉을 비교하고 싶다", winner: "b", reason: "'신입연봉(대졸초임)' 메뉴가 따로 있습니다." },
    { scenario: "연락처를 숨기고 제안을 받고 싶다", winner: "b", reason: "포지션제안은 전용 메신저로 연락처 없이 대화합니다." },
    { scenario: "이력서를 AI로 무료로 다듬고 싶다", winner: "a", reason: "AI 이력서 에이전트가 개인회원 무료입니다." },
    { scenario: "전·현직자 리뷰를 많이 보고 싶다", winner: "both", reason: "사람인은 자체 리뷰, 잡코리아는 잡플래닛 리뷰를 함께 봅니다." },
  ],
  detailTable: [
    { label: "운영사", aValue: "웍스피어 (옛 잡코리아)", bValue: "(주)사람인 (코스닥)" },
    { label: "같은 회사 서비스", aValue: "알바몬·잡플래닛", bValue: "점핏·원더풀시니어" },
    { label: "연봉정보", aValue: "직무·직급·경력·연령별", bValue: "기업형태·업종·대졸초임" },
    { label: "기업리뷰", aValue: "자체 + 잡플래닛 연동", bValue: "자체 38만 9천여 건", bigger: "b" },
    { label: "기업 제안", aValue: "원픽 (수락하면 바로 지원)", bValue: "포지션제안 (전용 메신저)" },
    { label: "합격 축하금", aValue: "원픽 공고 50만 원부터", bValue: "취업축하금 공고 50만 원" },
    { label: "AI 서류 도구", aValue: "AI 이력서 에이전트 (무료)", bValue: "AI 서류합격 코칭 (이용권)", bigger: "a" },
    { label: "이력서 열람제한", aValue: "기업·산업 단위", bValue: "업종·기업 단위" },
    { label: "앱 평점", aValue: "4.8 (평가 약 14만 개)", bValue: "4.7 (평가 약 25만 개)" },
  ],
  faq: [
    { q: "잡코리아랑 사람인 중 공고가 더 많은 곳은?", a: "같은 기준으로 비교할 공개 수치가 없습니다. 한쪽에만 올라오는 공고도 있어 두 곳을 함께 보는 편이 안전합니다." },
    { q: "잡코리아·사람인 합격축하금 얼마인가요?", a: "대상 공고로 합격하면 둘 다 50만 원 수준입니다. 잡코리아 원픽은 입사 후 92일 넘게 재직하고 입사일부터 180일 안에 신청해야 합니다." },
    { q: "연봉정보는 정확한가요?", a: "추정 평균이라 참고용입니다. 사람인은 하우머니·크레딧잡 등으로 추정했다고 밝히고, 잡코리아는 산정 출처 안내가 없습니다." },
    { q: "지금 회사가 내 이력서를 볼 수 있나요?", a: "두 곳 모두 열람제한 설정으로 막을 수 있습니다. 이력서를 공개하기 전에 지금 회사를 먼저 등록하세요." },
    { q: "헤드헌터 제안은 어디서 받나요?", a: "두 곳 모두 헤드헌팅 공고가 있습니다. 잡코리아는 '헤드헌터 찾기'로 상담을 요청하고, 사람인 포지션제안은 리크루터에게도 전달됩니다." },
    { q: "잡코리아 이름이 웍스피어로 바뀌었나요?", a: "회사 이름만 바뀌었습니다. 2026년 1월 운영사가 웍스피어로 사명을 바꿨고, 잡코리아 서비스 이름은 그대로입니다." },
  ],
  relatedPicks: [
    { category: "jobs", hub: "jobkorea", label: "잡코리아 자세히" },
    { category: "jobs", hub: "saramin", label: "사람인 자세히" },
  ],
  relatedKeywords: ["잡코리아 사람인 비교", "잡코리아 합격축하금", "사람인 취업축하금", "잡코리아 연봉정보", "사람인 기업리뷰", "사람인 포지션제안", "채용 사이트", "이력서 비공개"],
  publishedAt: "2026-05-15",
  updatedAt: "2026-12-16",
};

// ===========================================================================
// 21. 인프런 vs 클래스101
// ===========================================================================
const INFLEARN_VS_CLASS101: Comparison = {
  slug: "inflearn-vs-class101",
  title: "인프런 vs 클래스101 비교 — 강의 가격·구독·분야 차이",
  metaTitle: "인프런 vs 클래스101 비교",
  shortTitle: "인프런 vs 클래스101",
  oneLiner: "개발 강의를 골라 사려면 인프런, 취미 강의를 구독으로 들으려면 클래스101 입니다.",
  headline: "클래스101은 듣고 싶은 강의가 구독 포함인지부터 확인하세요.",
  description: "인프런은 강의별 결제, 클래스101은 정가 월 29,900원 구독입니다. 강의 분야, 수강 기한, 평생교육이용권, 그룹 구독, 환불 조건 차이.",
  longIntro: [
    "인프런은 개발·AI·데이터 강의를 강의마다 따로 사는 곳입니다. 무료 강의도 있고, 수강 기한과 영상 다운로드 여부는 강의마다 다릅니다.",
    "클래스101은 드로잉·공예·재테크·AI 강의를 구독(CLASS101+)으로 듣는 곳입니다. 1인 베이직 정가는 월 29,900원이고, 구독에 없는 클래스·키트는 따로 삽니다(2026년 12월 확인 기준).",
  ],
  a: {
    name: "인프런", blurb: "개발·AI 강의를 강의별로 사는 곳.",
    iconUrl: fav("inflearn.com"), emoji: "🎓", pickRef: { category: "study", hub: "inflearn" },
    recommendedFor: ["개발·AI·데이터를 배우는 사람", "필요한 강의만 골라 살 사람", "평생교육이용권을 쓸 사람", "회사에서 팀 교육을 살 사람"],
    pros: ["무료 강의를 필터로 찾음", "수강 기한 없는 강의도 있음", "앱에서 영상 내려받아 수강", "평생교육이용권 결제 가능"],
    cons: ["강의마다 따로 결제", "수강 기한·다운로드가 강의마다 다름", "강의 품질이 강사마다 다름"],
  },
  b: {
    name: "클래스101", blurb: "취미·재테크 강의를 구독으로 듣는 곳.",
    iconUrl: fav("class101.net"), emoji: "🎨", pickRef: { category: "study", hub: "class101" },
    recommendedFor: ["드로잉·공예 같은 취미를 배울 사람", "여러 분야를 구독으로 맛볼 사람", "가족·팀이 함께 구독할 사람"],
    pros: ["구독 하나로 포함 클래스 무제한", "취미부터 재테크·AI까지 분야", "4인 그룹 구독 있음", "7일 안 미이용 시 전액 환불"],
    cons: ["구독에 없는 클래스는 따로 결제", "앱 결제는 인앱 결제만", "실제 금액이 이벤트마다 바뀜"],
  },
  scores: [
    { label: "개발·IT 강의", aScore: 9, bScore: 5, note: "인프런은 개발·AI·데이터 중심, 클래스101은 여러 분야 중 하나로 프로그래밍" },
    { label: "취미·공예 강의", aScore: 3, bScore: 9, note: "클래스101은 드로잉·공예·요리 분야가 있고, 인프런은 개발·실무 위주" },
    { label: "여러 강의 수강", aScore: 5, bScore: 8, note: "클래스101은 구독 하나로 포함 클래스 무제한, 인프런은 강의마다 결제" },
  ],
  pricing: [
    { plan: "결제 방식", aPrice: "강의별 결제", bPrice: "구독 (CLASS101+)" },
    { plan: "기본 가격", aPrice: "강의마다 다름 (무료 강의 있음)", bPrice: "1인 정가 월 29,900원" },
    { plan: "할인", aPrice: "할인율·남은 기간 표시", bPrice: "연간 할인가 239,000원", note: "클래스101 할인가는 헬프센터 기준이며 이벤트·구독지원금에 따라 바뀝니다." },
    { plan: "팀·그룹", aPrice: "비즈니스 1인 월 33,000원", bPrice: "4인 그룹 정가 연 1,435,200원", note: "2026년 12월 확인 기준. 인프런 비즈니스는 부가세 포함, 12개월 결제 시 1개월 무료입니다." },
  ],
  scenarios: [
    { scenario: "백엔드·AI 개발을 배운다", winner: "a", reason: "인프런은 개발·AI·데이터 강의가 중심입니다." },
    { scenario: "필요한 강의 하나만 산다", winner: "a", reason: "인프런은 강의마다 따로 결제합니다." },
    { scenario: "드로잉·공예를 여러 개 배워 본다", winner: "b", reason: "클래스101 구독은 포함 클래스를 무제한으로 듣습니다." },
    { scenario: "가족과 함께 듣고 싶다", winner: "b", reason: "클래스101은 대표 계정이 결제하는 그룹 구독이 있습니다." },
    { scenario: "회사 팀원 교육을 산다", winner: "a", reason: "인프런 비즈니스는 1인 월 33,000원에 팀 계정을 묶습니다." },
  ],
  detailTable: [
    { label: "주력 분야", aValue: "개발·AI·데이터·실무", bValue: "취미·재테크·창업·AI" },
    { label: "결제 방식", aValue: "강의별 결제", bValue: "구독 + 개별 구매" },
    { label: "기본 가격", aValue: "강의마다 다름", bValue: "정가 월 29,900원" },
    { label: "수강 기간", aValue: "강의마다 다름", bValue: "구독 중 포함 클래스" },
    { label: "할인", aValue: "할인율·남은 기간 표시", bValue: "연간 구독 할인가" },
    { label: "단체 이용", aValue: "인프런 비즈니스 (회사)", bValue: "그룹 구독 (4인 등)" },
  ],
  faq: [
    { q: "인프런이랑 클래스101 가격 차이 있나요?", a: "결제 방식이 다릅니다. 인프런은 강의마다 따로 사고 무료 강의도 있습니다. 클래스101은 구독이며 1인 베이직 정가가 월 29,900원입니다(2026년 12월 확인 기준)." },
    { q: "인프런 강의 평생 볼 수 있나요?", a: "강의마다 다릅니다. 수강 기한이 없는 강의도 있고 기한이 정해진 강의도 있습니다. 결제 전에 상세 페이지의 수강 기한을 확인하세요." },
    { q: "클래스101 구독하면 모든 클래스를 보나요?", a: "구독에 포함된 클래스만 무제한입니다. 사이트는 '구독'과 '개별 구매' 클래스를 나눠 보여 줍니다." },
    { q: "클래스101 연간 구독은 얼마인가요?", a: "1인 베이직 정가는 연 358,800원이고, 헬프센터 안내 연간 할인가는 239,000원입니다. 이벤트·구독지원금에 따라 실제 금액이 달라지고, 앱스토어 금액은 다를 수 있습니다." },
    { q: "클래스101 환불 되나요?", a: "결제일로부터 7일 안에 이용하지 않았으면 전액 환불됩니다. 앱스토어·외부 채널에서 결제했다면 그 구입처에 요청합니다." },
    { q: "평생교육이용권으로 인프런 강의를 사나요?", a: "살 수 있습니다. 결제 때 일반결제 → 신용/체크카드 → 농협 → NH pay 순서로 고릅니다. 2026년 이용권은 2026년 12월 31일까지 씁니다." },
    { q: "회사·가족이 함께 쓸 수 있나요?", a: "인프런 비즈니스는 회사용으로 1인 월 33,000원(부가세 포함)입니다. 클래스101은 대표 계정이 결제하는 그룹 구독이 있고, 4인 정가는 연 1,435,200원입니다." },
  ],
  relatedPicks: [
    { category: "study", hub: "inflearn", label: "인프런 자세히" },
    { category: "study", hub: "class101", label: "클래스101 자세히" },
    { category: "money", hub: "lll-voucher", label: "평생교육이용권 자세히" },
  ],
  relatedChecklists: [{ slug: "ai-side-income-start", label: "AI 도구로 첫 부수입 시작" }],
  relatedKeywords: ["인프런 클래스101 비교", "인프런 가격", "클래스101 가격", "클래스101 구독료", "인프런 무료 강의", "클래스101 환불", "평생교육이용권 인프런", "온라인 강의 사이트 추천"],
  publishedAt: "2026-05-15",
  updatedAt: "2026-12-16",
};

// ===========================================================================
// 스카이스캐너 vs 구글 플라이트
// ===========================================================================
const SKYSCANNER_VS_GOOGLE_FLIGHTS: Comparison = {
  slug: "skyscanner-vs-google-flights",
  title: "스카이스캐너 vs 구글 플라이트 비교 — 항공권 검색 어디가 맞나",
  metaTitle: "스카이스캐너 vs 구글 플라이트 비교 (항공권 검색)",
  shortTitle: "스카이스캐너 vs 구글 플라이트",
  oneLiner: "가격 알림·요금 판단은 구글 플라이트, 항공·호텔·렌터카 한 번에는 스카이스캐너가 편합니다.",
  headline: "같은 노선을 두 곳에서 검색하고 예약처 결제 화면 총액으로 비교하세요.",
  description: "스카이스캐너와 구글 플라이트 비교. 가격 알림 조건, 날짜 유연 검색, 표시 가격의 세금, 호텔·렌터카 지원, 환불 문의처 차이.",
  longIntro: [
    "스카이스캐너와 구글 플라이트는 여러 항공사·여행사 운임을 모아 보여 주는 항공권 검색 서비스입니다. 차이는 날짜 검색 방식, 가격 알림, 호텔·렌터카 지원에서 납니다.",
    "구글 플라이트는 날짜별 요금 표·가격 그래프, '모든 날짜' 가격 추적, 과거 평균 대비 요금 수준 표시가 강점입니다. 스카이스캐너는 '한 달 전체'·'어디든지' 검색과 호텔·렌터카 비교를 한 앱에서 제공합니다.",
  ],
  a: {
    name: "스카이스캐너", blurb: "항공권·호텔·렌터카를 한 앱에서 비교.",
    iconUrl: fav("skyscanner.co.kr"), emoji: "🔎", pickRef: { category: "travel", hub: "skyscanner" },
    recommendedFor: ["출발일을 한 달 단위로 고르는 사람", "목적지 없이 최저가부터 볼 사람", "호텔·렌터카까지 같이 비교할 사람"],
    pros: ["'한 달 전체'·'가장 저렴한 달' 검색", "'어디든지'로 목적지 없이 최저가 탐색", "같은 앱에서 호텔·렌터카 비교", "표시 가격에 세금·여행사 수수료 추정치 포함"],
    cons: ["가격 알림은 로그인 필요, 날짜 단위", "월별 최저가는 추정치라 실제와 다를 수 있음"],
  },
  b: {
    name: "구글 플라이트", blurb: "구글의 항공권 검색. 300곳 이상 파트너 운임.",
    iconUrl: fav("google.com"), emoji: "✈️", pickRef: { category: "travel", hub: "google-flights" },
    recommendedFor: ["날짜 미정으로 가격을 추적할 사람", "지금 요금이 싼 편인지 볼 사람", "요금 표로 출발·귀국일을 바꿔 볼 사람"],
    pros: ["'날짜' 요금 표·'가격 그래프'", "과거 평균 대비 낮음·보통·높음 표시", "'모든 날짜' 가격 추적 이메일 알림", "가격 인상 예상·요금 종료 임박 알림"],
    cons: ["호텔은 '구글 호텔'에서 따로 검색", "수하물·카드 수수료는 예약처에서 추가", "'가격 보장'은 미국 출발 일부 일정만"],
  },
  scores: [
    { label: "날짜 유연 검색", aScore: 9, bScore: 9, note: "스카이스캐너는 '한 달 전체', 구글은 '날짜' 요금 표·가격 그래프. 방식만 다릅니다." },
    { label: "가격 알림 조건", aScore: 7, bScore: 9, note: "스카이스캐너는 로그인 후 노선·날짜 단위, 구글은 '모든 날짜' 추적과 인상 예상 알림." },
    { label: "요금 수준 판단", aScore: 7, bScore: 9, note: "구글은 과거 평균 대비 낮음·보통·높음을 표시. 스카이스캐너는 월별 최저가 달력 중심." },
    { label: "목적지 미정 탐색", aScore: 9, bScore: 8, note: "스카이스캐너 '어디든지'는 나라·도시 목록, 구글 '탐색'은 지도로 가격을 보여 줍니다." },
    { label: "호텔·렌터카 함께", aScore: 9, bScore: 6, note: "스카이스캐너는 같은 앱에서 호텔·렌터카 비교. 구글은 호텔(구글 호텔)이 별도 화면." },
  ],
  pricing: [
    { plan: "검색·가격 알림", aPrice: "무료", bPrice: "무료" },
    { plan: "자체 예약 수수료", aPrice: "없음", bPrice: "없음", note: "결제는 연결된 항공사·여행사 사이트에서 합니다." },
    { plan: "추가될 수 있는 비용", aPrice: "여행사 수수료·수하물·좌석·보험", bPrice: "수하물·신용카드 수수료 등" },
  ],
  scenarios: [
    { scenario: "날짜 미정, 가격 내리면 알림 받기", winner: "b", reason: "구글은 '모든 날짜' 추적으로 최저가가 크게 내리면 이메일을 보냅니다." },
    { scenario: "지금 요금이 싼 편인지 알고 싶다", winner: "b", reason: "구글은 과거 평균 대비 낮음·보통·높음을 표시합니다." },
    { scenario: "항공권 고른 뒤 호텔·렌터카도 비교", winner: "a", reason: "스카이스캐너는 항공·호텔·렌터카를 한 앱에서 검색합니다." },
    { scenario: "목적지 없이 싼 곳부터 보고 싶다", winner: "both", reason: "스카이스캐너 '어디든지'는 목록, 구글 '탐색'은 지도로 보여 줍니다." },
    { scenario: "결제 직전 최저가인지 확인", winner: "both", reason: "예약처와 가격 갱신 시점이 달라 결과가 다릅니다. 양쪽 총액을 보세요." },
  ],
  detailTable: [
    { label: "결제·환불 문의", aValue: "예약한 항공사·여행사", bValue: "예약한 항공사·여행사" },
    { label: "표시 가격에 포함", aValue: "세금·여행사 수수료 추정치", bValue: "VAT·GST·공항세" },
    { label: "별도 비용", aValue: "수하물·좌석·보험 등", bValue: "수하물·신용카드 수수료 등" },
    { label: "날짜 유연 검색", aValue: "'한 달 전체'·'가장 저렴한 달'", bValue: "'날짜' 요금 표·'가격 그래프'" },
    { label: "목적지 미정 검색", aValue: "'어디든지' (나라·도시 목록)", bValue: "'탐색' (지도)" },
    { label: "가격 알림", aValue: "로그인, 노선·날짜 단위", bValue: "'모든 날짜' 추적·인상 예상", bigger: "b" },
    { label: "호텔·렌터카", aValue: "같은 앱에서 비교", bValue: "항공 전용 (호텔 별도)", bigger: "a" },
    { label: "파트너 수 (공식)", aValue: "1,200곳+ (숙박·렌터카 포함)", bValue: "300곳+ (항공사·여행사)" },
    { label: "운영", aValue: "트립닷컴 그룹 (2016년 인수)", bValue: "구글" },
  ],
  faq: [
    { q: "스카이스캐너랑 구글 플라이트 가격 차이 있나요?", a: "같은 항공편도 다르게 보일 수 있습니다. 연결된 예약처와 가격 갱신 시점이 다르고, 스카이스캐너는 검색 화면 가격을 추정치라고 안내합니다. 예약처 결제 화면 총액으로 비교하세요." },
    { q: "여기서 찾은 항공권 환불은 어디에 하나요?", a: "결제한 항공사나 여행사에 합니다. 두 서비스는 항공권을 팔지 않아 예약에 접근할 수 없습니다. 예약 확인 메일에 적힌 예약처 연락처를 보세요." },
    { q: "스카이스캐너·구글 플라이트 수수료 있나요?", a: "검색과 가격 알림은 무료이고 자체 예약 수수료도 없습니다. 여행사 자체 수수료, 수하물·좌석·카드 수수료는 예약처에서 붙을 수 있습니다." },
    { q: "가격 알림은 어느 쪽이 더 편한가요?", a: "날짜가 미정이면 구글 플라이트입니다. '모든 날짜'로 노선을 추적하면 최저가가 크게 내릴 때 이메일이 옵니다. 스카이스캐너는 로그인 후 노선·날짜 단위로 겁니다." },
    { q: "구글 플라이트 '가격 보장'은 한국에서도 되나요?", a: "한국 출발편은 해당하지 않습니다. 미국 출발 일부 'Book on Google' 일정을 대상으로 한 시범 기능입니다." },
    { q: "해외 여행사로 결제하면 수수료가 붙나요?", a: "외화로 청구되면 카드사 환율과 해외 이용 수수료가 붙을 수 있습니다. 결제 화면에서 청구 통화가 원화인지 먼저 확인하세요." },
  ],
  relatedPicks: [
    { category: "travel", hub: "skyscanner", label: "스카이스캐너 자세히" },
    { category: "travel", hub: "google-flights", label: "구글 플라이트 자세히" },
  ],
  relatedKeywords: [
    "스카이스캐너 구글 플라이트",
    "항공권 최저가 검색",
    "항공권 가격 알림",
    "구글 플라이트 가격 추적",
    "스카이스캐너 어디든지",
    "항공권 날짜 유연 검색",
    "항공권 환불 문의처",
    "항공권 해외 결제 수수료",
  ],
  publishedAt: "2026-12-16",
  updatedAt: "2026-12-16",
};

// ===========================================================================
// 호텔스컴바인 vs 트리바고
// ===========================================================================
const HOTELSCOMBINED_VS_TRIVAGO: Comparison = {
  slug: "hotelscombined-vs-trivago",
  title: "호텔스컴바인 vs 트리바고 비교 — 호텔 가격비교 어디가 맞나",
  metaTitle: "호텔스컴바인 vs 트리바고 비교 (호텔 가격비교)",
  shortTitle: "호텔스컴바인 vs 트리바고",
  oneLiner: "항공·렌터카까지 넓게 비교하려면 호텔스컴바인, 숙소만 빠르게 보려면 트리바고가 편합니다.",
  headline: "두 곳 모두 로그인해 회원가를 켜고 '가격순'으로 정렬해 보세요.",
  description: "호텔스컴바인과 트리바고 비교. 비교 사이트 수, 항공·렌터카 지원, 회원가, 가격 알림, 최저가 보장, 추천 순위 방식 차이.",
  longIntro: [
    "호텔스컴바인과 트리바고는 부킹닷컴·아고다 같은 예약 사이트의 숙소 요금을 모아 보여 줍니다. 호텔스컴바인은 700개 이상 사이트와 제휴하고 항공권·렌터카도 검색합니다. 트리바고는 숙소 전용으로 100개 이상 사이트를 비교합니다.",
    "두 곳 모두 기본 '추천' 정렬에 자사 수익이 반영된다고 밝힙니다. 맨 위 가격이 최저가가 아닐 수 있으니 '가격순'으로 다시 정렬해 보세요.",
  ],
  a: {
    name: "호텔스컴바인", blurb: "호텔·항공·렌터카 비교. 700개+ 사이트 제휴.",
    iconUrl: fav("hotelscombined.co.kr"), emoji: "🏨", pickRef: { category: "travel", hub: "hotelscombined" },
    recommendedFor: ["최대한 많은 사이트와 비교할 사람", "항공권·렌터카도 같이 볼 사람", "최저가 보장을 챙기려는 사람"],
    pros: ["700개 이상 예약 사이트와 제휴", "호텔·항공권·렌터카·에어텔 검색", "로그인 시 '시크릿 특가' 우선 표시", "최저가 보장 (예약 후 24시간 내 신고)"],
    cons: ["추천 정렬에 예상 수익 반영 (공개)", "최저가 보장은 제외 조건이 많음"],
  },
  b: {
    name: "트리바고", blurb: "숙소 전용 가격 비교. 로그인 회원가 제공.",
    iconUrl: fav("trivago.co.kr"), emoji: "🛏️", pickRef: { category: "travel", hub: "trivago" },
    recommendedFor: ["숙소만 빠르게 비교할 사람", "회원 전용 가격을 확인할 사람", "찜한 숙소 가격 하락 알림을 원할 사람"],
    pros: ["숙소 검색에 집중한 단순한 화면", "로그인 회원 전용 '회원가' (가입 무료)", "앱에서 찜한 숙소 가격 하락 알림", "도시별 평균 요금·예약 좋은 시기 안내"],
    cons: ["항공권·렌터카는 검색 안 함", "광고주 입찰가가 노출 순서에 영향", "세금 포함 여부가 국가 사이트마다 다름"],
  },
  scores: [
    { label: "비교 범위", aScore: 9, bScore: 7, note: "호텔스컴바인 700개 이상(항공·렌터카 포함), 트리바고 100개 이상(숙소). 단순 비교는 어렵습니다." },
    { label: "검색 대상", aScore: 9, bScore: 6, note: "호텔스컴바인은 호텔·항공권·렌터카·에어텔, 트리바고는 숙소만 검색합니다." },
    { label: "로그인 회원 가격", aScore: 8, bScore: 8, note: "호텔스컴바인 '시크릿 특가', 트리바고 '회원가'. 둘 다 가입은 무료입니다." },
    { label: "가격 알림", aScore: 8, bScore: 7, note: "호텔스컴바인은 로그인 후 검색 결과에서, 트리바고는 앱에서 찜한 숙소에 설정." },
    { label: "한국어·원화 표시", aScore: 9, bScore: 9, note: "둘 다 한국 사이트(hotelscombined.co.kr, trivago.co.kr)에서 원화로 표시." },
  ],
  pricing: [
    { plan: "검색·회원 가입", aPrice: "무료", bPrice: "무료" },
    { plan: "자체 수수료", aPrice: "없음", bPrice: "없음", note: "예약 사이트에서 광고비·수수료를 받는 구조입니다." },
    { plan: "실제 결제처", aPrice: "예약 사이트 또는 호텔", bPrice: "예약 사이트" },
  ],
  scenarios: [
    { scenario: "호텔과 항공권·렌터카도 같이 보기", winner: "a", reason: "호텔스컴바인은 호텔·항공권·렌터카·에어텔을 한 사이트에서 검색합니다." },
    { scenario: "예약 뒤 더 싼 가격이 걱정된다", winner: "a", reason: "호텔스컴바인은 예약 후 24시간 안에 신고하면 차액을 돌려줍니다." },
    { scenario: "회원 전용 가격까지 보고 싶다", winner: "both", reason: "'시크릿 특가'와 '회원가' 모두 로그인해야 보입니다." },
    { scenario: "맨 위 가격이 최저가인지 확인", winner: "both", reason: "'가격순'으로 정렬하고, 호텔스컴바인은 초록색 강조 가격을 보세요." },
    { scenario: "예약을 취소하거나 날짜를 바꾼다", winner: "both", reason: "두 곳은 예약을 관리하지 않습니다. 예약한 사이트나 호텔에 요청하세요." },
  ],
  detailTable: [
    { label: "결제·취소·환불", aValue: "예약 사이트 또는 호텔", bValue: "예약 사이트" },
    { label: "비교 범위 (공식)", aValue: "700개+ (항공·렌터카 포함)", bValue: "100개+ (숙소)", bigger: "a" },
    { label: "검색 대상", aValue: "호텔·항공권·렌터카·에어텔", bValue: "숙소", bigger: "a" },
    { label: "로그인 혜택", aValue: "'시크릿 특가' 우선 표시", bValue: "회원 전용 '회원가'" },
    { label: "가격 알림", aValue: "로그인 후 검색 결과에서", bValue: "앱에서 찜한 숙소 (회원)" },
    { label: "기본 정렬 반영", aValue: "평점·인기도·가격 + 예상 수익", bValue: "요금·클릭 가능성 + 입찰가" },
    { label: "표시 가격 기준", aValue: "예약 사이트 결제 화면 확인", bValue: "객실 1개·1박, 세금은 국가별" },
    { label: "운영 그룹", aValue: "부킹홀딩스 자회사 (카약 계열)", bValue: "익스피디아 그룹 최대주주" },
  ],
  faq: [
    { q: "호텔스컴바인이랑 트리바고 가격 차이 있나요?", a: "같은 숙소도 다르게 나올 수 있습니다. 제휴한 예약 사이트와 갱신 시점이 다르기 때문입니다. 같은 날짜로 양쪽을 검색해 세금 포함 총액으로 비교하세요." },
    { q: "여기서 찾은 호텔 예약 취소는 어디에 하나요?", a: "실제로 예약한 사이트나 호텔에 합니다. 두 서비스는 예약을 관리하거나 취소할 수 없습니다. 예약처가 기억나지 않으면 확인 메일이나 카드 명세서를 보세요." },
    { q: "호텔스컴바인·트리바고 수수료 있나요?", a: "없습니다. 검색은 무료이고 숙박 대금을 직접 받지 않습니다. 세금·카드 수수료는 결제한 예약 사이트 기준입니다." },
    { q: "맨 위에 나온 가격이 최저가인가요?", a: "아닐 수 있습니다. 호텔스컴바인은 추천 순위에 예상 수익을, 트리바고는 광고주 입찰가를 반영합니다. 트리바고는 2022년 호주에서 이 문제로 4,470만 호주달러 벌금을 받았습니다." },
    { q: "호텔스컴바인 최저가 보장은 어떻게 받나요?", a: "예약 후 24시간 안에 예약번호·확정 메일과 더 싼 사이트 정보를 보냅니다. 당일 예약, 회원 특가·포인트 할인 요금은 제외됩니다. 승인되면 체크아웃 후 30일 안에 PayPal로 받습니다." },
    { q: "호텔스컴바인과 트리바고는 어느 회사 계열인가요?", a: "호텔스컴바인은 부킹닷컴·아고다를 거느린 부킹홀딩스의 독립 자회사(카약 계열)입니다. 트리바고는 익스피디아 그룹이 최대주주(2026년 3월 말 지분 59.1%)입니다." },
  ],
  relatedPicks: [
    { category: "travel", hub: "hotelscombined", label: "호텔스컴바인 자세히" },
    { category: "travel", hub: "trivago", label: "트리바고 자세히" },
  ],
  relatedKeywords: [
    "호텔스컴바인 트리바고",
    "호텔 가격비교 사이트",
    "호텔 최저가 비교",
    "호텔스컴바인 최저가 보장",
    "트리바고 회원가",
    "호텔 예약 취소 문의처",
    "호텔 메타서치",
    "호텔 가격 알림",
  ],
  publishedAt: "2026-12-16",
  updatedAt: "2026-12-16",
};

// ===========================================================================
// 부킹닷컴 vs 아고다
// ===========================================================================
const BOOKING_VS_AGODA: Comparison = {
  slug: "booking-vs-agoda",
  title: "부킹닷컴 vs 아고다 비교 — 숙소 예약 어디가 나을까",
  metaTitle: "부킹닷컴 vs 아고다 비교 (숙소 예약)",
  shortTitle: "부킹닷컴 vs 아고다",
  oneLiner: "가입 즉시 Genius 할인은 부킹닷컴, 항공 마일리지 적립·VIP 특가는 아고다가 강점입니다.",
  headline: "두 곳 모두 로그인한 뒤 세금 포함 총액을 같은 통화로 비교하세요.",
  description: "부킹닷컴과 아고다 비교. 결제 방식, 세금 표시, 원화 결제 추가 금액, Genius·VIP 회원 할인, 최저가 보장, 취소·환불 차이.",
  longIntro: [
    "부킹닷컴과 아고다는 실제로 예약을 받는 숙소 예약 사이트입니다. 둘 다 부킹홀딩스 소속이지만 회원 제도와 결제 방식은 따로 운영합니다. 취소·환불은 두 곳 모두 숙소가 정한 정책을 따릅니다.",
    "부킹닷컴은 가입만 하면 Genius 레벨 1(참여 숙소 10% 할인)이 됩니다. 아고다는 검색 가격이 보통 세금 제외이고, 청구 통화를 표시 통화와 다르게 고르면 최대 5%가 더 붙을 수 있습니다.",
  ],
  a: {
    name: "부킹닷컴", blurb: "네덜란드 숙소 예약 사이트. Genius 할인.",
    iconUrl: fav("booking.com"), emoji: "🏨", pickRef: { category: "travel", hub: "booking" },
    recommendedFor: ["가입하자마자 할인받고 싶은 사람", "체크인 때 숙소에서 결제할 사람", "아파트·홈까지 넓게 볼 사람"],
    pros: ["Genius 레벨 1은 가입만 하면 10% 할인", "레벨 기준 공개, 오른 레벨은 유지", "요금 설명에 세금 포함 여부 표시", "최저가 맞춤 (차액 보상)"],
    cons: ["Genius 할인은 참여 숙소에만 적용", "'고객 통화로 결제' 시 환전 수수료", "정렬에 숙소 수수료 프로그램 참여 반영"],
  },
  b: {
    name: "아고다", blurb: "싱가포르 본사 숙소·항공 예약. VIP 특가.",
    iconUrl: fav("agoda.com"), emoji: "🌏", pickRef: { category: "travel", hub: "agoda" },
    recommendedFor: ["숙소 예약으로 항공 마일리지 쌓을 사람", "예약이 잦아 VIP 특가를 노리는 사람", "결제를 체크인 전으로 미룰 사람"],
    pros: ["지금·나중에·숙소에서 결제 중 선택", "포인트맥스로 항공 마일리지 적립", "다이아몬드 VIP 전용 특가 최대 25%", "설정에서 세금 포함 가격으로 표시"],
    cons: ["검색 가격은 보통 세금·봉사료 제외", "통화 다르게 고르면 최대 5% 추가", "예약 수수료(편의 수수료) 환불 불가", "2026년 7월 과징금 24억 2,400만 원"],
  },
  scores: [
    { label: "회원 할인 받기", aScore: 9, bScore: 7, note: "Genius는 가입 즉시 10%·레벨 기준 공개. 아고다 VIP 기준은 아고다가 정하고 바뀔 수 있음." },
    { label: "결제 방식 선택지", aScore: 8, bScore: 8, note: "둘 다 결제 방식 3가지. 숙소마다 제공 여부가 다릅니다." },
    { label: "표시 가격 이해", aScore: 8, bScore: 6, note: "부킹닷컴은 세금 포함 여부 표시. 아고다는 기본이 세금 제외라 설정을 바꿔야 합니다." },
    { label: "최저가 보장", aScore: 8, bScore: 8, note: "부킹닷컴 '최저가 맞춤', 아고다 '보장제'. 같은 조건 더 싼 요금을 찾으면 차액 보상." },
    { label: "적립·부가 혜택", aScore: 7, bScore: 8, note: "부킹닷컴은 Wallet 리워드·Genius 무료 조식, 아고다는 AgodaCash·포인트맥스·VIP." },
  ],
  pricing: [
    { plan: "가입·검색", aPrice: "무료", bPrice: "무료" },
    { plan: "회원 할인", aPrice: "Genius 10~20% (참여 숙소)", bPrice: "VIP 등급별, 다이아몬드 최대 25%", note: "부킹닷컴 레벨 2는 2년 안에 5회, 레벨 3은 15회 예약." },
    { plan: "통화 관련 추가 비용", aPrice: "'고객 통화로 결제' 시 환전 수수료", bPrice: "청구 통화 다르면 최대 5%", note: "카드사 해외 이용 수수료는 별도입니다." },
    { plan: "사이트 자체 수수료", aPrice: "숙소가 부킹닷컴에 수수료 부담", bPrice: "예약 수수료 포함 가능, 환불 불가" },
  ],
  scenarios: [
    { scenario: "가입하자마자 할인받고 싶다", winner: "a", reason: "Genius 레벨 1은 가입만 하면 참여 숙소 10% 할인입니다." },
    { scenario: "숙소 예약으로 항공 마일리지도", winner: "b", reason: "아고다 포인트맥스는 제휴 항공사 마일리지 등을 적립해 줍니다." },
    { scenario: "원화로 결제하고 싶다", winner: "both", reason: "둘 다 통화 변환 비용이 붙을 수 있습니다. 원화·현지 통화 총액을 비교하세요." },
    { scenario: "체크인 때 현지에서 결제하고 싶다", winner: "both", reason: "둘 다 숙소 현장 결제 요금이 있습니다. 숙소마다 제공 여부가 다릅니다." },
    { scenario: "같은 숙소를 가장 싸게 잡고 싶다", winner: "both", reason: "로그인한 채 세금 포함 총액을 같은 통화로 맞춰 비교하세요." },
  ],
  detailTable: [
    { label: "결제 방식", aValue: "숙소 결제·사전 청구·선결제", bValue: "지금·나중에·숙소에서 결제" },
    { label: "검색 가격의 세금", aValue: "요금 설명에 포함 여부 표시", bValue: "보통 제외, 설정으로 포함 표시", bigger: "a" },
    { label: "통화 추가 금액", aValue: "환전 수수료가 환율에 포함", bValue: "최대 5% (숙소 결제 제외)" },
    { label: "취소·환불 규정", aValue: "숙소의 취소·노쇼 정책", bValue: "숙소 약관 (수수료 대신 청구)" },
    { label: "회원 제도", aValue: "Genius 레벨 1~3, 평생 유지", bValue: "VIP 골드·플래티넘·다이아몬드" },
    { label: "적립", aValue: "Wallet 리워드", bValue: "AgodaCash·포인트맥스" },
    { label: "규모 (공식)", aValue: "숙박 옵션 2,800만 개+", bValue: "호텔·휴가용 숙소 600만여 개" },
    { label: "지원 언어", aValue: "43개, 24시간 지원", bValue: "39개, 24시간 고객센터" },
    { label: "본사", aValue: "암스테르담 (1996년 설립)", bValue: "싱가포르" },
  ],
  faq: [
    { q: "부킹닷컴이랑 아고다 어디가 더 싸요?", a: "항상 한쪽이 싸다는 근거는 없습니다. 날짜·회원 등급·결제 통화에 따라 달라지니, 로그인한 채 세금 포함 총액을 같은 통화로 비교하세요." },
    { q: "아고다 원화 결제하면 수수료 붙나요?", a: "붙을 수 있습니다. 청구 통화가 표시 통화와 다르면 최대 5%가 더해지고, '숙소에서 결제하기'는 제외입니다. 이 고지 미흡으로 2026년 7월 방송미디어통신위원회 과징금을 받았습니다." },
    { q: "부킹닷컴 Genius 등급 조건은 어떻게 되나요?", a: "가입하면 레벨 1(10%)입니다. 2년 안에 5회 예약하면 레벨 2(10~15%), 15회면 레벨 3(10~20%)이고 오른 레벨은 유지됩니다. 할인은 세금 제외 금액에 적용됩니다." },
    { q: "아고다 VIP 등급은 어떻게 올라가나요?", a: "완료 예약 수·지출액 등 아고다 기준으로 정해지며 바뀔 수 있습니다. 2025년 10월 생긴 다이아몬드는 전용 특가 최대 25%와 우선 고객 지원을 받습니다." },
    { q: "취소·환불은 누가 해 주나요?", a: "숙소 정책을 따릅니다. 부킹닷컴은 결제를 받은 쪽(숙소 또는 부킹닷컴)이 환불합니다. 아고다는 고객센터 등으로 요청하고, 취소 수수료를 아고다가 대신 청구할 수 있습니다." },
    { q: "'환불 불가' 요금은 정말 환불이 안 되나요?", a: "원칙적으로 안 됩니다. 공정위가 환불 불가 조항에 시정명령을 냈지만 법원이 취소했고 2023년 대법원에서 확정됐습니다. 일정이 불확실하면 무료 취소 요금을 고르세요." },
  ],
  relatedPicks: [
    { category: "travel", hub: "booking", label: "부킹닷컴 자세히" },
    { category: "travel", hub: "agoda", label: "아고다 자세히" },
    { category: "travel", hub: "hotelscombined", label: "호텔스컴바인으로 가격 비교" },
  ],
  relatedKeywords: [
    "부킹닷컴 아고다 비교",
    "숙소 예약 사이트 비교",
    "아고다 원화 결제 수수료",
    "아고다 나중에 결제 수수료",
    "부킹닷컴 Genius 등급",
    "아고다 VIP 등급",
    "해외 호텔 예약 환불",
    "호텔 세금 포함 가격",
  ],
  publishedAt: "2026-12-16",
  updatedAt: "2026-12-16",
};

// ===========================================================================
// 원티드 vs 리멤버
// ===========================================================================
const WANTED_VS_REMEMBER: Comparison = {
  slug: "wanted-vs-remember",
  title: "원티드 vs 리멤버 커리어 비교 — 합격 보상금·헤드헌터 제안 차이",
  metaTitle: "원티드 vs 리멤버 커리어 비교 — 합격 보상금·이직 제안 차이",
  shortTitle: "원티드 vs 리멤버",
  oneLiner: "합격 보상금은 원티드, 헤드헌터·채용담당자 제안은 리멤버 커리어가 강점입니다.",
  headline: "두 곳 모두 프로필을 올리고 현 직장 차단 설정부터 해 두세요.",
  description: "원티드와 리멤버 커리어 비교. 합격 보상금 조건과 세금, 제안을 보내는 쪽, 현 직장 숨기기, 연봉 정보 차이.",
  longIntro: [
    "원티드와 리멤버 커리어는 구직자에게 무료이고, 프로필을 올리면 기업이 먼저 제안하는 기능이 핵심입니다. 원티드는 채용 중인 기업이, 리멤버는 채용담당자와 헤드헌터가 제안을 보냅니다.",
    "합격 보상금 조건도 다릅니다. 원티드는 정규직 합격자 50만 원, 추천인도 50만 원이고 면접 제안 합격도 같습니다. 리멤버는 지급 대상 공고에 직접 지원해 입사한 경우에만 주고, 92일 안에 본인이 신청해야 합니다.",
  ],
  a: {
    name: "원티드", blurb: "합격 보상금 있는 채용 플랫폼. 연봉 정보 공개.",
    iconUrl: fav("wanted.co.kr"), emoji: "🎯", pickRef: { category: "jobs", hub: "wanted" },
    recommendedFor: ["합격 보상금을 확실히 받고 싶은 사람", "지인 추천 보상금을 받고 싶은 사람", "직군·연차별 예상 연봉을 볼 사람"],
    pros: ["정규직 합격 50만 원, 추천인도 50만 원", "면접 제안 합격도 같은 금액 지급", "원천징수 8.8%, 보상금은 원티드 부담", "제안 수락 전 이름·연락처 비공개", "내 이력서를 본 기업 목록 확인"],
    cons: ["현 직장은 '제외 기업'으로 직접 설정", "받은 제안은 30일 지나면 자동 거절", "헤드헌터 제안 안내는 없음"],
  },
  b: {
    name: "리멤버 커리어", blurb: "명함 앱 리멤버의 경력직 채용. 스카웃 제안.",
    iconUrl: fav("rememberapp.co.kr"), emoji: "📇", pickRef: { category: "jobs", hub: "remember-career" },
    recommendedFor: ["헤드헌터 제안을 받아 보고 싶은 경력직", "현 직장에 들키면 안 되는 사람", "희망 연봉 등 제안 조건을 걸어 둘 사람", "명함·커뮤니티를 리멤버로 쓰는 사람"],
    pros: ["채용담당자·헤드헌터 모두에게 공개", "승인된 기업 1만 곳 이상", "'재직 중' 회사엔 자동 비공개", "희망 연봉 등 제안 조건 설정", "제안으로 입사 시 합격 축하 선물"],
    cons: ["보상금은 지급 대상 공고만", "입사 92일 안에 직접 신청해야 지급", "원천징수 22%, 서류 3종 7일 내 제출", "프로필이 검색엔진에 보일 수 있음"],
  },
  scores: [
    { label: "합격 보상금", aScore: 9, bScore: 6, note: "원티드는 지원·제안 합격 모두 현금 50만 원. 리멤버는 대상 공고만, 92일 내 신청." },
    { label: "헤드헌터 제안", aScore: 6, bScore: 9, note: "리멤버는 채용담당자·헤드헌터 모두에게 공개. 원티드 제안은 채용 기업이 보냅니다." },
    { label: "현 직장에 안 들키기", aScore: 7, bScore: 9, note: "리멤버는 재직 회사에 자동 비공개. 원티드는 제외 기업을 직접 설정해야 합니다." },
    { label: "연봉 정보", aScore: 8, bScore: 4, note: "원티드는 직군·연차별 예상 연봉 공개. 리멤버 공식 연봉 통계는 확인하지 못했습니다." },
    { label: "제안 관리 기능", aScore: 8, bScore: 8, note: "원티드는 열람 기업 목록·수락 시 서류 통과, 리멤버는 선호 조건·거절 사유 전달." },
  ],
  pricing: [
    { plan: "구직자 이용", aPrice: "무료", bPrice: "무료" },
    { plan: "합격 보상금 (정규직)", aPrice: "합격자 50만 원 + 추천인 50만 원", bPrice: "대상 공고 표기 금액 (예: 50만 원)", note: "원티드도 공고에 따라 금액이 다를 수 있다고 안내합니다." },
    { plan: "계약직·인턴", aPrice: "계약직 각 10만, 인턴 전환 시 50만", bPrice: "지급 대상 공고 여부로 판단" },
    { plan: "50만 원 기준 실수령", aPrice: "45만 6천 원 (8.8%)", bPrice: "39만 원 (22%)" },
  ],
  scenarios: [
    { scenario: "지원해서 합격 보상금 꼭 받기", winner: "a", reason: "원티드는 정규직 합격 시 추천인이 없어도 50만 원을 줍니다." },
    { scenario: "이직 반반, 헤드헌터 제안은 받고 싶다", winner: "b", reason: "리멤버는 이직 의향을 켜 두면 헤드헌터에게도 프로필이 공개됩니다." },
    { scenario: "같은 업계라 현 직장에 들키면 곤란", winner: "b", reason: "리멤버는 재직 중 회사에 자동 비공개입니다. 원티드는 제외 기업을 추가하세요." },
    { scenario: "친구에게 좋은 자리를 소개하고 싶다", winner: "a", reason: "원티드는 지인이 정규직 합격하면 추천인에게도 50만 원을 줍니다." },
    { scenario: "내 직무·연차 시장 연봉부터 보기", winner: "a", reason: "원티드는 직군·연차별 예상 연봉을 공개합니다. 공고 기반 추정치입니다." },
  ],
  detailTable: [
    { label: "제안을 보내는 쪽", aValue: "채용 중인 기업", bValue: "채용담당자 + 헤드헌터", bigger: "b" },
    { label: "재직 회사 숨기기", aValue: "제외 기업 직접 설정", bValue: "자동 비공개 + 차단 추가", bigger: "b" },
    { label: "지원 후 보상금", aValue: "정규직 50만 원 (기본 정책)", bValue: "지급 대상 공고만", bigger: "a" },
    { label: "제안으로 입사 시", aValue: "현금 50만 원 (정규직)", bValue: "합격 축하 선물 (대상 포지션)", bigger: "a" },
    { label: "지인 추천 보상", aValue: "추천인 50만 원 (정규직)", bValue: "공식 도움말에서 확인 안 됨", bigger: "a" },
    { label: "보상금 신청", aValue: "93일 초과 재직 후 메일로", bValue: "입사 후 92일 안에 직접" },
    { label: "원천징수", aValue: "8.8%", bValue: "22%" },
    { label: "연봉 정보", aValue: "직군·연차별 예상 연봉", bValue: "희망 연봉을 제안 조건으로", bigger: "a" },
    { label: "함께 있는 서비스", aValue: "교육·이벤트, 프리랜서", bValue: "명함 관리, 직장인 커뮤니티" },
  ],
  faq: [
    { q: "원티드 합격 보상금 얼마인가요?", a: "정규직은 합격자·추천인 각 50만 원, 계약직은 각 10만 원, 인턴은 정규직 전환 때 50만 원입니다. 93일을 넘겨 재직한 뒤 안내 메일로 신청하면 다음 달 10일에 받습니다." },
    { q: "리멤버 커리어도 합격 보상금 주나요?", a: "지급 대상 공고에 직접 지원해 입사한 경우만 줍니다. 공고에 '합격 보상금 신청 가능'이 보이면 대상입니다. 입사일로부터 92일 안에 직접 신청해야 합니다." },
    { q: "합격 보상금에 세금을 떼나요?", a: "뗍니다. 원티드는 기타소득세 8.8%, 리멤버는 제세공과금 22%입니다. 50만 원 기준 실수령액은 원티드 45만 6천 원, 리멤버 39만 원입니다." },
    { q: "프로필 올리면 지금 회사가 알 수 있나요?", a: "설정으로 막을 수 있습니다. 리멤버는 '재직 중' 회사에 자동 비공개입니다. 원티드는 '프로필 열람 제외 기업'에 현 직장을 추가하고, 수락 전에는 이름 첫 글자와 경력·학력만 보입니다." },
    { q: "원티드 이력서 파일이 자동으로 공개되나요?", a: "구직 상태가 '현재 구직 중'·'관심 있음'이면 그렇습니다. 2026년 11월 공지로 이력서 파일이 자동 변환돼 인재풀에 노출됩니다. '전혀 관심 없음'으로 바꾸면 빠집니다." },
    { q: "입사 3개월 안에 퇴사하면 보상금은요?", a: "두 곳 모두 받을 수 없습니다. 원티드는 92일 이내 퇴사면 이미 받은 보상금도 돌려줘야 하고, 리멤버도 92일 재직을 채워야 지급합니다." },
  ],
  relatedPicks: [
    { category: "jobs", hub: "wanted", label: "원티드 자세히" },
    { category: "jobs", hub: "remember-career", label: "리멤버 커리어 자세히" },
  ],
  relatedChecklists: [{ slug: "resignation-30day-finance", label: "퇴사 후 30일 금융 체크리스트" }],
  relatedKeywords: [
    "원티드 리멤버 비교",
    "원티드 합격 보상금",
    "리멤버 합격 보상금",
    "리멤버 커리어 헤드헌터",
    "이직 플랫폼 추천",
    "경력직 이직 사이트",
    "회사 몰래 이직",
    "원티드 면접 제안",
    "원티드 연봉 정보",
  ],
  publishedAt: "2026-12-16",
  updatedAt: "2026-12-16",
};

// ===========================================================================
// 닥터나우 vs 굿닥
// ===========================================================================
const DOCTORNOW_VS_GOODOC: Comparison = {
  slug: "doctornow-vs-goodoc",
  title: "닥터나우 vs 굿닥 비교 — 비대면 진료·병원 예약 앱 어디가 맞나",
  metaTitle: "닥터나우 vs 굿닥 비교 — 비대면 진료·병원 예약 앱 차이",
  shortTitle: "닥터나우 vs 굿닥",
  oneLiner: "비대면 진료 신청은 닥터나우, 동네 병원 예약·미리접수는 굿닥이 강점입니다.",
  headline: "비대면 진료 신청 전, 최근 6개월 안에 그 병원 대면 진료를 받았는지 확인하세요.",
  description: "닥터나우와 굿닥 비교. 비대면 진료, 병원 예약·미리접수, 진료비·예방접종 가격 비교, 2026년 12월 24일 비대면진료 제도 변경.",
  longIntro: [
    "닥터나우와 굿닥은 둘 다 비대면 진료와 병원 찾기를 제공하지만 중심이 다릅니다. 닥터나우는 비대면 진료 신청, 굿닥은 제휴 병원 약 6천 곳의 예약·미리접수가 첫 기능입니다.",
    "2026년 12월 24일 개정 의료법이 시행돼 비대면 진료는 재진·의원급 중심이 됩니다. 마약류 처방은 금지되고, 약 배송은 섬·벽지 거주자·등록장애인 등으로 한정됩니다.",
  ],
  a: {
    name: "닥터나우", blurb: "비대면 진료 신청 중심. 진료비 비교·약국 지도.",
    iconUrl: fav("doctornow.co.kr"), emoji: "📞", pickRef: { category: "health", hub: "doctornow" },
    recommendedFor: ["밤·주말에 집에서 진료를 신청할 사람", "탈모·여드름 진료비를 비교할 사람", "후기·전문의 여부로 의사를 고를 사람", "야간·휴일 문 연 약국을 찾는 사람"],
    pros: ["365일 24시간 진료 신청 (전화·화상)", "진료 후기 110만 건+, 전문의 여부 확인", "탈모·여드름·다이어트 진료비 비교", "포인트로 진료비 할인", "AI 실시간 건강 상담"],
    cons: ["대면 예약은 다이어트 병원 등 일부", "일반 병원 미리접수·대기 현황 없음", "비대면 진료는 제도 범위 안에서만"],
  },
  b: {
    name: "굿닥", blurb: "병원 예약·미리접수 중심. 예방접종 가격 비교.",
    iconUrl: fav("goodoc.co.kr"), emoji: "🏥", pickRef: { category: "health", hub: "goodoc" },
    recommendedFor: ["동네 병원 대기를 줄이고 싶은 사람", "아이 접수·접종을 한 앱에서 볼 부모", "예방접종 가격을 비교할 사람", "카카오톡에서 병원을 예약할 사람"],
    pros: ["미리접수·실시간 대기 현황 (제휴 병원)", "카카오톡 예약하기·카카오맵 연동", "예방접종·진료 항목 가격 비교", "자녀 추가 접수·접종검진수첩", "병·의원 7만 곳, 리뷰 60만 건 이상"],
    cons: ["미리접수는 제휴 병원(약 6천 곳)만", "비대면 진료 이용 규모 공개 자료 없음", "가격 비교는 예방접종·일부 항목 중심"],
  },
  scores: [
    { label: "병원 예약·미리접수", aScore: 5, bScore: 9, note: "굿닥은 미리접수·대기 현황·카카오 예약 제공. 닥터나우 방문 예약은 다이어트 병원 중심." },
    { label: "비대면 진료 신청", aScore: 9, bScore: 7, note: "둘 다 24시간 신청·화상 진료. 닥터나우는 후기 110만 건, 분기 91만 건 처리를 공개." },
    { label: "가족·아이 관리", aScore: 6, bScore: 9, note: "굿닥은 자녀 추가 접수·접종 알림, 닥터나우는 소아과 비대면 진료 신청." },
    { label: "진료비·가격 비교", aScore: 8, bScore: 8, note: "닥터나우는 탈모·여드름·다이어트 진료비, 굿닥은 독감·HPV 등 예방접종 가격." },
    { label: "병원·약국 찾기", aScore: 8, bScore: 9, note: "굿닥은 병·의원 7만 곳·리뷰 60만 건·문 연 병원과 약국, 닥터나우는 약국 지도." },
  ],
  pricing: [
    { plan: "앱 이용", aPrice: "무료", bPrice: "무료" },
    { plan: "진료비·약값", aPrice: "병원·약국에 내는 금액", bPrice: "병원·약국에 내는 금액 (간편 결제)", note: "건강보험 진료는 본인부담금, 비급여는 병원이 정한 금액입니다." },
    { plan: "할인", aPrice: "포인트로 진료비 할인", bPrice: "공식 안내에서 확인 안 됨" },
  ],
  scenarios: [
    { scenario: "밤에 감기 기운, 집에서 진료 신청", winner: "a", reason: "24시간 진료 신청이 중심입니다. 12월 24일부터 재진·지역 조건이 붙습니다." },
    { scenario: "아이 소아과 대기 줄이 걱정된다", winner: "b", reason: "굿닥은 미리접수·실시간 대기 현황·자녀 추가 접수를 제공합니다." },
    { scenario: "독감·HPV 접종 가격 비교", winner: "b", reason: "굿닥은 예방접종 항목별 주변 병원 가격을 비교하고 예약합니다." },
    { scenario: "탈모·여드름 진료비 먼저 보기", winner: "a", reason: "닥터나우는 탈모·여드름·다이어트 진료비 비교를 제공합니다." },
    { scenario: "다니던 의원에서 비대면 재진", winner: "both", reason: "그 의원이 어느 앱에서 비대면 진료를 받는지 양쪽에서 검색해 보세요." },
  ],
  detailTable: [
    { label: "앱의 중심 기능", aValue: "비대면 진료 신청", bValue: "병원 예약·미리접수" },
    { label: "비대면 진료", aValue: "24시간, 병원에서 전화·화상", bValue: "24시간, 화상·음성 진료" },
    { label: "대면 진료 예약", aValue: "다이어트 병원 방문 예약 등", bValue: "예약·미리접수·대기 현황", bigger: "b" },
    { label: "외부 연동", aValue: "공식 안내에서 확인 안 됨", bValue: "카카오톡·카카오맵 (제휴 병원)", bigger: "b" },
    { label: "가격 비교 대상", aValue: "탈모·여드름·다이어트 진료비", bValue: "예방접종·진료 항목" },
    { label: "후기·병원 정보", aValue: "진료 후기 110만 건+", bValue: "병·의원 7만 곳, 리뷰 60만+" },
    { label: "가족 기능", aValue: "소아과 진료 신청", bValue: "자녀 접수·접종검진수첩", bigger: "b" },
    { label: "건강 상담", aValue: "AI 실시간 상담", bValue: "공식 앱 설명에 없음" },
    { label: "누적 다운로드", aValue: "940만+ (2026년 11월 발표)", bValue: "1,500만 (구글 플레이 설명)" },
  ],
  faq: [
    { q: "닥터나우랑 굿닥 중 비대면 진료는 어디가 나은가요?", a: "비대면 진료가 주 목적이면 닥터나우가 맞습니다. 후기·전문의 여부 확인·진료비 비교를 비대면 진료 중심으로 제공합니다. 굿닥도 24시간 비대면 진료가 됩니다." },
    { q: "비대면 진료 초진도 되나요?", a: "12월 24일부터는 재진 중심입니다. 10월 입법예고안에는 초진은 주소지와 같은 시·도 의원에서, 처방은 원칙적으로 7일 이내로 하는 안이 담겼습니다. 최종 기준은 복지부 발표를 확인하세요." },
    { q: "비대면 진료 받으면 약 배송도 되나요?", a: "누구나 되지는 않습니다. 섬·벽지 거주자, 장기요양 수급자, 등록장애인, 감염병 확진자, 희귀질환자 등만 됩니다. 나머지는 고른 약국에서 직접 받습니다." },
    { q: "비대면 진료로 처방이 안 되는 약도 있나요?", a: "마약류 의약품은 처방할 수 없습니다. 환자 정보가 부족하면 약 종류와 일수도 제한될 수 있고, 처방은 진료한 의사가 판단합니다." },
    { q: "굿닥 미리접수는 모든 병원에서 되나요?", a: "아닙니다. 굿닥 제휴 병원(2025년 12월 기준 약 6천 곳)에서만 됩니다. 카카오에서는 '카카오와 굿닥의 제휴 병원' 배너로 확인합니다." },
    { q: "비대면 진료 앱도 정부 규제를 받나요?", a: "받습니다. 중개 플랫폼은 신고제·인증제와 의료광고 사전심의 대상이고, 의료적 판단에 영향을 주는 행위를 할 수 없습니다." },
  ],
  relatedPicks: [
    { category: "health", hub: "doctornow", label: "닥터나우 자세히" },
    { category: "health", hub: "goodoc", label: "굿닥 자세히" },
    { category: "health", hub: "ddocdoc", label: "똑닥 자세히" },
  ],
  relatedKeywords: [
    "닥터나우 굿닥 비교",
    "비대면 진료 앱",
    "비대면 진료 초진",
    "비대면 진료 약 배송",
    "병원 미리접수 앱",
    "굿닥 미리접수",
    "닥터나우 진료비",
    "비대면진료 12월 24일",
    "소아과 예약 앱",
  ],
  publishedAt: "2026-12-16",
  updatedAt: "2026-12-16",
};

// ===========================================================================
// DeepL vs 파파고
// ===========================================================================
const DEEPL_VS_PAPAGO: Comparison = {
  slug: "deepl-vs-papago",
  title: "딥엘 vs 파파고 (DeepL vs Papago) — 무료 한도·요금",
  metaTitle: "딥엘 vs 파파고 (DeepL vs Papago) 비교 — 무료 한도·요금",
  shortTitle: "DeepL vs 파파고",
  oneLiner: "무료 문서 번역·한글 파일·여행 회화는 파파고, 다양한 언어·파일 형식은 DeepL이 강점입니다.",
  headline: "중요한 문장은 두 번역기에 넣고 뜻이 다른 부분만 원문과 대조하세요.",
  description: "DeepL과 파파고 비교. 무료 한도, 문서·한글(HWPX) 번역, 지원 언어 수, 유료 요금, 무료 사용 시 데이터 학습 정책 차이.",
  longIntro: [
    "DeepL은 독일 DeepL SE, 파파고는 네이버의 번역기입니다. 무료 범위가 다릅니다. DeepL 무료는 텍스트 월 5만 자·파일 월 1개, 파파고는 로그인하면 문서 월 20개·이미지 월 30회가 무료입니다.",
    "DeepL은 114개 언어를 지원하고, 유료 플랜에서 HTML·자막(SRT) 같은 파일도 번역합니다. 파파고는 14개 언어지만 한글(HWPX) 파일 번역과 대화·오프라인 번역을 무료로 제공합니다.",
  ],
  a: {
    name: "DeepL", blurb: "독일 DeepL SE 번역기. 114개 언어.",
    iconUrl: fav("deepl.com"), emoji: "🌐", pickRef: { category: "ai", hub: "deepl" },
    recommendedFor: ["파파고에 없는 언어를 번역할 사람", "HTML·SRT·XLIFF 파일을 다루는 실무자", "업무 문서를 매달 많이 번역할 사람", "Word·브라우저 안에서 번역할 사람"],
    pros: ["도움말 기준 114개 언어", "유료는 HTML·SRT·XLIFF·Excel 지원", "유료는 번역 내용을 학습에 안 씀", "앱 카메라·이미지 번역 (계정 필요)", "유료 플랜 실시간 음성 번역 30분"],
    cons: ["무료는 파일 월 1개, 편집 불가", "무료 입력 내용은 학습에 쓰일 수 있음", "한글(HWP·HWPX) 파일 미지원", "유로·달러 요금이라 환율 영향"],
  },
  b: {
    name: "파파고", blurb: "네이버 번역기. 무료 문서·이미지 번역.",
    iconUrl: fav("papago.naver.com"), emoji: "🦜", pickRef: { category: "ai", hub: "papago" },
    recommendedFor: ["PDF·한글 문서를 무료로 자주 번역할 사람", "여행 중 대화·카메라 번역이 필요한 사람", "데이터 없이 오프라인 번역할 사람", "강의·회의 녹음 파일을 번역할 사람"],
    pros: ["로그인 시 문서 월 20개·이미지 월 30회", "한글(HWPX) 파일 번역 지원", "대화 번역 무료, 한·영·일·중 오프라인", "원화 요금, 1개월 무료 체험", "플러스는 번역 데이터 즉시 파기"],
    cons: ["지원 언어 14개", "무료 문서는 한↔영·일·중만", "무료 용어집 1개, 용어 10개까지", "웹사이트 번역 종료 (웨일로 대체)"],
  },
  scores: [
    { label: "지원 언어 수", aScore: 10, bScore: 5, note: "DeepL 114개, 파파고 14개(힌디어·포르투갈어는 영어와만). 2026년 12월 확인." },
    { label: "무료 문서·이미지", aScore: 4, bScore: 9, note: "DeepL 무료는 파일 월 1개(5MB), 파파고는 문서 월 20개·이미지 월 30회." },
    { label: "파일 형식 폭", aScore: 9, bScore: 6, note: "DeepL 유료는 HTML·SRT·XLIFF 등 다양. 한글(HWPX)은 파파고만 지원." },
    { label: "여행·대화 (모바일)", aScore: 5, bScore: 9, note: "파파고는 대화 번역 무료·오프라인 지원. DeepL 실시간 음성(Voice)은 유료." },
    { label: "유료 데이터 보호", aScore: 9, bScore: 9, note: "DeepL 유료는 학습 미사용·SOC 2·ISO 27001, 파파고 플러스는 즉시 파기." },
  ],
  pricing: [
    { plan: "무료", aPrice: "텍스트 월 5만 자, 파일 월 1개", bPrice: "문서 월 20개·이미지 월 30회", note: "파파고 텍스트는 비로그인 1회 3,000자." },
    { plan: "개인 유료", aPrice: "월 €8.99 (연간 결제 시 €7.49)", bPrice: "Basic 월 13,000원, 문서 30개", note: "DeepL Individual 월 30만 자·파일 3개. 파파고 Basic 연 132,000원, 텍스트 무제한·문서 30개·이미지 100개. DeepL은 독일 유로 표시 기준." },
    { plan: "팀", aPrice: "사용자당 월 €29.99 (연 €24.99)", bPrice: "Standard 1인 월 40,000원, 문서 70개", note: "DeepL Team 월 100만 자. 파파고 Standard 연 408,000원, 문서 70개, 최대 100명." },
    { plan: "대용량", aPrice: "사용자당 월 €59.99 (연 €49.99)", bPrice: "Advanced 1인 월 75,000원, 문서 150개", note: "DeepL Business 글자 수 무제한(공정사용). 파파고 Advanced 연 762,000원, 문서 150개·이미지 1,000개." },
  ],
  scenarios: [
    { scenario: "영어 논문 PDF 여러 편 무료 번역", winner: "b", reason: "파파고는 로그인하면 문서 월 20개가 무료, DeepL 무료는 월 1개입니다." },
    { scenario: "한글(HWPX) 파일을 영어로", winner: "b", reason: "파파고는 HWPX를 지원하고, DeepL 지원 형식에는 한글 파일이 없습니다." },
    { scenario: "일본 여행 중 대화·메뉴판 번역", winner: "b", reason: "파파고 앱은 대화·카메라 번역이 무료이고 오프라인 언어팩도 있습니다." },
    { scenario: "폴란드어처럼 파파고에 없는 언어", winner: "a", reason: "DeepL은 114개 언어를 지원합니다." },
    { scenario: "자막(SRT)·HTML 파일 통째 번역", winner: "a", reason: "DeepL 유료 플랜은 SRT·HTML·XLIFF 파일을 번역합니다." },
  ],
  detailTable: [
    { label: "운영사", aValue: "DeepL SE (독일)", bValue: "네이버 (한국)" },
    { label: "지원 언어", aValue: "114개", bValue: "14개", bigger: "a" },
    { label: "무료 텍스트", aValue: "월 5만 자", bValue: "1회 3,000자 (비로그인)" },
    { label: "무료 문서 번역", aValue: "월 1개, 5MB, 편집 불가", bValue: "월 20개, 2만 자·20MB", bigger: "b" },
    { label: "한글(HWPX) 파일", aValue: "지원 안 함", bValue: "지원", bigger: "b" },
    { label: "음성·대화", aValue: "실시간 음성(Voice)은 유료", bValue: "대화 무료, 음성 파일 월 30분", bigger: "b" },
    { label: "오프라인 번역", aValue: "공식 안내에서 확인 안 됨", bValue: "한·영·일·중 (앱)", bigger: "b" },
    { label: "무료 사용 시 데이터", aValue: "학습에 쓰일 수 있음", bValue: "'품질 개선 동의' 별도 메뉴" },
    { label: "개인 유료 최저가", aValue: "연간 결제 시 월 €7.49", bValue: "연간 결제 시 월 11,000원" },
  ],
  faq: [
    { q: "DeepL이랑 파파고 무료로 얼마나 쓸 수 있나요?", a: "DeepL 무료는 텍스트 월 5만 자, 파일 월 1개(5MB)입니다. 파파고는 비로그인 1회 3,000자, 로그인하면 문서 월 20개·이미지 월 30회·음성 파일 월 30분이 무료입니다." },
    { q: "PDF나 한글 파일 번역은 어디가 좋나요?", a: "한글(HWPX)은 파파고만 됩니다. PDF·Word는 둘 다 되지만 무료는 파파고가 월 20개로 넉넉합니다. 단, 파파고 무료 문서는 한국어와 영어·일본어·중국어 사이만 됩니다." },
    { q: "DeepL이랑 파파고 중 어디가 더 정확한가요?", a: "단정할 공식 비교 자료는 없습니다. 중요한 문장은 두 번역기에 넣고 다르게 나온 부분만 원문과 대조하세요. 전문용어는 두 서비스 모두 용어집으로 고정할 수 있습니다." },
    { q: "회사 자료를 번역기에 넣어도 되나요?", a: "무료 버전엔 넣지 마세요. DeepL 무료 약관은 입력 내용을 학습에 쓸 수 있다며 기밀·개인정보 입력을 금지합니다. DeepL 유료는 학습에 쓰지 않고, 파파고 플러스는 즉시 파기한다고 밝힙니다." },
    { q: "DeepL 유료랑 파파고 플러스 요금은 얼마인가요?", a: "DeepL Individual은 월 €8.99, 연간 결제 시 월 €7.49(월 30만 자·파일 3개)입니다. 파파고 플러스 Basic은 월 13,000원(텍스트 무제한·문서 30개·이미지 100개)입니다." },
    { q: "해외여행 갈 때는 어느 앱이 좋나요?", a: "여행 회화는 파파고가 맞습니다. 대화·음성 번역이 무료이고, 한·영·일·중은 오프라인 언어팩으로 인터넷 없이 됩니다. 파파고에 없는 언어는 DeepL 카메라 번역을 함께 쓰세요." },
  ],
  relatedPicks: [
    { category: "ai", hub: "deepl", label: "DeepL 자세히" },
    { category: "ai", hub: "papago", label: "파파고 자세히" },
  ],
  relatedKeywords: [
    "DeepL 파파고 비교",
    "딥엘 파파고 차이",
    "번역기 추천",
    "PDF 번역 무료",
    "한글 파일 번역",
    "DeepL 무료 한도",
    "파파고 문서 번역",
    "파파고 플러스 가격",
    "DeepL 요금",
    "번역기 개인정보",
  ],
  publishedAt: "2026-12-16",
  updatedAt: "2026-12-16",
};

// ===========================================================================
// 전체 export
// ===========================================================================
export const COMPARISONS: Comparison[] = [
  CHATGPT_VS_CLAUDE,
  CHATGPT_VS_GEMINI,
  CLAUDE_VS_GEMINI,
  MIDJOURNEY_VS_DALLE,
  CURSOR_VS_COPILOT,
  SUNO_VS_UDIO,
  DIDIMDOL_VS_BOGEUMJARI,
  BEOTIMMOK_VS_BANK,
  YOUTH_DREAM_VS_GENERAL,
  NORANUMBRELLA_VS_IRP,
  SIMPLE_VS_GENERAL_TAX,
  UPBIT_VS_BITHUMB,
  UPBIT_VS_COINONE,
  KORBIT_VS_COINONE,
  HOGANGNONO_VS_ZIGBANG,
  YANOLJA_VS_YEOGI,
  COUPANG_VS_NAVER_SHOPPING,
  ELEVENST_VS_GMARKET,
  KMONG_VS_SOOMGO,
  JOBKOREA_VS_SARAMIN,
  INFLEARN_VS_CLASS101,
  SKYSCANNER_VS_GOOGLE_FLIGHTS,
  HOTELSCOMBINED_VS_TRIVAGO,
  BOOKING_VS_AGODA,
  WANTED_VS_REMEMBER,
  DOCTORNOW_VS_GOODOC,
  DEEPL_VS_PAPAGO,
];

export function getComparison(slug: string): Comparison | undefined {
  return COMPARISONS.find((c) => c.slug === slug);
}

export function totalComparisonCount(): number {
  return COMPARISONS.length;
}
