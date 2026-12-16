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
  title: "ChatGPT vs Claude 한국 사용 비교 — 가격·한국어·코딩·이미지·보안 한눈에",
  metaTitle: "ChatGPT vs Claude 한국 사용 비교",
  shortTitle: "ChatGPT vs Claude",
  oneLiner: "이미지·웹 검색·다목적은 ChatGPT, 코딩·긴 글·기밀 처리는 Claude 가 유리합니다.",
  headline: "둘 다 월 $20 동일. 본인 작업 비중이 어디 있는지로 갈립니다.",
  description:
    "ChatGPT 와 Claude 를 한국 사용자 관점에서 비교한 통합 가이드. 가격·한국어 품질·코딩·이미지 생성·회사 기밀 안전성·학생 할인까지. 본인 사용 시나리오별 추천 + 자주 묻는 질문.",
  longIntro: [
    "ChatGPT 와 Claude 는 한국에서 가장 많이 비교되는 두 AI 도구입니다. 기본 유료 플랜은 둘 다 월 $20 동일하지만 능력의 강점 영역이 명확히 다릅니다.",
    "한국에서 가입·결제 모두 가능하며, 한국어 답변 품질은 둘 다 충분히 자연스럽지만 영어 대비 토큰 소모가 2~3배 큽니다. 본인 사용 비중이 이미지·웹 검색·다목적이면 ChatGPT, 코딩·긴 문서·기밀 처리가 많으면 Claude 를 선택하는 것이 일반적인 결론입니다.",
    "이 가이드는 가격·점수·시나리오·자주 묻는 질문을 시각적으로 정리해 본인 결정을 빠르게 돕는 것이 목적입니다.",
  ],
  a: {
    name: "ChatGPT",
    blurb: "OpenAI 가 만든 가장 대중적인 AI. 이미지 생성·웹 검색·음성 대화·플러그인까지 다목적.",
    emoji: "💬",
    iconUrl: "https://www.google.com/s2/favicons?domain=openai.com&sz=128",
    pickRef: { category: "ai", hub: "chatgpt" },
    recommendedFor: [
      "이미지 생성 (DALL-E) 을 자주 쓰는 사람",
      "웹 검색·실시간 정보가 필요한 사람",
      "음성 대화·다양한 기능을 한 도구에서 쓰고 싶은 사람",
      "Custom GPTs·플러그인을 활용하는 사람",
    ],
    pros: [
      "이미지 생성 (DALL-E 3) 내장",
      "웹 브라우징·실시간 검색 강력",
      "음성 대화 자연스러움",
      "Custom GPTs·플러그인 생태계 넓음",
      "한국 사용자 수가 많아 자료·노하우 풍부",
    ],
    cons: [
      "코딩 능력이 Claude 대비 약함",
      "긴 글·문서 분석에서 답변 일관성 떨어짐",
      "데이터 보관 정책이 Claude 보다 명시적이지 않음",
    ],
  },
  b: {
    name: "Claude",
    blurb: "Anthropic 이 만든 AI. 코딩·긴 문서 분석·기밀 처리에 강함.",
    emoji: "🧠",
    iconUrl: "https://www.google.com/s2/favicons?domain=claude.ai&sz=128",
    pickRef: { category: "ai", hub: "claude" },
    recommendedFor: [
      "코드를 자주 작성하거나 디버깅하는 사람",
      "긴 문서 (계약서·논문·기술 문서) 를 분석하는 사람",
      "회사 기밀·민감 정보를 다루는 사람",
      "한국어 글쓰기 품질을 중시하는 사람",
    ],
    pros: [
      "코딩 능력 가장 강한 평가 (2026 기준)",
      "긴 글·문서 분석에서 답변 일관성 우수",
      "데이터 자동 삭제 정책 (3개월 이내) 명시",
      "한국어 글쓰기 자연스러움 평가 우세",
      "Artifacts 기능으로 결과물 시각화·편집",
    ],
    cons: [
      "이미지 생성 기능 없음",
      "웹 브라우징·실시간 검색 제한적",
      "음성 대화·플러그인 생태계 좁음",
      "Custom GPTs 같은 사용자 정의 봇 시스템 없음",
    ],
  },
  scores: [
    { label: "코딩 능력", aScore: 8, bScore: 10, note: "Claude 가 2026 평가에서 우세" },
    { label: "긴 글·문서 분석", aScore: 7, bScore: 9 },
    { label: "한국어 답변 자연스러움", aScore: 8, bScore: 9 },
    { label: "이미지 생성", aScore: 9, bScore: 0, note: "Claude 는 이미지 생성 불가" },
    { label: "웹 검색·실시간 정보", aScore: 9, bScore: 5 },
    { label: "음성 대화", aScore: 9, bScore: 3 },
    { label: "데이터 보안·기밀 처리", aScore: 7, bScore: 9, note: "Claude 자동 삭제 정책" },
    { label: "생태계·자료 풍부도", aScore: 10, bScore: 7 },
  ],
  pricing: [
    { plan: "무료 플랜", aPrice: "사용 가능", bPrice: "사용 가능", note: "사용량 제한 있음" },
    { plan: "유료 (기본)", aPrice: "월 $20 (Plus)", bPrice: "월 $20 (Pro)" },
    { plan: "상위 플랜", aPrice: "월 $200 (Pro)", bPrice: "월 $100~200 (Max)" },
    { plan: "한국 결제 시 부가세", aPrice: "+10%", bPrice: "+10%" },
    { plan: "학생 할인 (한국)", aPrice: "없음", bPrice: "없음", note: "두 곳 다 한국 학생 직접 할인 없음" },
  ],
  scenarios: [
    {
      scenario: "본인이 학생·직장인이고 글쓰기·번역·요약이 주 사용처",
      winner: "b",
      reason: "Claude 가 한국어 답변 자연스러움과 긴 글 일관성에서 우세",
    },
    {
      scenario: "본인이 이미지 생성·웹 검색을 자주 한다면",
      winner: "a",
      reason: "ChatGPT 내장 DALL-E·웹 브라우징이 강력함. Claude 는 이미지 생성 불가",
    },
    {
      scenario: "본인이 개발자이고 코드 작성·디버깅이 주 사용처",
      winner: "b",
      reason: "Claude 가 2026 평가에서 코딩 능력 가장 높음",
    },
    {
      scenario: "본인이 회사 기밀·민감 정보를 다룬다",
      winner: "b",
      reason: "Anthropic 데이터 3개월 자동 삭제 정책이 명시적",
    },
    {
      scenario: "본인이 음성 대화·여러 기능을 한 도구에서 쓰고 싶다",
      winner: "a",
      reason: "ChatGPT 음성 대화·플러그인·Custom GPTs 생태계가 가장 넓음",
    },
    {
      scenario: "본인이 처음 시작하고 자료·노하우를 찾기 쉬워야 한다",
      winner: "a",
      reason: "한국 사용자 수가 많아 블로그·유튜브 노하우가 풍부",
    },
    {
      scenario: "본인이 둘 중 어느 하나만 골라야 한다 — 종합 추천",
      winner: "both",
      reason: "글쓰기·코딩 중심이면 Claude, 다목적이면 ChatGPT. 본인 작업 비중으로 결정",
    },
  ],
  detailTable: [
    { label: "출시 회사", aValue: "OpenAI (미국)", bValue: "Anthropic (미국)" },
    { label: "한국 가입·결제", aValue: "가능", bValue: "가능" },
    { label: "한국어 인터페이스", aValue: "지원", bValue: "지원" },
    { label: "무료 플랜", aValue: "있음", bValue: "있음" },
    { label: "기본 유료 가격", aValue: "월 $20", bValue: "월 $20" },
    { label: "이미지 생성", aValue: "DALL-E 3 내장", bValue: "없음" },
    { label: "웹 검색", aValue: "지원 (실시간)", bValue: "제한적" },
    { label: "음성 대화", aValue: "지원", bValue: "제한적" },
    { label: "코드 작성", aValue: "양호", bValue: "최상", bigger: "b" },
    { label: "컨텍스트 윈도우", aValue: "128K (Plus)", bValue: "200K (Pro)", bigger: "b" },
    { label: "데이터 보관", aValue: "옵트아웃 가능", bValue: "3개월 자동 삭제", bigger: "b" },
    { label: "API 제공", aValue: "있음", bValue: "있음" },
    { label: "Custom GPTs·플러그인", aValue: "있음", bValue: "없음", bigger: "a" },
  ],
  faq: [
    {
      q: "두 개 다 구독하면 좋을까요?",
      a: "본인이 코딩·글쓰기 + 이미지 생성을 모두 자주 한다면 둘 다 구독하는 게 효율적입니다. 월 $40 (약 6만원) 이지만 작업 시간 절약이 비용보다 큽니다. 한 가지만 골라야 한다면 본인 작업의 60% 이상 비중을 차지하는 쪽을 선택합니다.",
    },
    {
      q: "회사 기밀을 입력해도 되나요?",
      a: "Claude 는 모든 사용자 데이터를 3개월 이내 자동 삭제하는 정책을 명시합니다. ChatGPT 는 설정에서 학습 데이터 사용을 옵트아웃할 수 있습니다. 그래도 진짜 기밀은 가명화 후 입력하거나 Team·Enterprise 플랜의 학습 거부 옵션을 활성화하는 게 안전합니다.",
    },
    {
      q: "한국어 답변 품질이 정말 차이가 나나요?",
      a: "둘 다 충분히 자연스럽지만, 긴 글·기술 문서에서는 Claude 가 일관성·문체 면에서 우세하다는 평가가 많습니다. 짧은 질문·간단한 답변은 둘 다 비슷한 품질입니다.",
    },
    {
      q: "한국에서 학생 할인 받을 수 있나요?",
      a: "두 곳 다 한국 학생에게 직접 할인을 제공하지 않습니다. 호주·콜롬비아 등 일부 국가만 ChatGPT Student 프로그램 적용. 한국 학생은 정상가로 사용하거나 그룹 공유 같은 변형 방식을 고려해야 합니다.",
    },
    {
      q: "한국어로 사용하면 토큰을 더 많이 쓴다고 하던데 사실인가요?",
      a: "사실입니다. 한국어·중국어 등은 영어 대비 토큰 소모가 2~3배 큽니다. API 사용 시 비용이 그만큼 증가하지만, 정액 구독(Plus·Pro) 사용자는 직접 비용 차이를 느끼지 않습니다. 최근 모델들은 한국어 효율을 개선하는 추세입니다.",
    },
    {
      q: "둘 중 더 빠른 건 어느 쪽인가요?",
      a: "응답 속도는 비슷하며 시점·서버 부하에 따라 다릅니다. ChatGPT 가 음성 대화에서 약간 더 빠르고, Claude 가 긴 문서 처리에서 효율적입니다.",
    },
    {
      q: "한국에서 결제 시 부가세가 추가되나요?",
      a: "네. 한국 IP·카드 사용 시 부가세 10% 가 자동 추가되어 실제 결제액은 약 $22 입니다. 본인 월 비용을 정확히 계산할 때 반영해야 합니다.",
    },
    {
      q: "Gemini·Perplexity·Grok 같은 다른 AI 와도 비교됩니까?",
      a: "Gemini 는 Google 생태계 연동·Grok 은 X(트위터) 연동·Perplexity 는 검색 특화입니다. 본인 작업 환경에 따라 다릅니다. 이 가이드는 가장 많이 비교되는 ChatGPT 와 Claude 두 도구에 한정합니다.",
    },
  ],
  relatedPicks: [
    { category: "ai", hub: "chatgpt", label: "ChatGPT 자세히" },
    { category: "ai", hub: "claude", label: "Claude 자세히" },
    { category: "ai", hub: "gemini", label: "Gemini" },
    { category: "ai", hub: "perplexity", label: "Perplexity" },
  ],
  relatedChecklists: [
    { slug: "ai-side-income-start", label: "AI 도구로 첫 부수입 시작" },
    { slug: "freelance-first-contract", label: "외주·프리랜서 첫 계약" },
  ],
  relatedKeywords: [
    "ChatGPT vs Claude",
    "ChatGPT Claude 비교",
    "ChatGPT Claude 한국어",
    "Claude Pro 가격",
    "ChatGPT Plus 가격",
    "AI 도구 추천",
    "한국 AI 사용",
    "ChatGPT Claude 보안",
    "Claude 코딩",
    "AI 학생 할인",
  ],
  publishedAt: TODAY,
  updatedAt: TODAY,
};

// 도메인 → favicon URL 헬퍼 (구글 favicon 서비스, 128px)
const fav = (domain: string) => `https://www.google.com/s2/favicons?domain=${domain}&sz=128`;

// ===========================================================================
// 2. ChatGPT vs Gemini
// ===========================================================================
const CHATGPT_VS_GEMINI: Comparison = {
  slug: "chatgpt-vs-gemini",
  title: "ChatGPT vs Gemini 한국 사용 비교 — Google 통합·이미지·코딩 한눈에",
  metaTitle: "ChatGPT vs Gemini 한국 사용 비교",
  shortTitle: "ChatGPT vs Gemini",
  oneLiner: "Google 생태계(Gmail·Docs·Drive) 사용자는 Gemini, 그 외 다목적은 ChatGPT 가 유리합니다.",
  headline: "Google 계정·Workspace 를 매일 쓰면 Gemini, 자료 풍부함·플러그인이 필요하면 ChatGPT.",
  description: "ChatGPT 와 Gemini 의 한국 사용자 비교. 가격·한국어·이미지 생성·코딩·Google 통합·검색·자료 풍부도까지 시나리오별 추천.",
  longIntro: [
    "ChatGPT 와 Gemini 는 한국에서 양강 구도를 이루는 AI 도구이지만 강점이 다릅니다. ChatGPT 는 자료·노하우·플러그인 생태계가 가장 넓고, Gemini 는 Gmail·Drive·Docs 같은 Google 생태계와 자동 연동되어 직장인 효율이 높습니다.",
    "한국 결제·가입 모두 가능. 기본 유료 플랜은 ChatGPT Plus 월 $20, Gemini Advanced 월 $19.99 로 거의 동일. 본인 평소 사용 환경에 따라 선택이 갈립니다.",
  ],
  a: {
    name: "ChatGPT", blurb: "OpenAI 가 만든 가장 대중적인 AI. 이미지·웹 검색·플러그인까지 다목적.",
    iconUrl: fav("openai.com"), emoji: "💬", pickRef: { category: "ai", hub: "chatgpt" },
    recommendedFor: ["자료·노하우 풍부함이 필요한 사람", "이미지 생성·웹 검색 자주 사용", "Custom GPTs·플러그인 활용"],
    pros: ["이미지 생성 (DALL-E 3) 강력", "Custom GPTs·플러그인 생태계 최대", "한국 사용자 자료·후기 풍부"],
    cons: ["Google 생태계 연동 없음", "Gemini 대비 컨텍스트 윈도우 작음"],
  },
  b: {
    name: "Gemini", blurb: "Google 이 만든 AI. Gmail·Docs·Drive 자동 통합, 긴 컨텍스트 윈도우.",
    iconUrl: fav("gemini.google.com"), emoji: "✨", pickRef: { category: "ai", hub: "gemini" },
    recommendedFor: ["Gmail·Docs·Drive 매일 쓰는 직장인", "Google Workspace 사용자", "긴 문서·논문 분석"],
    pros: ["Google 앱 자동 연동 (Gmail·Drive·Docs)", "컨텍스트 윈도우 매우 큼 (1M~2M 토큰)", "Workspace 통합 시 무료 사용 가능"],
    cons: ["플러그인·Custom Bot 생태계 좁음", "한국 사용자 자료가 ChatGPT 대비 적음"],
  },
  scores: [
    { label: "Google 앱 통합", aScore: 3, bScore: 10 },
    { label: "이미지 생성", aScore: 9, bScore: 8 },
    { label: "긴 문서 분석", aScore: 7, bScore: 10, note: "Gemini 컨텍스트 윈도우 1M+" },
    { label: "한국어 답변", aScore: 8, bScore: 8 },
    { label: "코딩 능력", aScore: 8, bScore: 8 },
    { label: "생태계·자료 풍부도", aScore: 10, bScore: 6 },
  ],
  pricing: [
    { plan: "무료 플랜", aPrice: "사용 가능", bPrice: "사용 가능" },
    { plan: "유료 (기본)", aPrice: "월 $20 (Plus)", bPrice: "월 $19.99 (Advanced)" },
    { plan: "Workspace 통합", aPrice: "별도 없음", bPrice: "Workspace 사용자 무료 옵션 있음" },
  ],
  scenarios: [
    { scenario: "본인이 Gmail·Drive·Docs 를 매일 쓴다", winner: "b", reason: "Gemini 가 메일·문서를 직접 읽고 답해 효율 큼" },
    { scenario: "본인이 이미지 생성·웹 검색·플러그인을 자주 쓴다", winner: "a", reason: "ChatGPT 의 다목적 기능·생태계가 압도적" },
    { scenario: "본인이 긴 논문·계약서·코드베이스를 분석한다", winner: "b", reason: "Gemini 컨텍스트 윈도우 1M~2M 토큰" },
    { scenario: "본인이 처음 시작하고 한국어 자료가 많이 필요하다", winner: "a", reason: "한국 사용자·블로그·유튜브 자료가 풍부" },
    { scenario: "둘 중 하나만 골라야 한다", winner: "both", reason: "Google 사용자는 Gemini, 그 외는 ChatGPT" },
  ],
  detailTable: [
    { label: "회사", aValue: "OpenAI", bValue: "Google" },
    { label: "한국 가입·결제", aValue: "가능", bValue: "가능" },
    { label: "기본 유료", aValue: "월 $20", bValue: "월 $19.99" },
    { label: "컨텍스트 윈도우", aValue: "128K (Plus)", bValue: "1M+ (Advanced)", bigger: "b" },
    { label: "이미지 생성", aValue: "DALL-E 3", bValue: "Imagen 3" },
    { label: "Google 앱 연동", aValue: "없음", bValue: "Gmail·Drive·Docs 직접", bigger: "b" },
    { label: "플러그인·Custom Bot", aValue: "있음", bValue: "제한적", bigger: "a" },
    { label: "한국 사용자 자료", aValue: "매우 풍부", bValue: "보통", bigger: "a" },
  ],
  faq: [
    { q: "Gemini 가 Gmail 을 진짜 읽을 수 있나요?", a: "네. Workspace 계정 연동 시 Gemini 가 본인 Gmail·Drive·Docs 를 직접 읽고 요약·답변·분석할 수 있습니다. 별도 복사·붙여넣기 불필요. ChatGPT 는 이 기능이 없습니다." },
    { q: "둘 다 한국어 답변 품질이 비슷한가요?", a: "비슷합니다. 짧은 질문·일반 답변은 둘 다 자연스러우며, 긴 문서·기술 문서에서 약간씩 차이가 날 수 있습니다." },
    { q: "Google Workspace 사용자는 Gemini 가 무료인가요?", a: "Workspace 플랜에 따라 Gemini 가 포함되거나 추가 요금 옵션이 있습니다. 본인 회사 Workspace 관리자에게 문의하면 정확히 확인 가능합니다." },
    { q: "Gemini 의 1M 컨텍스트는 어떤 의미인가요?", a: "약 책 1권 분량(70만 단어) 을 한 번에 읽고 답변할 수 있다는 뜻입니다. 긴 논문·계약서·코드베이스 분석에 압도적으로 유리합니다." },
    { q: "이미지 생성은 어느 게 더 좋나요?", a: "ChatGPT 의 DALL-E 3 가 사실적 묘사·인물 표현에서 우세, Gemini 의 Imagen 3 는 풍경·디자인에서 강합니다. 본인 용도에 따라 다릅니다." },
  ],
  relatedPicks: [
    { category: "ai", hub: "chatgpt", label: "ChatGPT 자세히" },
    { category: "ai", hub: "gemini", label: "Gemini 자세히" },
    { category: "ai", hub: "claude", label: "Claude" },
  ],
  relatedChecklists: [{ slug: "ai-side-income-start", label: "AI 도구로 첫 부수입 시작" }],
  relatedKeywords: ["ChatGPT vs Gemini", "Gemini 한국", "Gemini Advanced 가격", "Google AI 비교", "AI 도구 추천"],
  publishedAt: TODAY, updatedAt: TODAY,
};

// ===========================================================================
// 3. Claude vs Gemini
// ===========================================================================
const CLAUDE_VS_GEMINI: Comparison = {
  slug: "claude-vs-gemini",
  title: "Claude vs Gemini 한국 사용 비교 — 글쓰기·코딩 vs Google 통합·긴 컨텍스트",
  metaTitle: "Claude vs Gemini 한국 사용 비교",
  shortTitle: "Claude vs Gemini",
  oneLiner: "Claude 는 코딩·글쓰기·기밀 처리, Gemini 는 Google 앱 통합·1M+ 컨텍스트가 강점입니다.",
  headline: "본인 작업이 코딩·긴 글쓰기면 Claude, Gmail·Drive·논문 분석이면 Gemini.",
  description: "Claude 와 Gemini 두 AI 도구의 한국 사용자 비교. 코딩·글쓰기·Google 통합·컨텍스트 윈도우·보안.",
  longIntro: [
    "Claude 는 Anthropic 의 AI 로 코딩과 긴 글쓰기에서 가장 높이 평가되며, Gemini 는 Google 의 AI 로 Workspace 통합·초장문 컨텍스트가 강점입니다.",
    "두 도구 모두 한국 결제 가능, 기본 유료 월 $20 수준. 본인 작업 환경(Google 생태계 사용 여부) 과 목적(코딩·글쓰기 vs 문서 분석) 으로 선택이 갈립니다.",
  ],
  a: {
    name: "Claude", blurb: "Anthropic 의 AI. 코딩·긴 글쓰기·기밀 처리에 강함.",
    iconUrl: fav("claude.ai"), emoji: "🧠", pickRef: { category: "ai", hub: "claude" },
    recommendedFor: ["코딩 자주 하는 사람", "한국어 긴 글쓰기", "회사 기밀 처리"],
    pros: ["코딩 능력 최상 (2026 평가)", "한국어 글쓰기 자연스러움", "데이터 3개월 자동 삭제"],
    cons: ["Google 앱 직접 연동 없음", "이미지 생성 불가"],
  },
  b: {
    name: "Gemini", blurb: "Google 의 AI. Workspace·Gmail·Drive·Docs 자동 통합.",
    iconUrl: fav("gemini.google.com"), emoji: "✨", pickRef: { category: "ai", hub: "gemini" },
    recommendedFor: ["Gmail·Drive 매일 쓰는 직장인", "긴 논문·문서 분석", "Workspace 사용자"],
    pros: ["1M~2M 토큰 초장문 컨텍스트", "Google 앱 자동 연동", "Workspace 통합 무료 옵션"],
    cons: ["코딩 능력이 Claude 대비 약함", "보안 정책 명시성 Claude 보다 약함"],
  },
  scores: [
    { label: "코딩 능력", aScore: 10, bScore: 8 },
    { label: "한국어 글쓰기", aScore: 9, bScore: 8 },
    { label: "Google 앱 통합", aScore: 0, bScore: 10 },
    { label: "긴 문서 분석", aScore: 9, bScore: 10 },
    { label: "기밀·보안", aScore: 9, bScore: 7 },
    { label: "이미지 생성", aScore: 0, bScore: 8 },
  ],
  pricing: [
    { plan: "무료 플랜", aPrice: "사용 가능", bPrice: "사용 가능" },
    { plan: "유료 기본", aPrice: "월 $20 (Pro)", bPrice: "월 $19.99 (Advanced)" },
    { plan: "Workspace 통합", aPrice: "별도", bPrice: "Workspace 포함 옵션" },
  ],
  scenarios: [
    { scenario: "본인이 개발자이고 코드 작성·디버깅이 주 업무", winner: "a", reason: "Claude 가 코딩에서 가장 높은 평가" },
    { scenario: "본인이 Gmail·Drive·Docs 사용자", winner: "b", reason: "Gemini 가 본인 메일·파일을 직접 읽고 답변" },
    { scenario: "본인이 한국어 글쓰기·번역·교정 중심", winner: "a", reason: "Claude 가 한국어 답변 자연스러움 우세" },
    { scenario: "본인이 긴 논문·계약서를 한 번에 분석", winner: "b", reason: "Gemini 컨텍스트 1M+ 토큰" },
    { scenario: "본인이 회사 기밀·민감 정보 처리", winner: "a", reason: "Claude 의 3개월 자동 삭제 정책이 명시적" },
  ],
  detailTable: [
    { label: "회사", aValue: "Anthropic", bValue: "Google" },
    { label: "기본 유료", aValue: "월 $20", bValue: "월 $19.99" },
    { label: "컨텍스트", aValue: "200K", bValue: "1M+", bigger: "b" },
    { label: "Google 앱 연동", aValue: "없음", bValue: "있음", bigger: "b" },
    { label: "이미지 생성", aValue: "없음", bValue: "Imagen 3", bigger: "b" },
    { label: "코딩 능력", aValue: "최상", bValue: "양호", bigger: "a" },
    { label: "데이터 보관", aValue: "3개월 자동 삭제", bValue: "Google 정책", bigger: "a" },
    { label: "한국 사용자 평가", aValue: "글쓰기·코딩 우세", bValue: "직장 통합 우세" },
  ],
  faq: [
    { q: "Claude 가 정말 코딩에서 Gemini 보다 나은가요?", a: "2026 기준 다수 벤치마크·개발자 평가에서 Claude 가 우세합니다. 다만 단순 코드 생성보다는 복잡한 리팩토링·아키텍처 설계에서 차이가 큽니다." },
    { q: "Gemini 가 Gmail 을 읽으면 프라이버시는?", a: "Google 의 일반 프라이버시 정책 적용. 본인 데이터가 학습에 사용되는지는 Workspace 플랜·설정에 따라 다릅니다." },
    { q: "둘 다 한국어 잘 하나요?", a: "둘 다 자연스럽지만 Claude 가 긴 한국어 글쓰기·문체 일관성에서 우세하다는 평가가 많습니다." },
    { q: "본인이 학생인데 어느 게 좋나요?", a: "학생은 Workspace 무료 옵션이 가능한 Gemini 가 비용 측면에서 유리. 코딩 학습이 주라면 Claude." },
    { q: "두 개 다 결제할 가치가 있나요?", a: "본인 작업이 코딩 + Google 앱 사용이면 둘 다 구독해도 시간 절약 효과가 큼. 한 가지만 골라야 하면 본인 60% 작업 비중 기준." },
  ],
  relatedPicks: [
    { category: "ai", hub: "claude", label: "Claude 자세히" },
    { category: "ai", hub: "gemini", label: "Gemini 자세히" },
  ],
  relatedChecklists: [{ slug: "ai-side-income-start", label: "AI 도구로 첫 부수입 시작" }],
  relatedKeywords: ["Claude vs Gemini", "AI 코딩 비교", "Google AI", "Workspace 연동", "긴 컨텍스트"],
  publishedAt: TODAY, updatedAt: TODAY,
};

// ===========================================================================
// 4. Midjourney vs DALL-E
// ===========================================================================
const MIDJOURNEY_VS_DALLE: Comparison = {
  slug: "midjourney-vs-dalle",
  title: "Midjourney vs DALL-E 한국 사용 비교 — AI 이미지 생성 어느 게 본인한테 맞나",
  metaTitle: "Midjourney vs DALL-E 한국 사용 비교",
  shortTitle: "Midjourney vs DALL-E",
  oneLiner: "예술·일러스트·고품질은 Midjourney, 일상·실사·ChatGPT 통합은 DALL-E 가 유리합니다.",
  headline: "Midjourney 가 품질·스타일 다양성, DALL-E 가 사용 편의성·통합으로 갈립니다.",
  description: "Midjourney 와 DALL-E 의 AI 이미지 생성 비교. 가격·품질·스타일·한국어 프롬프트·상업 이용·접근성.",
  longIntro: [
    "AI 이미지 생성의 양대 도구. Midjourney 는 예술적 품질·스타일 다양성이 최상이며, DALL-E 는 ChatGPT 내장이라 별도 구독 없이 사용 편의성이 높습니다.",
    "Midjourney 는 단독 구독 (월 $10~120), DALL-E 는 ChatGPT Plus (월 $20) 에 포함. 본인이 이미지 생성만 주 사용처면 Midjourney 가 유리하지만 종합 AI 도구가 필요하면 ChatGPT + DALL-E 가 효율적입니다.",
  ],
  a: {
    name: "Midjourney", blurb: "이미지 생성 전용 AI. 품질·스타일 다양성 최상.",
    iconUrl: fav("midjourney.com"), emoji: "🎨",
    recommendedFor: ["디자이너·일러스트레이터", "예술적 품질 최우선", "스타일 다양성 필요"],
    pros: ["이미지 품질 최상 (2026 기준)", "스타일·아트 스킬 다양", "프롬프트 표현력 풍부"],
    cons: ["월 $10~120 별도 구독", "Discord 또는 웹 인터페이스 필요"],
  },
  b: {
    name: "DALL-E (ChatGPT 내장)", blurb: "OpenAI 의 이미지 생성. ChatGPT Plus 에 포함되어 사용 편함.",
    iconUrl: fav("openai.com"), emoji: "🖼️", pickRef: { category: "ai", hub: "chatgpt" },
    recommendedFor: ["ChatGPT 이미 사용자", "일상·실사 이미지", "별도 구독 부담 회피"],
    pros: ["ChatGPT Plus 에 자동 포함 (별도 구독 X)", "대화로 이미지 수정·반복 쉬움", "사실적·실사 표현 강함"],
    cons: ["Midjourney 대비 예술적 다양성 낮음", "프롬프트 표현력 다소 제한"],
  },
  scores: [
    { label: "이미지 품질 (예술·일러스트)", aScore: 10, bScore: 7 },
    { label: "이미지 품질 (실사·사진)", aScore: 8, bScore: 9 },
    { label: "스타일·아트 다양성", aScore: 10, bScore: 7 },
    { label: "사용 편의성", aScore: 6, bScore: 10 },
    { label: "한국어 프롬프트", aScore: 7, bScore: 8 },
    { label: "비용 효율 (이미지 외 다른 AI 도 쓸 때)", aScore: 5, bScore: 10 },
  ],
  pricing: [
    { plan: "무료 플랜", aPrice: "없음", bPrice: "ChatGPT 무료 (제한)" },
    { plan: "기본 유료", aPrice: "월 $10 (Basic)", bPrice: "월 $20 (ChatGPT Plus 포함)" },
    { plan: "상위 플랜", aPrice: "월 $30 (Standard)~$120 (Mega)", bPrice: "월 $200 (Pro)" },
  ],
  scenarios: [
    { scenario: "본인이 디자이너·일러스트레이터로 이미지 품질이 최우선", winner: "a", reason: "Midjourney 가 예술적 품질·다양성 압도" },
    { scenario: "본인이 이미 ChatGPT Plus 사용자", winner: "b", reason: "DALL-E 가 별도 구독 없이 포함" },
    { scenario: "본인이 SNS·블로그용 일러스트가 가끔 필요", winner: "b", reason: "ChatGPT 한 도구로 글·이미지 다 해결" },
    { scenario: "본인이 한 달에 100장 이상 생성하는 헤비 유저", winner: "a", reason: "Midjourney 가 대량 생성·품질 측면에서 유리" },
    { scenario: "본인이 이미지 + 텍스트 + 음성 다 쓰고 싶다", winner: "b", reason: "ChatGPT 가 다목적 강점" },
  ],
  detailTable: [
    { label: "회사", aValue: "Midjourney Inc.", bValue: "OpenAI" },
    { label: "기본 유료", aValue: "월 $10", bValue: "월 $20 (ChatGPT Plus)" },
    { label: "사용 환경", aValue: "Discord 또는 웹", bValue: "ChatGPT 인터페이스" },
    { label: "예술·스타일 품질", aValue: "최상", bValue: "양호", bigger: "a" },
    { label: "실사·사진 품질", aValue: "양호", bValue: "최상", bigger: "b" },
    { label: "다른 AI 기능", aValue: "이미지만", bValue: "텍스트·음성·웹검색 통합", bigger: "b" },
    { label: "한국 결제", aValue: "가능", bValue: "가능" },
    { label: "상업 이용", aValue: "Standard 이상 가능", bValue: "Plus 가능" },
  ],
  faq: [
    { q: "둘 다 상업 이용 가능한가요?", a: "Midjourney 는 Standard 플랜 이상($30/월), DALL-E 는 ChatGPT Plus($20/월) 부터 상업 이용 가능. 무료 플랜은 둘 다 제한 있음." },
    { q: "한국어 프롬프트로 써도 되나요?", a: "둘 다 가능하지만 영어 프롬프트가 결과가 더 좋습니다. 한국어로 시작 후 ChatGPT 로 영어 번역해 Midjourney 에 입력하는 패턴이 일반적." },
    { q: "Midjourney 가 ChatGPT 보다 정말 비싼가요?", a: "이미지만 쓴다면 Midjourney Basic($10) 이 ChatGPT Plus($20) 보다 저렴. 다만 ChatGPT 는 텍스트·음성·웹검색 등 모든 기능 포함." },
    { q: "Discord 안 쓰고 Midjourney 사용할 수 있나요?", a: "2026 기준 Midjourney 웹 인터페이스(midjourney.com)가 정식 운영되어 Discord 없이 사용 가능합니다." },
    { q: "두 개 다 결제하는 게 좋을까요?", a: "본인이 디자인·이미지가 주 업무면 Midjourney Standard + ChatGPT Plus 조합이 흔합니다. 가끔만 이미지 쓰면 ChatGPT Plus 단독." },
  ],
  relatedPicks: [
    { category: "ai", hub: "midjourney", label: "Midjourney 자세히" },
    { category: "ai", hub: "chatgpt", label: "ChatGPT (DALL-E 포함)" },
  ],
  relatedChecklists: [{ slug: "ai-side-income-start", label: "AI 도구로 첫 부수입 시작" }],
  relatedKeywords: ["Midjourney vs DALL-E", "AI 이미지 생성", "Midjourney 한국 가격", "DALL-E ChatGPT", "AI 일러스트"],
  publishedAt: TODAY, updatedAt: TODAY,
};

// ===========================================================================
// 5. Cursor vs GitHub Copilot
// ===========================================================================
const CURSOR_VS_COPILOT: Comparison = {
  slug: "cursor-vs-copilot",
  title: "Cursor vs GitHub Copilot 비교 — AI 코딩 도구 어느 게 본인 흐름에 맞나",
  metaTitle: "Cursor vs GitHub Copilot 비교",
  shortTitle: "Cursor vs Copilot",
  oneLiner: "코드베이스 대화·리팩토링은 Cursor, VSCode·GitHub 통합·가격은 Copilot 이 유리합니다.",
  headline: "Cursor 는 AI 네이티브 IDE, Copilot 은 기존 에디터 보조. 본인 워크플로우로 결정.",
  description: "AI 코딩 도구 Cursor 와 GitHub Copilot 비교. 가격·통합성·코드베이스 이해·자동완성·리팩토링.",
  longIntro: [
    "Cursor 는 AI 를 위해 만들어진 IDE 로 코드베이스 전체를 한 번에 이해·리팩토링하는 강점이 있고, GitHub Copilot 은 VSCode·JetBrains 같은 기존 에디터에 플러그인으로 붙어 자동완성·인라인 채팅이 강합니다.",
    "Cursor 는 월 $20~40, Copilot 은 월 $10 (Pro) 부터 시작. 학생·오픈소스는 Copilot 무료 옵션이 있어 진입 장벽이 낮습니다.",
  ],
  a: {
    name: "Cursor", blurb: "AI 네이티브 IDE. 코드베이스 전체 이해·리팩토링 강점.",
    iconUrl: fav("cursor.com"), emoji: "🖱️", pickRef: { category: "ai", hub: "cursor" },
    recommendedFor: ["전체 코드베이스 리팩토링 자주 하는 개발자", "Claude/GPT-4 백엔드 활용", "VSCode 환경 익숙한 사람"],
    pros: ["코드베이스 전체 컨텍스트 이해", "Composer 로 다중 파일 동시 수정", "Claude/GPT-4/Gemini 백엔드 선택"],
    cons: ["월 $20~40 비교적 비싼 편", "별도 IDE 설치 필요"],
  },
  b: {
    name: "GitHub Copilot", blurb: "VSCode·JetBrains 플러그인. 자동완성·인라인 채팅 강함.",
    iconUrl: fav("github.com"), emoji: "🐙",
    recommendedFor: ["VSCode·JetBrains 기존 사용자", "학생·오픈소스 기여자", "비용 부담 작은 시작"],
    pros: ["기존 에디터에 그대로 붙음", "월 $10 으로 진입 장벽 낮음", "학생·오픈소스 무료"],
    cons: ["코드베이스 전체 이해 Cursor 대비 약함", "다중 파일 동시 수정 제한"],
  },
  scores: [
    { label: "코드베이스 전체 이해", aScore: 10, bScore: 7 },
    { label: "자동완성 정확도", aScore: 9, bScore: 9 },
    { label: "다중 파일 리팩토링", aScore: 10, bScore: 6 },
    { label: "기존 워크플로우 호환", aScore: 7, bScore: 10 },
    { label: "비용 효율", aScore: 6, bScore: 9 },
    { label: "백엔드 모델 선택권", aScore: 10, bScore: 5 },
  ],
  pricing: [
    { plan: "무료", aPrice: "Hobby (제한)", bPrice: "학생·오픈소스 무료" },
    { plan: "기본 유료", aPrice: "월 $20 (Pro)", bPrice: "월 $10 (Pro)" },
    { plan: "상위", aPrice: "월 $40 (Business)", bPrice: "월 $19 (Pro+)" },
  ],
  scenarios: [
    { scenario: "본인이 큰 코드베이스 리팩토링을 자주 한다", winner: "a", reason: "Cursor 의 Composer 가 다중 파일 동시 수정에 압도적" },
    { scenario: "본인이 VSCode·JetBrains 환경을 그대로 쓰고 싶다", winner: "b", reason: "Copilot 이 플러그인으로 기존 환경에 붙음" },
    { scenario: "본인이 학생·오픈소스 기여자", winner: "b", reason: "Copilot 무료 옵션이 있음" },
    { scenario: "본인이 Claude·GPT-4·Gemini 를 직접 선택해 쓰고 싶다", winner: "a", reason: "Cursor 가 백엔드 모델 선택권 제공" },
    { scenario: "본인이 입문자이고 비용 부담을 최소화하고 싶다", winner: "b", reason: "$10 부터 시작, 무료 옵션도 있음" },
  ],
  detailTable: [
    { label: "회사", aValue: "Anysphere", bValue: "GitHub (Microsoft)" },
    { label: "기본 유료", aValue: "월 $20", bValue: "월 $10", bigger: "b" },
    { label: "사용 환경", aValue: "전용 IDE", bValue: "VSCode·JetBrains 플러그인" },
    { label: "백엔드 모델", aValue: "GPT-4·Claude·Gemini 선택", bValue: "GPT-4·Claude 일부", bigger: "a" },
    { label: "코드베이스 이해", aValue: "전체 이해", bValue: "파일 단위 중심", bigger: "a" },
    { label: "다중 파일 수정", aValue: "Composer 강력", bValue: "제한적", bigger: "a" },
    { label: "학생 할인", aValue: "없음", bValue: "무료", bigger: "b" },
    { label: "한국 결제", aValue: "가능", bValue: "가능" },
  ],
  faq: [
    { q: "Cursor 와 Copilot 같이 쓸 수 있나요?", a: "둘 다 별도 결제·설치이지만 동시 사용 가능. 다만 자동완성이 겹쳐 혼란스러울 수 있어 보통 하나만 활성화." },
    { q: "Copilot 학생 무료는 어떻게 받나요?", a: "GitHub Student Developer Pack 신청 후 학교 메일 인증. 약 1~2주 소요. 졸업 후 자동 해지." },
    { q: "Cursor 가 정말 Copilot 보다 좋은가요?", a: "단순 자동완성은 비슷하지만 다중 파일·리팩토링·전체 코드베이스 작업에서 Cursor 가 우세. 본인 작업 패턴에 따라 다름." },
    { q: "한국어 주석·변수명 잘 처리하나요?", a: "둘 다 한국어 주석·변수명 인식·생성 가능. 영어 위주 코딩보다 약간 정확도는 떨어지지만 실용 수준." },
    { q: "Cursor 의 백엔드 모델은 어떻게 선택?", a: "설정에서 GPT-4·Claude 3.5 Sonnet·Gemini 등 선택. 작업 종류에 따라 바꿔 사용 가능 (예: 리팩토링은 Claude, 빠른 자동완성은 GPT-4)." },
  ],
  relatedPicks: [
    { category: "ai", hub: "cursor", label: "Cursor 자세히" },
    { category: "ai", hub: "claude", label: "Claude (Cursor 백엔드)" },
  ],
  relatedChecklists: [{ slug: "ai-side-income-start", label: "AI 도구로 첫 부수입 시작" }],
  relatedKeywords: ["Cursor vs Copilot", "AI 코딩 도구", "GitHub Copilot 가격", "Cursor IDE", "AI 개발자"],
  publishedAt: TODAY, updatedAt: TODAY,
};

// ===========================================================================
// 6. Suno vs Udio (AI 음악)
// ===========================================================================
const SUNO_VS_UDIO: Comparison = {
  slug: "suno-vs-udio",
  title: "Suno vs Udio 비교 — AI 음악 생성 어느 게 더 자연스러운가",
  metaTitle: "Suno vs Udio AI 음악 비교",
  shortTitle: "Suno vs Udio",
  oneLiner: "다양성·인기·한국어 가사는 Suno, 사운드 품질·전문성은 Udio 가 유리합니다.",
  headline: "취미·SNS 콘텐츠는 Suno, 고품질 사운드·전문 작업은 Udio.",
  description: "AI 음악 생성 양대 도구 Suno 와 Udio 비교. 가격·음질·다양성·한국어 가사·상업 이용.",
  longIntro: [
    "Suno 와 Udio 는 AI 로 텍스트만으로 노래를 생성하는 양대 도구. Suno 는 사용 편의성·다양성·한국어 가사 처리가 강점이고, Udio 는 사운드 품질·전문가급 마스터링이 우수합니다.",
    "둘 다 무료 플랜이 있어 본인 비교 가능. 본격 사용 시 Suno 월 $10, Udio 월 $10 부터 시작.",
  ],
  a: {
    name: "Suno", blurb: "가장 대중적인 AI 음악 생성. 한국어 가사·다양한 장르.",
    iconUrl: fav("suno.com"), emoji: "🎵",
    recommendedFor: ["취미·SNS 콘텐츠 BGM", "한국어 가사 노래", "사용 편의성 최우선"],
    pros: ["한국어 가사 자연스러움 우세", "장르·스타일 다양성 큼", "사용 편의성 가장 좋음"],
    cons: ["음질이 Udio 대비 약간 부족", "상업 이용 플랜 요건 명확하지 않음"],
  },
  b: {
    name: "Udio", blurb: "고품질 사운드·전문가급 마스터링.",
    iconUrl: fav("udio.com"), emoji: "🎶",
    recommendedFor: ["전문 음악 작업", "사운드 품질 최우선", "상업 콘텐츠 제작"],
    pros: ["사운드 품질 최상", "전문 마스터링 수준", "상업 라이선스 정책 명확"],
    cons: ["한국어 가사 Suno 보다 약함", "사용 편의성 Suno 대비 학습 필요"],
  },
  scores: [
    { label: "사운드 품질", aScore: 8, bScore: 10 },
    { label: "한국어 가사", aScore: 9, bScore: 6 },
    { label: "장르·스타일 다양성", aScore: 10, bScore: 8 },
    { label: "사용 편의성", aScore: 10, bScore: 7 },
    { label: "상업 이용 명확성", aScore: 7, bScore: 9 },
  ],
  pricing: [
    { plan: "무료", aPrice: "사용 가능", bPrice: "사용 가능" },
    { plan: "기본 유료", aPrice: "월 $10 (Pro)", bPrice: "월 $10 (Standard)" },
    { plan: "상위", aPrice: "월 $30 (Premier)", bPrice: "월 $30 (Pro)" },
  ],
  scenarios: [
    { scenario: "본인이 한국어 가사 노래를 만들고 싶다", winner: "a", reason: "Suno 가 한국어 가사·발음 처리 우세" },
    { scenario: "본인이 유튜브·SNS 콘텐츠 BGM 가 필요", winner: "a", reason: "Suno 사용 편의성·다양성 강점" },
    { scenario: "본인이 전문 음악 작업·앨범 제작", winner: "b", reason: "Udio 사운드 품질·마스터링 우수" },
    { scenario: "본인이 상업 콘텐츠 제작·판매", winner: "b", reason: "Udio 상업 라이선스 정책 명확" },
    { scenario: "본인이 처음 시작하고 빠르게 결과를 보고 싶다", winner: "a", reason: "Suno 가 진입 장벽 가장 낮음" },
  ],
  detailTable: [
    { label: "회사", aValue: "Suno Inc.", bValue: "Udio" },
    { label: "기본 유료", aValue: "월 $10", bValue: "월 $10" },
    { label: "음질", aValue: "양호", bValue: "최상", bigger: "b" },
    { label: "한국어 가사", aValue: "자연스러움", bValue: "보통", bigger: "a" },
    { label: "장르 다양성", aValue: "매우 다양", bValue: "다양", bigger: "a" },
    { label: "사용 편의성", aValue: "최상", bValue: "양호", bigger: "a" },
    { label: "상업 이용", aValue: "Pro 가능", bValue: "Standard 가능" },
    { label: "한국 결제", aValue: "가능", bValue: "가능" },
  ],
  faq: [
    { q: "둘 다 상업 이용 가능한가요?", a: "유료 플랜에서 가능. Suno Pro($10), Udio Standard($10) 부터 상업 이용 권한 부여. 무료 플랜은 비상업 한정." },
    { q: "한국어 가사 입력하면 발음 자연스럽나요?", a: "Suno 가 비교적 자연스러우나 일부 발음·받침에서 어색할 수 있음. 영어 발음 표기로 가사 작성하면 더 매끄러움." },
    { q: "한 곡 만드는 데 얼마나 걸리나요?", a: "Suno·Udio 모두 30초~2분. 사용량 한도 내에서 여러 번 생성 후 마음에 드는 거 선택." },
    { q: "AI 가 만든 음원의 저작권은 누가 가지나요?", a: "Suno·Udio 유료 플랜은 사용자에게 저작권 양도. 다만 다른 작품을 복제·표절한 경우는 제외. 약관 확인 필수." },
    { q: "무료 플랜은 어디까지 가능한가요?", a: "둘 다 월 10~20곡 정도 무료 생성 가능. 워터마크·로고 일부 포함되며 상업 이용 불가." },
  ],
  relatedKeywords: ["Suno vs Udio", "AI 음악 생성", "Suno 한국어", "AI 음원 저작권", "유튜브 BGM AI"],
  publishedAt: TODAY, updatedAt: TODAY,
};

// ===========================================================================
// 7. 디딤돌 vs 보금자리 (주담대 정책 금융)
// ===========================================================================
const DIDIMDOL_VS_BOGEUMJARI: Comparison = {
  slug: "didimdol-vs-bogeumjari",
  title: "디딤돌 대출 vs 보금자리론 비교 — 본인 자격에 어느 게 유리한가",
  metaTitle: "디딤돌 vs 보금자리론 비교",
  shortTitle: "디딤돌 vs 보금자리",
  oneLiner: "디딤돌은 무주택 서민·금리 최저, 보금자리론은 자격 폭 넓고 한도 큼.",
  headline: "본인이 디딤돌 자격이 되면 무조건 디딤돌 (금리 1~2%p 낮음). 자격 초과 시 보금자리론.",
  description: "정책 주담대 디딤돌·보금자리론 비교. 자격·금리·한도·LTV·우대 조건 한눈에.",
  longIntro: [
    "디딤돌 대출과 보금자리론은 한국 정부가 운영하는 정책 주담대 양대 상품. 디딤돌이 금리·한도 측면에서 더 유리하나 자격 요건이 까다롭고, 보금자리론은 자격 폭이 넓어 디딤돌 자격이 안 되는 사람에게 차선책.",
    "둘 다 한국주택금융공사(HF) 가 운영. 본인 소득·주택가격·무주택 여부로 자격이 갈립니다. 본인 자격을 확인한 뒤 유리한 쪽으로 신청합니다.",
  ],
  a: {
    name: "디딤돌 대출", blurb: "무주택 서민 대상 정책 주담대. 가장 낮은 금리.",
    iconUrl: fav("hf.go.kr"), emoji: "🏠",
    recommendedFor: ["연소득 6천만원 이하 무주택 서민", "신혼·다자녀·생애최초", "5억원 이하 주택 구매"],
    pros: ["금리 최저 2.45% 부터 (2026 3월 기준)", "다자녀 0.7%p 우대 등 다양", "LTV 70% 까지 (생애최초)"],
    cons: ["연소득 6천만원 이하 자격 까다로움", "주택가격 5억(특수 6억) 이하만"],
  },
  b: {
    name: "보금자리론", blurb: "자격 폭 넓은 정책 주담대. 디딤돌 자격 초과 시 차선책.",
    iconUrl: fav("hf.go.kr"), emoji: "🏘️",
    recommendedFor: ["디딤돌 자격 초과한 중산층", "9억 이하 주택 구매", "고정금리 안정성 선호"],
    pros: ["주택가격 9억원까지", "한도 최대 5억원", "10년·30년 고정금리 선택"],
    cons: ["금리 디딤돌보다 1%p 이상 높음", "디딤돌만큼 우대 폭 작음"],
  },
  scores: [
    { label: "금리 (낮을수록 좋음)", aScore: 10, bScore: 7 },
    { label: "자격 폭 (넓을수록 좋음)", aScore: 5, bScore: 9 },
    { label: "한도", aScore: 7, bScore: 9 },
    { label: "우대 조건 다양성", aScore: 10, bScore: 7 },
    { label: "신청 절차 편의", aScore: 8, bScore: 8 },
  ],
  pricing: [
    { plan: "금리 (기준)", aPrice: "2.45% ~", bPrice: "3.05% ~ 4.35%", note: "2026 3월 기준" },
    { plan: "주택가격 한도", aPrice: "5억 (특수 6억)", bPrice: "9억" },
    { plan: "한도", aPrice: "최대 2.5억", bPrice: "최대 5억" },
  ],
  scenarios: [
    { scenario: "본인이 연소득 6천 이하 무주택자 + 5억 이하 주택", winner: "a", reason: "디딤돌이 금리·우대 측면에서 압도적" },
    { scenario: "본인이 연소득 6천 초과 + 9억 이하 주택", winner: "b", reason: "디딤돌 자격 미달, 보금자리론이 차선책" },
    { scenario: "본인이 다자녀·신혼·생애최초", winner: "a", reason: "디딤돌의 우대 폭이 가장 큼" },
    { scenario: "본인이 고정금리 안정성을 가장 중시", winner: "b", reason: "보금자리론 10년·30년 고정금리 선택" },
    { scenario: "본인 자격 확인하기 어렵다", winner: "both", reason: "HF 홈페이지 모의 자격 진단 도구 활용 권장" },
  ],
  detailTable: [
    { label: "운영", aValue: "한국주택금융공사", bValue: "한국주택금융공사" },
    { label: "대상", aValue: "연소득 6천 이하 무주택", bValue: "무주택·9억 이하" },
    { label: "주택가격", aValue: "5억 이하", bValue: "9억 이하", bigger: "b" },
    { label: "기준 금리", aValue: "2.45%~", bValue: "3.05%~4.35%", bigger: "a" },
    { label: "한도", aValue: "최대 2.5억", bValue: "최대 5억", bigger: "b" },
    { label: "LTV", aValue: "최대 70%", bValue: "최대 60~70%" },
    { label: "우대 조건", aValue: "다자녀 0.7%p 등", bValue: "일부 우대" },
    { label: "금리 종류", aValue: "고정·변동", bValue: "고정 (10·30년)" },
  ],
  faq: [
    { q: "디딤돌 자격 확인은 어떻게 하나요?", a: "한국주택금융공사 홈페이지(hf.go.kr) 모의 자격 진단으로 본인 소득·주택·무주택 여부 확인. 5분 내 결과." },
    { q: "디딤돌 + 보금자리론 동시 가능한가요?", a: "동시는 불가. 본인 자격이 디딤돌에 해당하면 디딤돌 우선 신청." },
    { q: "보금자리론은 누구나 신청 가능한가요?", a: "무주택자 + 주택가격 9억 이하 조건 충족 시 가능. 소득 제한이 디딤돌보다 완화." },
    { q: "디딤돌 + 일반 시중은행 주담대 비교는?", a: "디딤돌이 금리 1~3%p 낮음. 본인 자격 가능하면 시중은행 대신 디딤돌이 평생 이자 수천만원 절약." },
    { q: "신혼·다자녀 우대는 얼마나 깎이나요?", a: "디딤돌 — 다자녀 0.7%p, 신혼 0.2%p, 생애최초 0.2%p. 중복 적용 가능. 본인 자격 모두 확인 후 신청." },
  ],
  relatedChecklists: [
    { slug: "loan-before-checklist", label: "대출 받기 전 체크리스트" },
    { slug: "jeonse-contract-safety", label: "전세 계약 체크리스트" },
  ],
  relatedKeywords: ["디딤돌 vs 보금자리", "디딤돌 대출 자격", "보금자리론 금리", "주담대 정책금융", "무주택 주담대"],
  publishedAt: TODAY, updatedAt: TODAY,
};

// ===========================================================================
// 8. 버팀목 vs 일반 시중 전세대출
// ===========================================================================
const BEOTIMMOK_VS_BANK: Comparison = {
  slug: "beotimmok-vs-bank-jeonse",
  title: "버팀목 전세대출 vs 시중은행 전세대출 비교 — 청년·신혼 어느 게 유리한가",
  metaTitle: "버팀목 vs 시중은행 전세대출 비교",
  shortTitle: "버팀목 vs 시중은행",
  oneLiner: "본인이 자격이 되면 버팀목이 금리 1~2%p 낮아 무조건 유리합니다.",
  headline: "청년·신혼 자격 되면 버팀목, 자격 초과·한도 부족이면 시중은행.",
  description: "정책 전세대출 버팀목과 시중은행 전세대출 비교. 자격·금리·한도·신청 절차.",
  longIntro: [
    "버팀목 전세자금대출은 정부 정책 상품으로 청년·신혼부부 등 자격이 까다롭지만 금리가 시중은행보다 1~2%p 낮습니다. 시중은행 전세대출은 자격 폭이 넓고 신청·심사가 빠른 게 장점.",
    "본인 자격을 먼저 확인하고 가능하면 버팀목, 자격 안 되거나 한도가 부족하면 시중은행으로 결정.",
  ],
  a: {
    name: "버팀목 전세대출", blurb: "정부 정책 청년·신혼 전세대출. 금리 최저.",
    iconUrl: fav("nhuf.molit.go.kr"), emoji: "🪜",
    recommendedFor: ["만 19~34세 청년", "신혼부부 (연소득 6천 이하)", "보증금 3억 이하 전세"],
    pros: ["금리 최저 2.0% ~ 3.1%", "청년·신혼 우대 추가 (최대 0.7%p)", "DSR 적용 제외 (무주택자)"],
    cons: ["자격 까다로움 (소득·나이·무주택)", "한도 작음 (청년 2억, 신혼 3억)"],
  },
  b: {
    name: "시중은행 전세대출", blurb: "주거래은행·인터넷은행 전세대출. 자격 폭 넓음.",
    emoji: "🏦",
    recommendedFor: ["버팀목 자격 미달자", "보증금 3억 초과", "빠른 심사·실행 필요"],
    pros: ["자격 폭 넓음 (대부분 가능)", "한도 크게 받기 가능", "신청·심사 빠름"],
    cons: ["금리 1~2%p 높음", "1주택자는 DSR 적용"],
  },
  scores: [
    { label: "금리 (낮을수록 좋음)", aScore: 10, bScore: 6 },
    { label: "자격 폭", aScore: 5, bScore: 10 },
    { label: "한도", aScore: 6, bScore: 9 },
    { label: "신청 속도", aScore: 7, bScore: 9 },
    { label: "우대 조건", aScore: 10, bScore: 6 },
  ],
  pricing: [
    { plan: "금리", aPrice: "2.0% ~ 3.1%", bPrice: "3.5% ~ 5%", note: "2026 기준" },
    { plan: "한도", aPrice: "청년 2억 / 신혼 3억", bPrice: "보증금 80% 까지 (조건별)" },
    { plan: "DSR", aPrice: "무주택 제외", bPrice: "1주택자 포함" },
  ],
  scenarios: [
    { scenario: "본인이 만 19~34세 무주택 청년", winner: "a", reason: "청년버팀목이 무조건 유리" },
    { scenario: "본인이 신혼 (연소득 6천 이하)", winner: "a", reason: "신혼버팀목 + 자녀 우대까지 가능" },
    { scenario: "본인이 보증금 3억 초과 전세", winner: "b", reason: "버팀목 한도 초과, 시중은행 필수" },
    { scenario: "본인이 일주일 안에 빠르게 실행", winner: "b", reason: "시중은행 심사·실행이 더 빠름" },
    { scenario: "본인이 자격 모호하고 둘 다 알아보고 싶다", winner: "both", reason: "버팀목 자격부터 확인 후 차선책으로 시중" },
  ],
  detailTable: [
    { label: "운영", aValue: "주택도시기금", bValue: "시중은행" },
    { label: "대상", aValue: "청년·신혼·일반 (소득 제한)", bValue: "성인 누구나" },
    { label: "금리", aValue: "2.0% ~ 3.1%", bValue: "3.5% ~ 5%", bigger: "a" },
    { label: "한도", aValue: "청년 2억 / 신혼 3억", bValue: "보증금 80%", bigger: "b" },
    { label: "DSR 적용", aValue: "무주택 제외", bValue: "1주택자 포함", bigger: "a" },
    { label: "신청 속도", aValue: "2~4주", bValue: "1~2주", bigger: "b" },
    { label: "우대", aValue: "청년·신혼·자녀 0.2~0.7%p", bValue: "주거래·급여 0.1~0.3%p" },
    { label: "공급은행", aValue: "9개 시중·국책", bValue: "전 은행" },
  ],
  faq: [
    { q: "버팀목 자격은 어떻게 확인하나요?", a: "주택도시기금(nhuf.molit.go.kr) 또는 은행 전세대출 상담 시 자격 확인 가능. 본인 나이·소득·무주택 여부 기준." },
    { q: "버팀목 + 시중은행 동시 가능한가요?", a: "불가. 한 전세 계약에 한 가지만 적용. 본인 보증금에 맞춰 한 가지 선택." },
    { q: "버팀목 신청 후 거절되면?", a: "자격 미달·서류 보완 사유 확인 후 보완 또는 시중은행 신청. 거절 자체가 신용점수에 영향은 작음." },
    { q: "신혼은 결혼 몇 년까지 인정되나요?", a: "신혼버팀목은 혼인신고 후 7년 이내. 본인 혼인신고일 기준 확인." },
    { q: "전세 계약 후 신청도 가능한가요?", a: "계약 후 잔금일 전까지 가능. 잔금 후 신청은 일부 조건 한정. 가능하면 계약 직후 신청 시작." },
  ],
  relatedChecklists: [
    { slug: "jeonse-contract-safety", label: "전세 계약 체크리스트" },
    { slug: "loan-before-checklist", label: "대출 받기 전 체크리스트" },
  ],
  relatedKeywords: ["버팀목 vs 시중 전세대출", "청년버팀목", "신혼버팀목", "전세대출 금리 비교", "정책 전세대출"],
  publishedAt: TODAY, updatedAt: TODAY,
};

// ===========================================================================
// 9. 청년 주택드림 vs 일반 청약통장
// ===========================================================================
const YOUTH_DREAM_VS_GENERAL: Comparison = {
  slug: "youth-housing-dream-vs-general-subscription",
  title: "청년 주택드림 vs 일반 주택청약종합저축 — 본인 자격이면 무조건 청년 드림",
  metaTitle: "청년 주택드림 vs 일반 청약통장 비교",
  shortTitle: "청년드림 vs 일반",
  oneLiner: "만 19~34세 + 연소득 5천 이하 + 무주택자라면 청년 주택드림이 무조건 유리합니다.",
  headline: "기본 금리 1.7%p 높음 + 이자 비과세 500만원. 자격 되면 즉시 전환.",
  description: "청년 주택드림 청약통장과 일반 주택청약종합저축 비교. 자격·금리·비과세·소득공제·청약 가점.",
  longIntro: [
    "두 상품 모두 청약 가점·예치금 기준은 동일하지만 청년 주택드림은 만 19~34세 + 연소득 5천 이하 + 무주택자를 위한 우대 상품입니다.",
    "본인이 청년 자격에 해당하면 우대 금리 1.7%p + 이자소득 500만원 비과세를 추가로 받을 수 있어 누적 5~10년 사이 수십만원 차이가 발생합니다.",
  ],
  a: {
    name: "청년 주택드림", blurb: "청년 전용 우대 청약통장. 금리 + 비과세 추가.",
    iconUrl: fav("nhuf.molit.go.kr"), emoji: "🌟",
    recommendedFor: ["만 19~34세 청년", "연소득 5천만원 이하", "무주택자"],
    pros: ["기본 2.8% + 우대 1.7%p = 최대 4.5%", "이자소득 500만원 비과세", "기존 청약 통장에서 전환 가능 (가입 기간 승계)"],
    cons: ["자격 까다로움 (나이·소득·무주택 모두)", "자격 미달 시 일반 통장으로 자동 전환"],
  },
  b: {
    name: "주택청약종합저축", blurb: "일반 청약통장. 누구나 가입 가능.",
    iconUrl: fav("nhuf.molit.go.kr"), emoji: "🏦",
    recommendedFor: ["만 35세 이상", "연소득 5천 초과", "이미 주택 보유"],
    pros: ["자격 제한 없음 누구나 가입", "청약 가점·예치금 기능 동일", "전환·승계 자유로움"],
    cons: ["우대 금리 없음 (기본 2.8% 만)", "이자 비과세 없음"],
  },
  scores: [
    { label: "금리 (높을수록 좋음)", aScore: 10, bScore: 6 },
    { label: "비과세 혜택", aScore: 10, bScore: 0 },
    { label: "자격 폭", aScore: 4, bScore: 10 },
    { label: "청약 가점·예치금 기능", aScore: 10, bScore: 10 },
    { label: "소득공제", aScore: 10, bScore: 10 },
  ],
  pricing: [
    { plan: "기본 금리", aPrice: "2.8%", bPrice: "2.8%" },
    { plan: "우대 금리", aPrice: "+1.7%p (총 4.5%)", bPrice: "없음" },
    { plan: "비과세", aPrice: "이자 500만원 비과세", bPrice: "없음" },
    { plan: "소득공제", aPrice: "연 240만 (40%)", bPrice: "연 240만 (40%)" },
  ],
  scenarios: [
    { scenario: "본인이 만 19~34세 무주택 청년", winner: "a", reason: "우대 금리 + 비과세로 무조건 청년 드림" },
    { scenario: "본인이 만 35세 이상", winner: "b", reason: "청년 자격 미달, 일반 통장 가입" },
    { scenario: "본인이 이미 주택 보유", winner: "b", reason: "청년 자격 미달, 일반 통장 또는 가입 불필요" },
    { scenario: "본인이 이미 일반 청약통장 보유 + 청년 자격", winner: "a", reason: "전환 신청으로 가입 기간 승계하며 청년 혜택 추가" },
    { scenario: "본인이 만 33~34세 (자격 끝나는 시점)", winner: "a", reason: "자격 끝나도 일반으로 자동 전환되어 가입 손해 없음" },
  ],
  detailTable: [
    { label: "운영", aValue: "주택도시기금", bValue: "주택도시기금" },
    { label: "가입 자격", aValue: "만 19~34세 + 무주택 + 연소득 5천 이하", bValue: "제한 없음", bigger: "b" },
    { label: "기본 금리", aValue: "2.8%", bValue: "2.8%" },
    { label: "우대 금리", aValue: "+1.7%p", bValue: "없음", bigger: "a" },
    { label: "비과세", aValue: "이자 500만원", bValue: "없음", bigger: "a" },
    { label: "소득공제 (무주택)", aValue: "연 240만 한도", bValue: "연 240만 한도" },
    { label: "납입 한도", aValue: "월 100만원", bValue: "월 100만원" },
    { label: "취급 은행", aValue: "9개 시중·국책", bValue: "9개 시중·국책" },
  ],
  faq: [
    { q: "이미 일반 통장 보유 중인데 청년 드림 전환 가능한가요?", a: "네. 청년 자격 충족 시 은행 방문으로 전환 신청. 가입일·납입 횟수·잔액 모두 승계. 당첨 이력 통장은 전환 불가." },
    { q: "청년 자격 잃으면 어떻게 되나요?", a: "만 34세 초과·연소득 5천 초과·주택 취득 시 일반 통장으로 자동 전환. 가입 기간·납입 횟수는 그대로 유지. 손해 없음." },
    { q: "둘 다 청약 1순위 조건 동일한가요?", a: "동일. 청약 가점·예치금 기준은 두 통장이 같음. 우대 혜택만 다름." },
    { q: "비과세 500만원이 정말 큰 차이인가요?", a: "10년 누적 시 약 50~100만원 세금 절약. 단기 큰 차이는 아니지만 10년 이상 보유 시 누적 효과 큼." },
    { q: "청년 자격 모호한데 신청해도 되나요?", a: "은행에서 자격 검증을 실시간 진행하므로 본인이 자격이 안 되면 자동으로 일반 통장으로 가입됨. 시도해도 손해 없음." },
  ],
  relatedChecklists: [{ slug: "housing-subscription-account", label: "청약통장 가입·전환 체크리스트" }],
  relatedKeywords: ["청년 주택드림", "청년 주택드림 청약통장", "청약통장 전환", "청년 청약 우대", "청년 비과세 청약"],
  publishedAt: TODAY, updatedAt: TODAY,
};

// ===========================================================================
// 10. 노란우산공제 vs IRP
// ===========================================================================
const NORANUMBRELLA_VS_IRP: Comparison = {
  slug: "noranumbrella-vs-irp",
  title: "노란우산공제 vs IRP 비교 — 1인 사업자·프리랜서 절세 도구 어느 게 유리한가",
  metaTitle: "노란우산공제 vs IRP 비교",
  shortTitle: "노란우산 vs IRP",
  oneLiner: "비상금·폐업 보장은 노란우산, 은퇴 자산·세액공제 폭은 IRP. 둘 다 가능하면 중복 가입.",
  headline: "사업소득자라면 둘 다 가입이 표준. 자금 여유에 따라 한도 분배.",
  description: "노란우산공제와 IRP 의 1인 사업자·프리랜서 절세 비교. 한도·중복 적용·중도 인출.",
  longIntro: [
    "노란우산공제와 IRP 는 사업소득자·프리랜서가 활용할 수 있는 절세 양대 도구. 노란우산은 소득공제 + 폐업·퇴직 시 일시금, IRP 는 세액공제 + 은퇴 자산 운용 목적.",
    "두 제도는 중복 적용 가능. 자금 여유가 되면 둘 다 가입해 절세 효과 극대화. 자금이 한정되면 본인 우선순위에 따라 선택.",
  ],
  a: {
    name: "노란우산공제", blurb: "소상공인 전용 소득공제 + 폐업 보장.",
    iconUrl: fav("kbiz.or.kr"), emoji: "☂️",
    recommendedFor: ["사업소득자 (개인사업자·프리랜서)", "비상금·폐업 자금 확보 필요", "단기 인출 가능성 있음"],
    pros: ["소득공제 연 200~500만원 (사업소득별)", "폐업·퇴직 시 일시금 수령", "압류·체납 보호"],
    cons: ["근로소득자는 가입 불가", "운용 수익률 낮음 (단리 약 4%)"],
  },
  b: {
    name: "IRP (개인형 퇴직연금)", blurb: "은퇴 자산 운용 + 세액공제.",
    emoji: "💰",
    recommendedFor: ["은퇴 자산 운용 목적", "근로소득자·사업소득자 모두", "장기 (55세 이후) 보유 가능"],
    pros: ["연 900만원까지 세액공제 (연금저축 + IRP)", "근로·사업·기타소득 모두 가입", "ETF·펀드 운용으로 수익률 추구"],
    cons: ["55세 전 중도 인출 시 16.5% 페널티", "운용 손실 가능 (시장 위험)"],
  },
  scores: [
    { label: "공제 한도", aScore: 7, bScore: 10, note: "IRP 900만원 vs 노란우산 200~500만원" },
    { label: "중도 인출 자유", aScore: 8, bScore: 4 },
    { label: "운용 수익률 가능성", aScore: 5, bScore: 9 },
    { label: "안정성·원금 보장", aScore: 9, bScore: 6 },
    { label: "가입 자격 폭", aScore: 6, bScore: 10 },
  ],
  pricing: [
    { plan: "공제 종류", aPrice: "소득공제", bPrice: "세액공제 (13.2~16.5%)" },
    { plan: "한도 (연)", aPrice: "200~500만원", bPrice: "900만원 (연금저축 + IRP)" },
    { plan: "중도 인출", aPrice: "가능 (수익 차감)", bPrice: "55세 전 16.5% 페널티" },
  ],
  scenarios: [
    { scenario: "본인이 1인 사업자·프리랜서이고 자금 여유 있음", winner: "both", reason: "둘 다 가입이 표준. 노란우산 + IRP 중복 가능" },
    { scenario: "본인이 근로소득자만", winner: "b", reason: "노란우산은 근로소득자 가입 불가" },
    { scenario: "본인이 비상금·단기 인출 가능성 있음", winner: "a", reason: "노란우산이 중도 인출 자유로움" },
    { scenario: "본인이 은퇴 자산 장기 운용 목적", winner: "b", reason: "IRP 의 ETF·펀드 운용 가능" },
    { scenario: "본인 사업소득 4천만원 이하", winner: "a", reason: "노란우산 한도 500만원으로 IRP 보다 유리할 수 있음" },
  ],
  detailTable: [
    { label: "공제 종류", aValue: "소득공제", bValue: "세액공제" },
    { label: "한도", aValue: "200~500만 (소득별)", bValue: "900만 (연금+IRP)", bigger: "b" },
    { label: "가입 자격", aValue: "사업소득자만", bValue: "전 소득자", bigger: "b" },
    { label: "중도 인출", aValue: "가능", bValue: "55세 전 페널티", bigger: "a" },
    { label: "운용 방법", aValue: "단리 약 4%", bValue: "ETF·펀드", bigger: "b" },
    { label: "원금 보장", aValue: "보장", bValue: "투자 상품 따라 다름", bigger: "a" },
    { label: "압류 보호", aValue: "있음", bValue: "있음" },
    { label: "절세 효과 (연소득 6천 기준)", aValue: "약 70~150만원", bValue: "약 100~150만원" },
  ],
  faq: [
    { q: "노란우산과 IRP 중복 가입 가능한가요?", a: "네. 두 제도는 중복 적용. 사업소득자가 둘 다 가입하면 절세 효과가 누적되어 가장 큼." },
    { q: "노란우산 한도는 어떻게 결정되나요?", a: "사업소득 기준 — 4천만 이하 500만, 4천~1억 300만, 1억 초과 200만. 본인 사업소득에 따라 자동 결정." },
    { q: "IRP 중도 인출 페널티는 얼마인가요?", a: "55세 전 인출 시 기타소득세 16.5% 부과. 단 무주택자 주택 구입·6개월 이상 요양 등 특정 사유는 일반세율 적용." },
    { q: "근로자도 노란우산 가입 가능한가요?", a: "아닙니다. 노란우산은 사업소득자(소상공인) 전용. 근로자는 IRP 만 가입 가능." },
    { q: "어느 게 더 큰 절세 효과인가요?", a: "사업소득 4천 이하면 노란우산 500만 + IRP 900만 = 약 1,400만원 공제. 둘 다 가입이 가장 큰 절세." },
  ],
  relatedChecklists: [{ slug: "business-registration-30day", label: "사업자등록 후 30일 체크리스트" }],
  relatedKeywords: ["노란우산공제 IRP", "사업자 절세", "프리랜서 절세", "노란우산 한도", "IRP 세액공제"],
  publishedAt: TODAY, updatedAt: TODAY,
};

// ===========================================================================
// 11. 간이과세 vs 일반과세
// ===========================================================================
const SIMPLE_VS_GENERAL_TAX: Comparison = {
  slug: "simple-vs-general-tax",
  title: "간이과세자 vs 일반과세자 비교 — 본인 사업에 어느 게 유리한가",
  metaTitle: "간이과세 vs 일반과세 비교",
  shortTitle: "간이 vs 일반",
  oneLiner: "매출 1억 400만원 미만·소비자 거래 중심이면 간이, 매입세액 환급·세금계산서 발행 필요하면 일반.",
  headline: "간이는 세율 낮지만 세금계산서 발행·매입 환급 제한. 일반은 행정 부담 크지만 환급·발행 가능.",
  description: "사업자 과세 유형 간이과세와 일반과세 비교. 세율·신고 주기·세금계산서·매입세액 공제·전환.",
  longIntro: [
    "간이과세자는 직전 연도 매출 1억 400만원 미만 사업자 대상으로 세율이 낮은(1.5~4%) 대신 매입세액 공제와 세금계산서 발행이 제한됩니다.",
    "일반과세자는 매출 제한 없고 세금계산서 발행·매입세액 공제(전액) 가능하지만 부가세 신고 주기가 잦고(연 2회 + 분기 예정) 신고 행정 부담이 큽니다.",
    "본인 사업의 매출 구조·거래처 유형·매입 규모를 종합 판단해 선택. 매년 매출 추이에 따라 자동 전환될 수도 있습니다.",
  ],
  a: {
    name: "간이과세자", blurb: "세율 낮은 소규모 사업자 전용 유형.",
    iconUrl: fav("hometax.go.kr"), emoji: "🟢",
    recommendedFor: ["직전 연도 매출 1억 400만 미만", "주로 소비자 대상 거래", "매입세액 적은 업종"],
    pros: ["세율 낮음 (1.5~4%)", "신고 연 1회 (1월)", "행정 부담 작음"],
    cons: ["세금계산서 발행 제한 (4,800만 미만)", "매입세액 공제 0.5% 만"],
  },
  b: {
    name: "일반과세자", blurb: "표준 사업자 유형. 세금계산서 발행·매입 환급 가능.",
    iconUrl: fav("hometax.go.kr"), emoji: "🔵",
    recommendedFor: ["거래처가 사업자 (세금계산서 요구)", "매입세액 큰 업종 (제조·도소매)", "매출 1억 400만 이상"],
    pros: ["세금계산서 발행 자유", "매입세액 전액 공제", "B2B 거래 표준"],
    cons: ["세율 10% (매출의 10%)", "신고 연 2회 + 분기 예정", "행정 부담 큼"],
  },
  scores: [
    { label: "세율 (낮을수록 좋음)", aScore: 10, bScore: 5 },
    { label: "행정 부담 (낮을수록 좋음)", aScore: 10, bScore: 5 },
    { label: "세금계산서 발행", aScore: 4, bScore: 10 },
    { label: "매입세액 공제", aScore: 3, bScore: 10 },
    { label: "B2B 거래 적합성", aScore: 4, bScore: 10 },
  ],
  pricing: [
    { plan: "세율", aPrice: "1.5~4%", bPrice: "10%" },
    { plan: "매출 한도", aPrice: "1억 400만 미만", bPrice: "제한 없음" },
    { plan: "신고 주기", aPrice: "연 1회 (1월)", bPrice: "연 2회 (1·7월) + 분기 예정 (4·10월)" },
  ],
  scenarios: [
    { scenario: "본인이 소매·음식·서비스업 (소비자 거래 중심)", winner: "a", reason: "세금계산서 발행 부담 적고 세율 낮음" },
    { scenario: "본인이 B2B 거래 (거래처가 사업자)", winner: "b", reason: "거래처가 세금계산서 요구. 일반과세 필수" },
    { scenario: "본인이 매입세액이 큰 업종 (제조·도소매)", winner: "b", reason: "매입세액 전액 공제로 부가세 환급 가능" },
    { scenario: "본인 매출 1억 400만 초과", winner: "b", reason: "자동 일반과세 전환. 선택 여지 없음" },
    { scenario: "본인이 초기 매출 불안정", winner: "a", reason: "간이로 시작 후 매출 늘면 자동 전환" },
  ],
  detailTable: [
    { label: "매출 한도", aValue: "1억 400만 미만", bValue: "제한 없음" },
    { label: "세율", aValue: "1.5~4%", bValue: "10%", bigger: "a" },
    { label: "세금계산서 발행", aValue: "4,800만 미만 불가", bValue: "자유", bigger: "b" },
    { label: "매입세액 공제", aValue: "0.5%", bValue: "100%", bigger: "b" },
    { label: "신고 주기", aValue: "연 1회", bValue: "연 2회 + 분기 예정", bigger: "a" },
    { label: "환급 가능 여부", aValue: "불가", bValue: "가능", bigger: "b" },
    { label: "자동 전환", aValue: "매출 1억 초과 시 일반으로", bValue: "매출 4,800만 미만 시 간이로 (선택)" },
    { label: "행정 부담", aValue: "작음", bValue: "큼", bigger: "a" },
  ],
  faq: [
    { q: "간이에서 일반으로 자동 전환되는 시점은 언제인가요?", a: "직전 연도 매출이 1억 400만원 초과 시 다음 해 7월 1일부터 일반과세자로 자동 전환." },
    { q: "일반에서 간이로 되돌릴 수 있나요?", a: "가능. 직전 연도 매출 4,800만 미만일 때 본인이 선택 신청. 다만 거래처 영향·세금계산서 발행 영향을 고려." },
    { q: "간이과세자가 세금계산서 못 발행하면 거래처가 못 받나요?", a: "간이과세자 중 매출 4,800만 이상은 세금계산서 발행 가능. 미만은 영수증·간이영수증만 가능." },
    { q: "초기 사업자는 어느 게 자동 적용되나요?", a: "신규 사업자는 기본 간이과세 적용 (선택 시 일반 가능). 첫 해 매출 결과로 다음 해 자동 결정." },
    { q: "면세 사업자(940306 등) 는?", a: "1인 미디어·인적 용역 같은 면세 사업자는 부가세 자체가 면제이므로 간이·일반 구분이 의미 없음. 사업장현황신고만 의무." },
  ],
  relatedChecklists: [
    { slug: "business-registration-30day", label: "사업자등록 후 30일 체크리스트" },
    { slug: "freelance-first-contract", label: "외주·프리랜서 첫 계약" },
  ],
  relatedKeywords: ["간이과세 일반과세", "간이과세 자격", "사업자 부가세", "간이과세 세금계산서", "간이 일반 전환"],
  publishedAt: TODAY, updatedAt: TODAY,
};

// ===========================================================================
// 12. 업비트 vs 빗썸
// ===========================================================================
const UPBIT_VS_BITHUMB: Comparison = {
  slug: "upbit-vs-bithumb",
  title: "업비트 vs 빗썸 비교 — 한국 코인거래소 양강 어느 게 본인한테 맞나",
  metaTitle: "업비트 vs 빗썸 비교",
  shortTitle: "업비트 vs 빗썸",
  oneLiner: "거래량·안정성·초보 추천은 업비트, 코인 종류·낮은 수수료는 빗썸이 유리합니다.",
  headline: "업비트 점유율 71.6%, 빗썸 25%. 두 거래소가 한국 시장의 96% 차지.",
  description: "한국 1·2위 코인거래소 업비트와 빗썸 비교. 수수료·코인 수·보안·UI·거래량.",
  longIntro: [
    "업비트는 한국 점유율 71.6% 의 압도적 1위로 초보자에게 가장 적합하고, 빗썸은 약 25% 로 알트코인 투자자·낮은 수수료 선호자에게 인기.",
    "두 거래소 모두 원화 입금·KYC 가능. 본인 거래 패턴(메이저 코인 중심 vs 알트코인 다양) 에 따라 선택이 갈립니다.",
  ],
  a: {
    name: "업비트", blurb: "한국 점유율 1위. 안정성·UI·거래량 최상.",
    iconUrl: fav("upbit.com"), emoji: "🟦", pickRef: { category: "coin", hub: "upbit" },
    recommendedFor: ["코인 입문자", "메이저 코인 중심 거래", "안정성·신뢰도 최우선"],
    pros: ["거래량 압도적 1위", "글로벌 신뢰도 (포브스 평가)", "UI 직관적·앱 안정"],
    cons: ["수수료 메이커·테이커 0.05%", "빗썸 대비 상장 코인 적음"],
  },
  b: {
    name: "빗썸", blurb: "한국 2위. 코인 종류 가장 많고 수수료 낮음.",
    iconUrl: fav("bithumb.com"), emoji: "🟥",
    recommendedFor: ["알트코인 다양 투자자", "낮은 수수료 선호", "신규 상장 빠른 이용"],
    pros: ["수수료 최저 0.04%", "상장 코인 448개 (국내 최다)", "신규 상장 빠름"],
    cons: ["과거 보안 사고 이력", "거래량 업비트 대비 낮음"],
  },
  scores: [
    { label: "거래량·유동성", aScore: 10, bScore: 7 },
    { label: "코인 종류 다양성", aScore: 6, bScore: 10 },
    { label: "수수료 (낮을수록 좋음)", aScore: 8, bScore: 10 },
    { label: "보안·신뢰도", aScore: 9, bScore: 7 },
    { label: "UI·앱 편의성", aScore: 10, bScore: 8 },
    { label: "신규 코인 상장 속도", aScore: 7, bScore: 10 },
  ],
  pricing: [
    { plan: "거래 수수료", aPrice: "0.05%", bPrice: "0.04%", note: "빗썸이 0.01%p 저렴" },
    { plan: "원화 입출금", aPrice: "케이뱅크 연동", bPrice: "NH농협 연동" },
    { plan: "최소 거래", aPrice: "5,000원", bPrice: "1,000원" },
  ],
  scenarios: [
    { scenario: "본인이 코인 입문자", winner: "a", reason: "업비트가 UI·안정성 압도적, 초보 학습 자료 풍부" },
    { scenario: "본인이 알트코인 다양하게 투자", winner: "b", reason: "빗썸 상장 코인 448개로 국내 최다" },
    { scenario: "본인이 수수료에 민감 (단타·헤비 트레이더)", winner: "b", reason: "수수료 0.01%p 차이가 누적 시 큼" },
    { scenario: "본인이 케이뱅크 사용자", winner: "a", reason: "업비트 원화 입출금 즉시 가능" },
    { scenario: "본인이 NH농협 사용자", winner: "b", reason: "빗썸 원화 입출금 즉시 가능" },
    { scenario: "본인이 둘 다 가입하고 싶다", winner: "both", reason: "분산 투자·거래소 리스크 분산 차원에서 흔함" },
  ],
  detailTable: [
    { label: "한국 점유율", aValue: "71.6%", bValue: "25%", bigger: "a" },
    { label: "거래 수수료", aValue: "0.05%", bValue: "0.04%", bigger: "b" },
    { label: "상장 코인", aValue: "301개", bValue: "448개", bigger: "b" },
    { label: "원화 입출금 은행", aValue: "케이뱅크", bValue: "NH농협" },
    { label: "UI·앱", aValue: "최상", bValue: "양호", bigger: "a" },
    { label: "글로벌 평가", aValue: "포브스 신뢰 7위", bValue: "-", bigger: "a" },
    { label: "신규 상장", aValue: "심사 까다로움", bValue: "빠름", bigger: "b" },
    { label: "KYC 절차", aValue: "엄격", bValue: "엄격" },
  ],
  faq: [
    { q: "둘 다 가입해도 되나요?", a: "네. 본인 KYC 만 통과하면 양쪽 동시 가입 가능. 분산 거래·거래소 리스크 분산 차원에서 흔히 사용." },
    { q: "수수료 0.01%p 차이가 정말 큰가요?", a: "단타·헤비 트레이더에게는 누적 효과가 큼 (월 100회 거래 시 수만원). 일반 투자자는 큰 차이 없음." },
    { q: "보안은 어디가 더 안전한가요?", a: "업비트는 최근 사고 없고 글로벌 평가 우세. 빗썸은 과거 사고 이력 있으나 최근 보안 강화. 본인 자산 분산 보관 권장." },
    { q: "원화 입출금 즉시 가능한가요?", a: "본인 거래소 연결 은행(업비트-케이뱅크·빗썸-NH농협) 계좌라야 즉시 가능. 다른 은행은 지연 발생." },
    { q: "신규 코인이 더 빨리 올라오는 곳은?", a: "빗썸이 일반적으로 빠름. 다만 신규 상장은 가격 변동성 큰 위험 자산이라 본인 책임 하 거래." },
  ],
  relatedPicks: [
    { category: "coin", hub: "upbit", label: "업비트 자세히" },
  ],
  relatedKeywords: ["업비트 빗썸", "한국 코인거래소", "코인 수수료 비교", "원화마켓", "코인 입문"],
  publishedAt: TODAY, updatedAt: TODAY,
};

// ===========================================================================
// 13. 업비트 vs 코인원
// ===========================================================================
const UPBIT_VS_COINONE: Comparison = {
  slug: "upbit-vs-coinone",
  title: "업비트 vs 코인원 비교 — 거래량 vs 보안 어디에 가치를 둘까",
  metaTitle: "업비트 vs 코인원 비교",
  shortTitle: "업비트 vs 코인원",
  oneLiner: "거래량·UI 는 업비트, 보안·스테이킹 같은 부가 서비스는 코인원이 유리합니다.",
  headline: "코인원 = 한국 최초 비트코인 스테이킹. 보안 이력 무사고.",
  description: "업비트와 코인원의 한국 코인거래소 비교. 수수료·보안·스테이킹·코인 수.",
  longIntro: [
    "업비트는 거래량·UI 압도적 1위, 코인원은 한국 최초 비트코인 스테이킹(Babylon) 서비스로 패시브 수익을 원하는 중급 투자자에게 인기.",
    "두 거래소 모두 KYC 통과 후 사용. 거래량 중시면 업비트, 부가 서비스(스테이킹·디파이) 중시면 코인원.",
  ],
  a: {
    name: "업비트", blurb: "한국 거래량 1위. 안정성·UI 최상.",
    iconUrl: fav("upbit.com"), emoji: "🟦", pickRef: { category: "coin", hub: "upbit" },
    recommendedFor: ["거래량·유동성 중시", "메이저 코인 거래", "초보자"],
    pros: ["거래량 압도적", "UI 직관적", "글로벌 신뢰도 높음"],
    cons: ["스테이킹 서비스 제한", "코인 종류 코인원보다 적음"],
  },
  b: {
    name: "코인원", blurb: "보안 무사고 + 한국 최초 비트코인 스테이킹.",
    iconUrl: fav("coinone.co.kr"), emoji: "🟧",
    recommendedFor: ["보안 최우선 투자자", "스테이킹·디파이 관심", "중급 투자자"],
    pros: ["설립 이후 해킹 사고 0건", "비트코인 스테이킹 (Babylon)", "코인 종류 385개"],
    cons: ["거래량 업비트 대비 낮음", "UI 업비트보다 학습 곡선"],
  },
  scores: [
    { label: "거래량·유동성", aScore: 10, bScore: 6 },
    { label: "보안 이력", aScore: 9, bScore: 10 },
    { label: "스테이킹·부가 서비스", aScore: 6, bScore: 9 },
    { label: "코인 종류", aScore: 7, bScore: 8 },
    { label: "UI·편의성", aScore: 10, bScore: 7 },
  ],
  pricing: [
    { plan: "거래 수수료", aPrice: "0.05%", bPrice: "0.20% (Maker 0.10%)" },
    { plan: "원화 입출금", aPrice: "케이뱅크", bPrice: "카카오뱅크" },
    { plan: "스테이킹 수수료", aPrice: "없음 (서비스 제한)", bPrice: "수익의 일정 %" },
  ],
  scenarios: [
    { scenario: "본인이 단기 거래·메이저 코인 중심", winner: "a", reason: "업비트 거래량·수수료가 유리" },
    { scenario: "본인이 비트코인 스테이킹으로 패시브 수익", winner: "b", reason: "코인원 Babylon 스테이킹 한국 최초" },
    { scenario: "본인이 보안을 가장 중시", winner: "b", reason: "코인원 무사고 이력" },
    { scenario: "본인이 카카오뱅크 사용자", winner: "b", reason: "코인원 원화 입출금 카카오뱅크 연동" },
    { scenario: "본인이 초보자", winner: "a", reason: "업비트 UI·학습 자료 풍부" },
  ],
  detailTable: [
    { label: "한국 점유율", aValue: "71.6%", bValue: "약 2~3%", bigger: "a" },
    { label: "거래 수수료", aValue: "0.05%", bValue: "0.20%", bigger: "a" },
    { label: "보안 사고 이력", aValue: "최근 무사고", bValue: "설립 후 무사고", bigger: "b" },
    { label: "코인 수", aValue: "301개", bValue: "385개", bigger: "b" },
    { label: "스테이킹", aValue: "제한적", bValue: "비트코인 스테이킹 (Babylon)", bigger: "b" },
    { label: "원화 입출금", aValue: "케이뱅크", bValue: "카카오뱅크" },
    { label: "UI", aValue: "최상", bValue: "양호", bigger: "a" },
    { label: "KYC", aValue: "엄격", bValue: "엄격" },
  ],
  faq: [
    { q: "코인원 스테이킹 수익률은 어느 정도인가요?", a: "비트코인 Babylon 스테이킹 약 연 3~7% 변동. 시점·물량·수수료에 따라 다르므로 코인원 공식 안내 확인." },
    { q: "코인원이 정말 한 번도 해킹된 적이 없나요?", a: "설립 이후 거래소 자체 해킹 사고는 공식 발표 없음. 다만 본인 계정 비밀번호·2FA 관리는 별개." },
    { q: "코인원 수수료가 업비트보다 비싼데 왜 쓰나요?", a: "보안 이력·스테이킹·디파이 같은 부가 서비스 가치를 보고 선택. 거래량보다 자산 운용에 중점." },
    { q: "두 거래소 둘 다 가입 가능한가요?", a: "가능. 분산 보관·거래소 리스크 분산 측면에서 흔히 사용. KYC 만 통과하면 동시 가입." },
    { q: "코인원도 코인 종류가 많은가요?", a: "네. 385개로 빗썸(448) 보다 적지만 업비트(301) 보다 많음." },
  ],
  relatedPicks: [
    { category: "coin", hub: "upbit", label: "업비트 자세히" },
  ],
  relatedKeywords: ["업비트 코인원", "비트코인 스테이킹", "코인원 보안", "한국 코인거래소", "Babylon"],
  publishedAt: TODAY, updatedAt: TODAY,
};

// ===========================================================================
// 14. 코빗 vs 코인원
// ===========================================================================
const KORBIT_VS_COINONE: Comparison = {
  slug: "korbit-vs-coinone",
  title: "코빗 vs 코인원 비교 — 한국 코인거래소 3·4위 어느 게 더 안전한가",
  metaTitle: "코빗 vs 코인원 비교",
  shortTitle: "코빗 vs 코인원",
  oneLiner: "두 거래소 모두 보안 무사고. 코인원은 스테이킹·코인 종류, 코빗은 안정성·신한은행 연동이 강점.",
  headline: "두 곳 모두 마이너 점유율이지만 보안·안정성 면에서 평가 양호.",
  description: "한국 3·4위 코인거래소 코빗과 코인원 비교. 보안·코인 종류·은행 연동·수수료.",
  longIntro: [
    "코빗과 코인원은 한국 코인거래소 3·4위로 점유율은 작지만 두 거래소 모두 설립 이후 큰 보안 사고가 없는 안정적인 사업자.",
    "코인원은 코인 종류·스테이킹 서비스가 강점, 코빗은 신한은행 연동·안정적 운영이 강점. 본인 사용 패턴에 따라 선택.",
  ],
  a: {
    name: "코빗", blurb: "한국 4위 거래소. 신한은행 연동·안정성.",
    iconUrl: fav("korbit.co.kr"), emoji: "🟪",
    recommendedFor: ["신한은행 사용자", "안정적 운영 선호", "메이저 코인 중심"],
    pros: ["신한은행 원화 입출금", "보안 사고 이력 적음", "꾸준한 운영"],
    cons: ["코인 종류 적음 (202개)", "거래량·유동성 낮음"],
  },
  b: {
    name: "코인원", blurb: "한국 3위 거래소. 코인 종류·스테이킹 강점.",
    iconUrl: fav("coinone.co.kr"), emoji: "🟧",
    recommendedFor: ["다양한 알트코인 거래", "스테이킹·디파이 관심", "보안 중시"],
    pros: ["코인 종류 385개", "비트코인 스테이킹 (Babylon)", "보안 무사고"],
    cons: ["거래량 업비트·빗썸 대비 낮음", "수수료 다소 높음"],
  },
  scores: [
    { label: "보안 이력", aScore: 9, bScore: 10 },
    { label: "코인 종류", aScore: 5, bScore: 9 },
    { label: "거래량·유동성", aScore: 5, bScore: 7 },
    { label: "스테이킹·부가 서비스", aScore: 5, bScore: 9 },
    { label: "은행 연동 편의", aScore: 8, bScore: 8 },
  ],
  pricing: [
    { plan: "거래 수수료", aPrice: "0.20% (Maker 0.08%)", bPrice: "0.20% (Maker 0.10%)" },
    { plan: "원화 입출금", aPrice: "신한은행", bPrice: "카카오뱅크" },
    { plan: "스테이킹", aPrice: "일부", bPrice: "비트코인·이더리움 등" },
  ],
  scenarios: [
    { scenario: "본인이 신한은행 사용자", winner: "a", reason: "코빗 신한 연동 원화 입출금 즉시" },
    { scenario: "본인이 카카오뱅크 사용자", winner: "b", reason: "코인원 카카오뱅크 연동" },
    { scenario: "본인이 스테이킹으로 패시브 수익", winner: "b", reason: "코인원 Babylon 스테이킹" },
    { scenario: "본인이 다양한 알트코인 거래", winner: "b", reason: "코인원 385 vs 코빗 202" },
    { scenario: "본인이 보안만 보고 거래소 선택", winner: "both", reason: "둘 다 무사고 이력. 본인 은행·코인 취향으로 결정" },
  ],
  detailTable: [
    { label: "한국 점유율", aValue: "약 2%", bValue: "약 2~3%" },
    { label: "거래 수수료", aValue: "0.20%", bValue: "0.20%" },
    { label: "코인 종류", aValue: "202개", bValue: "385개", bigger: "b" },
    { label: "원화 입출금", aValue: "신한은행", bValue: "카카오뱅크" },
    { label: "스테이킹", aValue: "일부", bValue: "비트코인·이더리움", bigger: "b" },
    { label: "보안 이력", aValue: "양호", bValue: "무사고" },
    { label: "거래량", aValue: "낮음", bValue: "중간" },
    { label: "KYC", aValue: "엄격", bValue: "엄격" },
  ],
  faq: [
    { q: "두 거래소가 정말 안전한가요?", a: "두 거래소 모두 설립 이후 큰 보안 사고가 없고 KYC·자금세탁방지 절차 준수. 다만 본인 계정 보안(2FA·비번 관리) 은 별개." },
    { q: "왜 점유율이 낮은데도 선택하는 사람이 있나요?", a: "특정 은행 연동 편의·보안 이력·스테이킹 같은 부가 서비스 때문. 본인 우선순위에 따라." },
    { q: "마이너 거래소 폐업 위험은?", a: "두 거래소는 한국 가상자산사업자 정식 등록 사업자. 폐업 위험은 낮지만 일반적으로 자산을 한 곳에 몰아두지 않는 게 표준 관리." },
    { q: "수수료가 업비트보다 비싼데 단점인가요?", a: "단타·헤비 트레이더에게는 중요하지만 장기 보유 투자자에게는 큰 영향 없음." },
    { q: "코빗 신한 연동의 장점은?", a: "신한은행 계좌라면 입출금 즉시 처리. 다른 은행은 지연 가능." },
  ],
  relatedKeywords: ["코빗 코인원", "한국 코인거래소", "코인 스테이킹", "신한은행 코인", "안전한 거래소"],
  publishedAt: TODAY, updatedAt: TODAY,
};

// ===========================================================================
// 15. 호갱노노 vs 직방
// ===========================================================================
const HOGANGNONO_VS_ZIGBANG: Comparison = {
  slug: "hogangnono-vs-zigbang",
  title: "호갱노노 vs 직방 비교 — 부동산 시세·매물 어느 앱이 본인에게 맞나",
  metaTitle: "호갱노노 vs 직방 비교",
  shortTitle: "호갱노노 vs 직방",
  oneLiner: "아파트 시세·재건축은 호갱노노, 빌라·원룸·매물 검색은 직방이 유리합니다.",
  headline: "호갱노노 = 시세 데이터·정보 강점. 직방 = 매물·중개 강점.",
  description: "부동산 시세·매물 앱 호갱노노와 직방 비교. 강점·약점·사용 시나리오.",
  longIntro: [
    "호갱노노는 아파트 실거래가·재건축·시세 추이를 보는 데 가장 풍부한 데이터를 제공하고, 직방은 빌라·원룸·오피스텔 매물 검색에 강점.",
    "본인 목적이 시세 분석(매수·매도 결정 전) 이면 호갱노노, 실제 매물 구하기면 직방. 두 앱을 병행해서 쓰는 게 일반적.",
  ],
  a: {
    name: "호갱노노", blurb: "아파트 시세·실거래가·재건축 정보 데이터 강점.",
    iconUrl: fav("hogangnono.com"), emoji: "📊", pickRef: { category: "realestate", hub: "hogangnono" },
    recommendedFor: ["아파트 시세 분석", "재건축·재개발 추적", "매수·매도 결정 전 조사"],
    pros: ["아파트 시세·실거래가 풍부", "단지 알림 기능", "재건축·평면도·학군 정보"],
    cons: ["빌라·원룸 매물 약함", "중개 기능 없음"],
  },
  b: {
    name: "직방", blurb: "빌라·원룸·오피스텔 매물 검색·중개 강점.",
    iconUrl: fav("zigbang.com"), emoji: "🔑",
    recommendedFor: ["원룸·빌라 매물 검색", "전월세 구하기", "공인중개사 연결"],
    pros: ["빌라·원룸·오피스텔 매물 다수", "VR 매물 보기", "중개사 연결"],
    cons: ["시세 분석 데이터 호갱노노 대비 약함", "매물 정확성 편차 큼"],
  },
  scores: [
    { label: "아파트 시세 데이터", aScore: 10, bScore: 7 },
    { label: "빌라·원룸 매물", aScore: 5, bScore: 10 },
    { label: "재건축·재개발 정보", aScore: 10, bScore: 6 },
    { label: "중개·계약 연결", aScore: 4, bScore: 10 },
    { label: "단지 알림·추적", aScore: 10, bScore: 7 },
  ],
  pricing: [
    { plan: "기본 사용", aPrice: "무료", bPrice: "무료" },
    { plan: "프리미엄", aPrice: "없음", bPrice: "없음" },
  ],
  scenarios: [
    { scenario: "본인이 아파트 시세 추적·재건축 분석", winner: "a", reason: "호갱노노 데이터 가장 풍부" },
    { scenario: "본인이 원룸·빌라 전월세 구하기", winner: "b", reason: "직방 매물 가장 많음" },
    { scenario: "본인이 매수 전 시세 비교 + 매물 확인", winner: "both", reason: "호갱노노로 시세 + 직방으로 매물 병행" },
    { scenario: "본인이 공인중개사 연결 받고 싶다", winner: "b", reason: "직방이 중개사 매칭 기능 강점" },
    { scenario: "본인이 단지 가격 변동 알림 받고 싶다", winner: "a", reason: "호갱노노 단지 알림 기능 효과적" },
  ],
  detailTable: [
    { label: "주력 매물", aValue: "아파트", bValue: "빌라·원룸·오피스텔" },
    { label: "시세 데이터", aValue: "매우 풍부", bValue: "양호", bigger: "a" },
    { label: "매물 검색", aValue: "양호", bValue: "매우 풍부", bigger: "b" },
    { label: "재건축 정보", aValue: "강점", bValue: "보통", bigger: "a" },
    { label: "VR·매물 사진", aValue: "양호", bValue: "VR 강점", bigger: "b" },
    { label: "중개사 연결", aValue: "제한적", bValue: "강점", bigger: "b" },
    { label: "단지 알림", aValue: "있음", bValue: "있음" },
    { label: "사용 비용", aValue: "무료", bValue: "무료" },
  ],
  faq: [
    { q: "둘 다 무료로 쓸 수 있나요?", a: "네. 기본 검색·시세 조회는 둘 다 무료. 일부 중개 서비스는 별도 비용." },
    { q: "두 앱 데이터가 다르면 어느 게 정확한가요?", a: "둘 다 국토부 실거래가 공개 데이터를 기반. 다만 표시 시점·필터 차이로 다르게 보일 수 있음. 본인 매수·매도 결정 전 국토부 사이트 직접 확인 권장." },
    { q: "직방으로 빌라 전세 사기 예방되나요?", a: "직방 자체가 사기 예방 도구는 아님. 매물 정보만 제공. 본인이 등기부등본·전세보증보험 확인 별도로." },
    { q: "호갱노노에서 본인 단지 가격 변동 알림 받으려면?", a: "관심 단지 검색 후 알림 등록. 신규 실거래·가격 변동·뉴스 발생 시 이메일·앱 푸시." },
    { q: "어느 앱이 더 신뢰할 만한가요?", a: "용도별로 다름. 시세 분석은 호갱노노, 매물 검색은 직방. 본인 목적에 맞춰 선택." },
  ],
  relatedPicks: [{ category: "realestate", hub: "hogangnono", label: "호갱노노 자세히" }],
  relatedChecklists: [{ slug: "jeonse-contract-safety", label: "전세 계약 체크리스트" }],
  relatedKeywords: ["호갱노노 직방", "부동산 앱 비교", "아파트 시세", "빌라 전세", "원룸 매물"],
  publishedAt: TODAY, updatedAt: TODAY,
};

// ===========================================================================
// 16. 야놀자 vs 여기어때
// ===========================================================================
const YANOLJA_VS_YEOGI: Comparison = {
  slug: "yanolja-vs-yeogi",
  title: "야놀자 vs 여기어때 비교 — NOL로 바뀐 야놀자와 여기어때, 판매 상품·등급 혜택·고객센터·취소 규정 차이",
  metaTitle: "야놀자(NOL) vs 여기어때 비교 (숙소 예약 앱)",
  shortTitle: "야놀자 vs 여기어때",
  oneLiner:
    "두 앱 모두 가입·이용료 없이 국내·해외 숙소와 항공권을 팔고, 같은 숙소의 가격은 쿠폰에 따라 달라져 어느 쪽이 항상 싸다는 답은 없습니다. 공연·스포츠 예매와 인터파크 포인트까지 한 계정으로 쓰려면 야놀자(현 NOL), 조건이 공개된 등급 할인과 24시간 채팅 상담, 공간대여·렌터카까지 한 앱에서 보려면 여기어때가 맞습니다.",
  headline: "같은 숙소를 두 앱에서 같은 날짜로 검색해 쿠폰을 적용한 결제 금액과 무료 취소 기한을 함께 비교하세요.",
  description:
    "야놀자(2025년 앱 이름 NOL로 변경)와 여기어때를 공식 앱 설명·고객센터 안내·공정위 발표 기준으로 비교했습니다. 판매 상품(공연·렌터카·공간대여 포함 여부), 공식 숙소 수, 계정·포인트 통합, 회원 등급 조건, 고객센터 운영시간, 예약 변경·취소 규정, 이용자 수까지 정리했습니다. (2026년 12월 확인 기준)",
  longIntro: [
    "야놀자와 여기어때는 국내 숙소 예약 앱으로 시작해 지금은 해외 숙소·항공권·레저까지 파는 여행 앱입니다. 공정거래위원회는 2025년 8월 두 회사를 온라인 숙박예약 시장 1위(야놀자)·2위(여기어때) 사업자로 봤습니다. 야놀자는 2025년 운영사 놀유니버스가 인터파크와 서비스를 합치면서 앱 이름을 'NOL'로 바꿨고, 2026년 9월에는 NOL 인터파크투어·NOL 티켓까지 NOL 앱 하나로 옮겼습니다.",
    "실제 차이는 '무엇을 같이 살 수 있나'와 '혜택·상담 조건'에서 납니다. NOL은 숙소·항공·레저에 콘서트·뮤지컬·스포츠 예매(옛 인터파크 티켓)가 더해졌고, 야놀자·인터파크·트리플 계정과 포인트를 NOL 계정·NOL 포인트로 합쳤습니다. 여기어때는 국내·해외 숙소, 항공, 해외 투어, 패키지 여행에 렌터카 가격 비교와 공간대여(파티룸·스터디룸)까지 메뉴로 두고, 최근 2년 이용 횟수로 정해지는 무료 등급제 '엘리트'와 고객센터 운영시간(숙소 채팅 상담 24시간)을 공개합니다.",
    "가격은 두 앱이 같은 숙소를 팔더라도 앱별 쿠폰·특가에 따라 매번 달라지므로 한쪽이 항상 싸다고 말할 근거는 없습니다. 두 앱 모두 입점 숙소가 파는 상품은 중개만 하고 취소·환불은 결제 때 안내된 숙소별 규정을 따릅니다. 같은 날짜로 양쪽을 검색해 쿠폰 적용 후 결제 금액과 무료 취소 기한을 함께 보고 고르는 것이 가장 확실합니다.",
  ],
  a: {
    name: "야놀자 (NOL)",
    blurb: "놀유니버스가 운영. 2025년 야놀자 앱 이름을 NOL로 바꾸고 인터파크 투어·티켓을 합친 숙소·항공·레저·공연 예약 앱.",
    iconUrl: fav("yanolja.com"),
    emoji: "🏨",
    pickRef: { category: "travel", hub: "yanolja" },
    recommendedFor: [
      "숙소와 함께 콘서트·뮤지컬·스포츠 표도 한 앱에서 예매하는 사람",
      "인터파크·트리플을 쓰던 계정과 포인트를 이어서 쓰려는 사람",
      "해외 숙소까지 한 앱에서 넓게 찾아보려는 사람 (앱 설명 기준 국내외 320만 숙소)",
    ],
    pros: [
      "숙소·항공·레저에 공연·스포츠 예매(옛 인터파크 티켓)까지 한 앱에서",
      "야놀자·인터파크·트리플 계정과 포인트를 NOL 계정·NOL 포인트로 통합",
      "앱스토어 설명 기준 국내외 320만 숙소",
      "2026년 12월 여행 계획부터 상품 구매까지 돕는 AI 서비스 'AI 노리' 출시",
    ],
    cons: [
      "2025~2026년 통합(앱 이름 변경, 인터파크투어·티켓 이전)이 이어져 화면·메뉴 구성이 자주 바뀜",
      "회원 등급(골드 등) 세부 조건은 앱 안에서 확인해야 함",
      "입점 판매자 상품은 놀유니버스가 통신판매중개자 — 환불 등 책임은 판매자에게 있다고 고지",
      "2025년 8월 숙박업소 광고 쿠폰 소멸 행위로 공정위 과징금 5억 4천만 원 처분",
    ],
  },
  b: {
    name: "여기어때",
    blurb: "여기어때컴퍼니가 운영하는 숙소·여행 예약 앱. 국내·해외 숙소, 항공, 패키지, 렌터카, 공간대여까지. 무료 등급제 '엘리트'.",
    iconUrl: fav("yeogi.com"),
    emoji: "🏩",
    pickRef: { category: "travel", hub: "yeogi" },
    recommendedFor: [
      "숙소 외에 렌터카 비교나 파티룸·스터디룸 공간대여까지 한 앱에서 하려는 사람",
      "1년에 몇 번씩 꾸준히 예약해 조건이 공개된 등급 쿠폰을 받으려는 사람",
      "밤늦게라도 채팅으로 예약 상담을 받아야 하는 사람",
    ],
    pros: [
      "국내·해외 숙소, 항공, 해외 투어, 패키지, 렌터카, 레저·티켓, 공간대여까지 메뉴 제공",
      "엘리트 등급 조건 공개 — 최근 2년 3회 이상 이용(실결제 5만 원 이상), 가입비 없음",
      "고객센터 운영시간 공개 — 숙소 전화 상담 오전 9시~새벽 3시, 채팅 24시간",
      "예약 취소를 앱·웹 예약 내역에서 직접 처리",
    ],
    cons: [
      "결제 후 날짜·객실 변경 불가 — 취소 후 다시 결제해야 하고 규정에 따라 수수료 발생",
      "공식 메뉴는 레저·입장권까지 — 콘서트·뮤지컬 같은 공연 예매는 안내돼 있지 않음",
      "패키지·항공 고객센터는 평일 오전 9시~오후 6시만 운영",
      "2025년 8월 숙박업소 광고 쿠폰 소멸 행위로 공정위 과징금 10억 원 처분",
    ],
  },
  scores: [
    { label: "여행 상품 범위", aScore: 9, bScore: 9, note: "NOL은 숙소·항공·레저·공연·입장권(앱스토어 설명)에 인터파크투어를 통합했고, 여기어때는 국내·해외 숙소·항공·해외 투어·패키지·렌터카·레저·티켓·공간대여를 메뉴로 둡니다. 구성만 다르고 폭은 비슷합니다." },
    { label: "공연·스포츠 예매", aScore: 9, bScore: 5, note: "NOL은 콘서트·뮤지컬·연극·전시·스포츠 예매(옛 인터파크 티켓)를 앱에서 제공합니다. 여기어때 공식 메뉴·앱 설명은 레저·입장권·모바일교환권까지 안내합니다." },
    { label: "계정·포인트 통합", aScore: 9, bScore: 7, note: "NOL은 야놀자·인터파크·트리플 회원을 NOL 계정 하나로, 포인트를 NOL 포인트로 합쳤습니다. 여기어때는 자체 포인트(리뷰 작성 시 최대 2,000P)를 씁니다." },
    { label: "하루 이용자 수", aScore: 9, bScore: 7, note: "모바일인덱스 집계(2026년 9월 1~13일) 일평균 이용자 수는 NOL 74만 8,143명, 여기어때 34만 1,015명입니다. NOL 수치에는 티켓·투어 통합 효과가 포함돼 있습니다." },
    { label: "앱스토어 평점", aScore: 9, bScore: 9, note: "2026년 12월 16일 한국 App Store 기준 NOL 4.8점(평가 98만 개), 여기어때 4.8점(평가 17만 개)으로 같습니다." },
  ],
  pricing: [
    { plan: "가입·검색·예약 이용료", aPrice: "무료", bPrice: "무료", note: "두 앱 모두 숙박·상품 요금만 결제합니다." },
    { plan: "회원 등급", aPrice: "NOL 등급제 운영 (골드 등, 세부 조건은 앱에서 확인)", bPrice: "베이직 → 엘리트(최근 2년 3회↑) → 엘리트 플러스(7회↑), 가입비 없음", note: "여기어때는 실결제 5만 원 이상 예약만 횟수에 넣고 패키지는 제외합니다. (2026년 12월 확인 기준)" },
    { plan: "포인트", aPrice: "NOL 포인트 (야놀자·인터파크·트리플 포인트 통합)", bPrice: "여기어때 포인트 (리뷰 작성 시 최대 2,000P)" },
  ],
  scenarios: [
    { scenario: "공연을 보러 가면서 근처 숙소도 같은 앱에서 잡고 싶다", winner: "a", reason: "NOL은 2026년 9월 NOL 티켓(옛 인터파크 티켓)을 앱에 통합해 공연·스포츠 예매와 숙소 예약을 한 계정으로 합니다." },
    { scenario: "인터파크나 트리플을 쓰다가 포인트가 남아 있다", winner: "a", reason: "놀유니버스는 야놀자·인터파크·트리플 회원을 NOL 계정으로 통합하고 각 포인트를 NOL 포인트로 전환한다고 밝혔습니다." },
    { scenario: "밤늦게 체크인 문제로 상담이 필요하다", winner: "b", reason: "여기어때는 국내·해외 숙소 전화 상담 오전 9시~새벽 3시, 채팅 상담 24시간을 공식 안내합니다. NOL은 앱 설명에 전화(1644-1346)·카카오톡 창구를 안내하니 운영시간은 앱에서 확인하세요." },
    { scenario: "1년에 몇 번씩 꾸준히 예약해 등급 쿠폰을 받고 싶다", winner: "b", reason: "여기어때는 최근 2년 3회 이상(실결제 5만 원 이상) 이용하면 엘리트, 7회 이상이면 엘리트 플러스가 되는 조건과 혜택을 공식 페이지에 공개합니다." },
    { scenario: "같은 숙소를 가장 싸게 예약하고 싶다", winner: "both", reason: "같은 숙소라도 앱별 쿠폰·특가로 결제 금액이 달라집니다. 두 앱에서 같은 날짜로 검색해 쿠폰 적용 후 금액을 비교하세요." },
    { scenario: "일정이 바뀔 수도 있는 여행이다", winner: "both", reason: "두 앱 모두 숙소별 취소 규정을 따르고, 여기어때는 결제 후 날짜·객실 변경이 안 돼 취소 후 다시 결제해야 합니다. 어느 앱이든 무료 취소 기한이 넉넉한 객실을 고르세요." },
  ],
  detailTable: [
    { label: "운영사", aValue: "(주)놀유니버스 — 2025년 앱 이름 야놀자 → NOL", bValue: "(주)여기어때컴퍼니 — 2019년 CVC캐피탈 인수" },
    { label: "예약할 수 있는 것", aValue: "국내·해외 숙소, 항공, 레저, 공연·스포츠, 입장권 + 인터파크투어 통합", bValue: "국내·해외 숙소, 항공, 해외 투어, 패키지, 항공+숙소, 렌터카, 레저·티켓, 공간대여" },
    { label: "공식 안내 숙소 수", aValue: "국내외 320만 (앱스토어 설명)", bValue: "국내 5만 개 숙소 정보 (앱스토어 설명, 해외 숙소 수는 미공개)" },
    { label: "계정·포인트", aValue: "NOL 계정 하나로 야놀자·인터파크·트리플 통합, NOL 포인트", bValue: "여기어때 계정, 여기어때 포인트 (리뷰 최대 2,000P)" },
    { label: "회원 등급", aValue: "등급제 운영 (골드 등) — 세부 조건은 앱에서 확인", bValue: "베이직·엘리트(2년 3회↑)·엘리트 플러스(2년 7회↑), 무료" },
    { label: "고객센터", aValue: "전화 1644-1346, 앱 문의, 카카오톡 'NOL 고객센터'", bValue: "전화 1670-6250 — 숙소·해외 투어 오전 9시~새벽 3시, 채팅 24시간 / 패키지·항공 평일 9~18시" },
    { label: "예약 변경·취소", aValue: "상품별 취소 규정 적용, 입점 판매자 상품은 놀유니버스가 통신판매중개자", bValue: "앱·웹에서 직접 취소, 날짜·객실 변경 불가(취소 후 재결제), 입점 판매자 상품은 통신판매중개" },
    { label: "하루 이용자 수 (2026년 9월 1~13일, 모바일인덱스)", aValue: "74만 8,143명", bValue: "34만 1,015명", bigger: "a" },
    { label: "App Store 평점 (2026년 12월 16일)", aValue: "4.8 (평가 98만 개)", bValue: "4.8 (평가 17만 개)" },
    { label: "공정위 처분 (2025년 8월)", aValue: "과징금 5억 4천만 원 (숙박업소 광고 쿠폰 소멸)", bValue: "과징금 10억 원 (숙박업소 광고 쿠폰 소멸)" },
  ],
  faq: [
    {
      q: "야놀자랑 여기어때 가격 차이 있나요?",
      a: "같은 숙소라도 앱별 쿠폰·특가에 따라 결제 금액이 달라질 수 있고, 어느 쪽이 항상 싸다는 근거는 없습니다. 두 앱에서 같은 날짜·객실로 검색해 보유 쿠폰을 적용한 결제 금액과 무료 취소 기한을 함께 비교하세요.",
    },
    {
      q: "야놀자가 NOL로 바뀐 건가요?",
      a: "네. 운영사 놀유니버스는 2025년 3월 야놀자 플랫폼 이름을 'NOL'로 바꾼다고 발표했고, 같은 해 4월 앱 이름이 바뀌었습니다. 2026년 9월에는 NOL 인터파크투어와 NOL 티켓 기능도 NOL 앱으로 옮겼습니다. yanolja.com 으로 들어가도 NOL 사이트로 연결됩니다.",
    },
    {
      q: "해외 숙소나 항공권은 어느 앱에서 예약하나요?",
      a: "둘 다 됩니다. NOL은 앱 설명 기준 국내외 320만 숙소와 항공권 비교 예매를, 여기어때는 해외 숙소·항공·해외 투어·패키지 여행을 판매합니다. 해외 호텔은 호텔스컴바인·트리바고 같은 가격 비교 사이트에서도 같은 날짜로 확인해 보면 비교 범위가 넓어집니다.",
    },
    {
      q: "야놀자와 여기어때 멤버십(등급) 차이는?",
      a: "여기어때는 무료 등급제 '엘리트'를 운영합니다. 최근 2년 안에 실결제 5만 원 이상 이용을 3번 마치면 엘리트, 7번이면 엘리트 플러스가 되고 전용 쿠폰·일부 국내 숙소 추가 할인을 받습니다. NOL도 골드 등 등급제를 운영하지만 세부 조건은 앱 안에서 확인해야 합니다. '여기어때 블랙'은 유료 멤버십이 아니라 고급 숙소 모음입니다.",
    },
    {
      q: "예약 취소·환불은 어떻게 되나요?",
      a: "두 앱 모두 결제 때 안내된 숙소·상품별 취소 규정을 따르고, 입점 판매자 상품은 앱 운영사가 중개자라 환불 책임은 판매자에게 있다고 고지합니다. 여기어때는 예약 내역에서 직접 취소할 수 있지만 결제 후 날짜·객실 변경은 안 되므로 취소 후 다시 결제해야 합니다.",
    },
    {
      q: "야놀자·여기어때 고객센터 운영시간은?",
      a: "여기어때는 국내·해외 숙소와 해외 투어 전화 상담이 오전 9시~새벽 3시, 채팅 상담이 24시간이고, 패키지·항공은 평일 오전 9시~오후 6시입니다(1670-6250). NOL은 앱 설명에 전화 1644-1346, 앱 마이페이지 문의, 카카오톡 'NOL 고객센터'를 안내하며 운영시간은 앱에서 확인하세요(2026년 12월 확인 기준).",
    },
    {
      q: "야놀자·여기어때가 받은 공정위 제재는 무엇인가요?",
      a: "공정거래위원회는 2025년 8월 두 회사가 숙박업소에 판 광고 상품의 할인 쿠폰 가운데 쓰이지 않은 쿠폰을 보상 없이 소멸시켰다며 시정명령과 과징금을 부과했습니다. 야놀자 5억 4천만 원, 여기어때 10억 원입니다. 숙박업소에 불이익을 준 거래상 지위 남용에 대한 처분입니다.",
    },
    {
      q: "어느 앱을 쓰는 사람이 더 많나요?",
      a: "모바일인덱스 집계(2026년 9월 1~13일) 일평균 이용자 수는 NOL 74만 8,143명, 여기어때 34만 1,015명입니다. 다만 NOL 수치에는 공연 티켓·인터파크투어 통합 효과가 포함돼 숙소 예약만의 비교는 아닙니다.",
    },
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
  title: "쿠팡 vs 네이버쇼핑 비교 — 어디서 사는 게 더 싸고 빠른가",
  metaTitle: "쿠팡 vs 네이버쇼핑 비교",
  shortTitle: "쿠팡 vs 네이버쇼핑",
  oneLiner: "빠른 배송·생필품은 쿠팡, 가격 비교·다양한 셀러는 네이버쇼핑이 유리합니다.",
  headline: "쿠팡 = 로켓배송 편의성, 네이버쇼핑 = 최저가 비교·포인트 적립.",
  description: "한국 1·2위 쇼핑 플랫폼 쿠팡과 네이버쇼핑 비교. 가격·배송·멤버십·포인트.",
  longIntro: [
    "쿠팡은 로켓배송으로 빠른 배송이 강점, 네이버쇼핑은 셀러 다양성·가격 비교·포인트 적립이 강점.",
    "한국 최대 쇼핑 앱 1·2위. 같은 상품도 매장별 가격이 다른 경우가 많아 큰 결제 전 양쪽 검색이 표준.",
  ],
  a: {
    name: "쿠팡", blurb: "로켓배송 일등. 생필품·당일 배송 강점.",
    iconUrl: fav("coupang.com"), emoji: "📦", pickRef: { category: "shopping", hub: "coupang" },
    recommendedFor: ["빠른 배송 필요", "생필품 정기 구매", "와우 멤버십 활용"],
    pros: ["로켓배송 (당일·익일)", "와우 멤버십 무료 배송·OTT", "반품·교환 편함"],
    cons: ["같은 상품이 네이버보다 비쌀 수 있음", "셀러 다양성 작음"],
  },
  b: {
    name: "네이버쇼핑", blurb: "가격 비교 + 다양한 셀러 + 네이버 포인트.",
    iconUrl: fav("shopping.naver.com"), emoji: "🟩",
    recommendedFor: ["같은 상품 가격 비교 후 구매", "다양한 셀러·소상공인 매물", "네이버 포인트 적립"],
    pros: ["가격 비교 기능 강력", "셀러·매물 매우 다양", "네이버 포인트 적립·전환"],
    cons: ["배송이 쿠팡보다 느림 (셀러별 차이)", "반품·교환 셀러별 정책 다름"],
  },
  scores: [
    { label: "배송 속도", aScore: 10, bScore: 6 },
    { label: "가격 비교 편의", aScore: 6, bScore: 10 },
    { label: "셀러 다양성", aScore: 7, bScore: 10 },
    { label: "반품·교환 편의", aScore: 9, bScore: 6 },
    { label: "포인트·멤버십", aScore: 9, bScore: 9 },
  ],
  pricing: [
    { plan: "기본", aPrice: "무료", bPrice: "무료" },
    { plan: "멤버십", aPrice: "와우 월 7,890원", bPrice: "네이버플러스 월 4,900원" },
    { plan: "배송비", aPrice: "와우 가입자 무료", bPrice: "셀러별 차이" },
  ],
  scenarios: [
    { scenario: "본인이 생필품 정기 구매 + 빠른 배송", winner: "a", reason: "쿠팡 로켓배송 + 와우 멤버십" },
    { scenario: "본인이 같은 상품 가격 비교 후 구매", winner: "b", reason: "네이버쇼핑 가격 비교 표 강력" },
    { scenario: "본인이 네이버 포인트 자주 적립·전환", winner: "b", reason: "네이버 생태계 통합 (페이·웹툰·금융 등)" },
    { scenario: "본인이 반품·교환이 잦다", winner: "a", reason: "쿠팡 자체 직배·반품 정책 간결" },
    { scenario: "본인이 소상공인 매물·니치 상품 찾기", winner: "b", reason: "네이버쇼핑 셀러 다양성" },
  ],
  detailTable: [
    { label: "강점", aValue: "로켓배송·당일", bValue: "가격 비교·다양한 셀러" },
    { label: "멤버십", aValue: "와우 월 7,890원", bValue: "네이버플러스 월 4,900원" },
    { label: "배송", aValue: "쿠팡 자체 + 익일/당일", bValue: "셀러별 1~3일" },
    { label: "반품·교환", aValue: "간결", bValue: "셀러별 차이", bigger: "a" },
    { label: "가격 비교", aValue: "내장 없음", bValue: "강력", bigger: "b" },
    { label: "포인트", aValue: "쿠페이 머니", bValue: "네이버 포인트", bigger: "b" },
    { label: "OTT·생활", aValue: "쿠팡플레이 포함", bValue: "별도" },
    { label: "사용자 수", aValue: "2,500만", bValue: "약 3,000만" },
  ],
  faq: [
    { q: "와우 멤버십 가입할 가치가 있나요?", a: "월 로켓배송 4~5건 또는 쿠팡플레이 1건 정도 사용하면 손익분기점. 첫 30일 무료 체험으로 본인 사용 빈도 검증 후 결정." },
    { q: "같은 상품이 어디가 더 싼가요?", a: "매번 다름. 본인이 결제 전 양쪽 모두 검색해 비교가 표준. 큰 결제일수록 비교 효과 큼." },
    { q: "네이버페이 포인트 어디까지 쓸 수 있나요?", a: "네이버 생태계 전반(웹툰·게임·금융·쇼핑) 에서 사용. 본인 평소 네이버 사용 빈도가 크면 적립 효과 큼." },
    { q: "쿠팡 반품 정말 다 무료인가요?", a: "와우 회원은 대부분 반품 비용 무료. 비회원은 셀러·상품별 정책에 따라 다름." },
    { q: "두 앱 다 안 쓰는 게 손해인가요?", a: "본인 결제 패턴·생활 환경에 따라. 한국 평균 사용자는 두 앱 다 설치 후 상품별로 비교해 선택하는 게 일반적." },
  ],
  relatedPicks: [{ category: "shopping", hub: "coupang", label: "쿠팡 자세히" }],
  relatedKeywords: ["쿠팡 네이버쇼핑", "쇼핑 앱 비교", "와우 멤버십", "네이버페이 포인트", "온라인 쇼핑"],
  publishedAt: TODAY, updatedAt: TODAY,
};

// ===========================================================================
// 18. 11번가 vs G마켓
// ===========================================================================
const ELEVENST_VS_GMARKET: Comparison = {
  slug: "11st-vs-gmarket",
  title: "11번가 vs G마켓 비교 — 한국 오픈마켓 양강 어느 게 본인한테 맞나",
  metaTitle: "11번가 vs G마켓 비교",
  shortTitle: "11번가 vs G마켓",
  oneLiner: "프로모션·SK 멤버십은 11번가, 스마일클럽 적립·아마존 연동은 G마켓이 강점입니다.",
  headline: "두 앱 모두 매일 가격이 다르고 쿠폰·할인 폭이 큼. 큰 결제 전 양쪽 비교 표준.",
  description: "한국 오픈마켓 11번가와 G마켓 비교. 가격·쿠폰·멤버십·해외직구 통합.",
  longIntro: [
    "11번가와 G마켓은 한국 오픈마켓 3·4위로 쿠팡·네이버쇼핑 다음 규모. 두 곳 모두 자체 멤버십과 프로모션이 활발해 본인 사용 패턴에 따라 선택.",
    "11번가는 SK 생태계·아마존 연동(과거), G마켓은 스마일클럽 적립·옥션 통합이 강점. 같은 상품 결제 전 양쪽 비교가 표준.",
  ],
  a: {
    name: "11번가", blurb: "SK 그룹 운영. 프로모션 빈번, T멤버십 연동.",
    iconUrl: fav("11st.co.kr"), emoji: "1️⃣",
    recommendedFor: ["SK 텔레콤·T 멤버십 사용자", "프로모션 자주 활용", "쇼핑 + 결제 통합"],
    pros: ["SK 생태계 통합 (T멤버십·페이)", "정기 프로모션·할인 큼", "PG·결제 옵션 다양"],
    cons: ["쿠팡 대비 배송 느림", "최근 점유율 감소 추세"],
  },
  b: {
    name: "G마켓", blurb: "신세계 운영. 스마일클럽·옥션 통합.",
    iconUrl: fav("gmarket.co.kr"), emoji: "🇬",
    recommendedFor: ["스마일클럽 멤버십 사용자", "옥션 동시 사용", "신세계 포인트 적립"],
    pros: ["스마일클럽 적립·할인 매력적", "옥션·G마켓 통합 검색", "신세계 백화점·이마트 통합 포인트"],
    cons: ["배송 셀러별 편차", "11번가보다 셀러 다양성 약간 적음"],
  },
  scores: [
    { label: "프로모션 빈도", aScore: 10, bScore: 8 },
    { label: "멤버십 혜택", aScore: 8, bScore: 9 },
    { label: "셀러 다양성", aScore: 9, bScore: 8 },
    { label: "포인트 적립", aScore: 8, bScore: 9 },
    { label: "배송 속도", aScore: 7, bScore: 7 },
  ],
  pricing: [
    { plan: "기본", aPrice: "무료", bPrice: "무료" },
    { plan: "멤버십", aPrice: "T멤버십 연동 (월 0~5,000원)", bPrice: "스마일클럽 (별도)" },
    { plan: "배송비", aPrice: "셀러별", bPrice: "셀러별" },
  ],
  scenarios: [
    { scenario: "본인이 SKT·T멤버십 사용자", winner: "a", reason: "11번가가 SK 생태계 통합 강점" },
    { scenario: "본인이 신세계·이마트 자주 이용", winner: "b", reason: "G마켓이 신세계 포인트 통합" },
    { scenario: "본인이 옥션 자주 이용", winner: "b", reason: "G마켓·옥션 통합 검색 가능" },
    { scenario: "본인이 큰 결제 전 가격 비교", winner: "both", reason: "두 앱 + 쿠팡·네이버쇼핑까지 모두 비교 표준" },
    { scenario: "본인이 프로모션·쿠폰 적극 활용", winner: "a", reason: "11번가 프로모션 빈도 큼" },
  ],
  detailTable: [
    { label: "운영", aValue: "SK 스토아", bValue: "신세계·이마트" },
    { label: "멤버십", aValue: "T멤버십 연동", bValue: "스마일클럽" },
    { label: "프로모션", aValue: "매우 빈번", bValue: "빈번", bigger: "a" },
    { label: "포인트 적립", aValue: "11페이", bValue: "신세계 포인트", bigger: "b" },
    { label: "배송", aValue: "셀러별 1~3일", bValue: "셀러별 1~3일" },
    { label: "옥션 통합", aValue: "없음", bValue: "있음", bigger: "b" },
    { label: "PG·결제", aValue: "다양", bValue: "다양" },
    { label: "사용자", aValue: "약 970만", bValue: "약 630만" },
  ],
  faq: [
    { q: "스마일클럽 가입할 가치가 있나요?", a: "본인이 G마켓·옥션을 월 2~3건 이상 이용하면 손익분기점. 신세계·이마트 통합 포인트로 추가 가치 발생." },
    { q: "11번가가 SKT 사용자만 이득인가요?", a: "그렇지는 않지만 T멤버십·11페이·SK 통신 연동 혜택이 SKT 사용자에게 집중. 본인이 비 SKT 사용자면 가치 절감." },
    { q: "G마켓 옥션 통합이 무슨 뜻인가요?", a: "한 계정으로 G마켓·옥션 양쪽 검색·결제 가능. 매물 풀이 합쳐져 가격 비교가 더 정확함." },
    { q: "쿠팡·네이버쇼핑이랑 어떻게 다른가요?", a: "11번가·G마켓은 셀러 중심 오픈마켓. 쿠팡은 자체 직판 + 셀러, 네이버쇼핑은 가격 비교 중심. 본인 결제 패턴에 따라 4개 모두 활용." },
    { q: "같은 셀러가 여러 앱에 있는데 가격이 왜 다른가요?", a: "셀러가 각 앱별로 다른 가격 책정 + 앱별 쿠폰·프로모션·멤버십 할인 적용으로 최종 가격 다름. 양쪽 비교가 표준." },
  ],
  relatedKeywords: ["11번가 G마켓", "오픈마켓 비교", "스마일클럽", "T멤버십 쇼핑", "한국 쇼핑 앱"],
  publishedAt: TODAY, updatedAt: TODAY,
};

// ===========================================================================
// 19. 크몽 vs 숨고
// ===========================================================================
const KMONG_VS_SOOMGO: Comparison = {
  slug: "kmong-vs-soomgo",
  title: "크몽 vs 숨고 비교 — 프리랜서·외주 플랫폼 어느 게 본인한테 맞나",
  metaTitle: "크몽 vs 숨고 비교",
  shortTitle: "크몽 vs 숨고",
  oneLiner: "디지털·전문 작업(디자인·IT·번역) 은 크몽, 생활 서비스(이사·과외·청소) 는 숨고가 강점입니다.",
  headline: "본인 카테고리에 더 맞는 플랫폼에서 시작 → 평점 쌓이면 다른 곳도 확장.",
  description: "한국 프리랜서·외주 양대 플랫폼 크몽과 숨고 비교. 카테고리·수수료·결제·정산.",
  longIntro: [
    "크몽은 디자인·IT·번역·마케팅 같은 디지털·전문 작업이 강점이고, 숨고는 이사·과외·청소 같은 생활 서비스·오프라인 매칭이 강점.",
    "두 플랫폼 모두 한국 No.1 수준이며 수수료 구조가 다름. 본인 카테고리에 더 맞는 곳에서 시작하는 게 효율적.",
  ],
  a: {
    name: "크몽", blurb: "디지털·전문 작업 (디자인·IT·번역·마케팅) 1순위.",
    iconUrl: fav("kmong.com"), emoji: "💼",
    recommendedFor: ["디자인·IT·번역 전문가", "원격 근무 가능 작업", "장기 프로젝트 수주"],
    pros: ["디지털 작업 카테고리 700+", "포트폴리오·평점 시스템 발달", "원격 작업·결제 표준화"],
    cons: ["판매 수수료 약 20%", "오프라인·생활 서비스 약함"],
  },
  b: {
    name: "숨고", blurb: "생활 서비스·오프라인 매칭 (이사·과외·청소).",
    iconUrl: fav("soomgo.com"), emoji: "🤝",
    recommendedFor: ["이사·과외·청소 등 오프라인 서비스", "지역 기반 매칭", "견적·상담 위주 거래"],
    pros: ["생활 서비스 카테고리 풍부", "견적 요청 매칭 방식", "지역 기반 접근성"],
    cons: ["원격 디지털 작업 카테고리 약함", "수수료가 견적·상담 비용 구조라 복잡"],
  },
  scores: [
    { label: "디자인·IT·번역", aScore: 10, bScore: 6 },
    { label: "이사·과외·청소", aScore: 5, bScore: 10 },
    { label: "원격 작업 적합성", aScore: 10, bScore: 6 },
    { label: "오프라인 매칭", aScore: 5, bScore: 10 },
    { label: "초기 진입 장벽", aScore: 7, bScore: 8 },
  ],
  pricing: [
    { plan: "기본 가입·등록", aPrice: "무료", bPrice: "무료" },
    { plan: "판매 수수료", aPrice: "약 20%", bPrice: "견적 비용 + 수수료 구조" },
    { plan: "결제 보호", aPrice: "플랫폼 에스크로", bPrice: "직접 결제 위주" },
  ],
  scenarios: [
    { scenario: "본인이 디자이너·개발자·번역가", winner: "a", reason: "크몽 카테고리·포트폴리오 시스템 발달" },
    { scenario: "본인이 이사·청소·과외 같은 오프라인 서비스 제공", winner: "b", reason: "숨고 지역 매칭·견적 시스템" },
    { scenario: "본인이 평점·리뷰 빨리 쌓고 싶다", winner: "a", reason: "크몽이 디지털 작업 평점 시스템 표준화" },
    { scenario: "본인이 지역 기반 고객 찾기", winner: "b", reason: "숨고 지역 기반 매칭" },
    { scenario: "본인이 둘 다 활동", winner: "both", reason: "디지털 + 오프라인 양쪽 가능. 카테고리별 분산이 표준" },
  ],
  detailTable: [
    { label: "주력 카테고리", aValue: "디지털·전문 (디자인·IT·번역)", bValue: "생활 서비스 (이사·과외·청소)" },
    { label: "거래 방식", aValue: "고정 가격 상품 판매", bValue: "견적 요청·매칭" },
    { label: "수수료", aValue: "약 20%", bValue: "견적·결제 따라 다름" },
    { label: "결제 보호", aValue: "플랫폼 에스크로", bValue: "직접 결제 위주" },
    { label: "원격 작업", aValue: "강점", bValue: "약함", bigger: "a" },
    { label: "오프라인 매칭", aValue: "약함", bValue: "강점", bigger: "b" },
    { label: "지역 기반", aValue: "전국·원격", bValue: "지역 기반" },
    { label: "한국 점유율", aValue: "프리랜서 1위", bValue: "생활 서비스 1위" },
  ],
  faq: [
    { q: "둘 다 가입해도 되나요?", a: "네. 카테고리가 다르므로 본인 작업 범위에 따라 양쪽 활용. 디지털·오프라인 양쪽 작업 가능하면 동시 등록이 효율적." },
    { q: "크몽 판매 수수료 20% 가 너무 큰가요?", a: "한국 프리랜서 플랫폼 표준 수수료. Fiverr 등 글로벌도 20% 정도. 플랫폼 마케팅·결제 보호 가치 고려." },
    { q: "숨고는 어떻게 돈을 버나요?", a: "고수(숨고 사용자) 가 견적 응답할 때 일정 비용을 결제하는 구조. 직접 매칭이 아니라 견적 요청 기반." },
    { q: "초보자에게는 어느 게 진입 쉬운가요?", a: "디지털 작업 가능자는 크몽이 진입 쉬움 (서비스 등록 후 자동 노출). 생활 서비스는 숨고 (지역 기반 매칭)." },
    { q: "수수료 회피 위해 직거래로 빼는 게 좋나요?", a: "절대 금지. 플랫폼 보호 없어지고 미수금 리스크 100% 본인 부담. 본인 평점이 안정된 후 신뢰 누적된 클라이언트만 부분 직거래 권장." },
  ],
  relatedPicks: [], // 크몽은 주소모음에 없음 (2026-11-18 깨진 링크 정리)
  relatedChecklists: [
    { slug: "freelance-first-contract", label: "외주·프리랜서 첫 계약 체크리스트" },
    { slug: "ai-side-income-start", label: "AI 도구로 첫 부수입 시작" },
  ],
  relatedKeywords: ["크몽 숨고", "프리랜서 플랫폼", "외주 사이트", "한국 프리랜서", "재택 부업"],
  publishedAt: TODAY, updatedAt: TODAY,
};

// ===========================================================================
// 20. 잡코리아 vs 사람인
// ===========================================================================
const JOBKOREA_VS_SARAMIN: Comparison = {
  slug: "jobkorea-vs-saramin",
  title: "잡코리아 vs 사람인 비교 — 채용 사이트 어느 게 본인한테 맞나",
  metaTitle: "잡코리아 vs 사람인 비교",
  shortTitle: "잡코리아 vs 사람인",
  oneLiner: "공채·대기업은 잡코리아, 중견·중소·스타트업 다양성은 사람인이 강점입니다.",
  headline: "두 곳에 모두 이력서 등록 = 한국 직장인 표준. 한쪽에만 공고 올라오는 경우 많음.",
  description: "한국 채용 사이트 잡코리아와 사람인 비교. 공고 범위·이력서·연봉정보·검색.",
  longIntro: [
    "잡코리아와 사람인은 한국 채용 양대 사이트로 공고가 한쪽에만 등록되는 경우가 많아 양쪽 모두 이력서 등록 + 알림 설정이 표준 패턴.",
    "잡코리아는 공채·대기업 중심, 사람인은 중견·중소·스타트업 폭이 넓음. 본인 타겟 회사 규모에 따라 가중치 다름.",
  ],
  a: {
    name: "잡코리아", blurb: "공채·대기업 공고 중심.",
    iconUrl: fav("jobkorea.co.kr"), emoji: "💼", pickRef: { category: "jobs", hub: "jobkorea" },
    recommendedFor: ["대기업·공기업 공채 준비", "신입·경력 정기 채용", "연봉정보 조회"],
    pros: ["공채 시즌 공고 가장 많음", "연봉정보 풍부", "대기업 채용 정보 빠름"],
    cons: ["중소·스타트업 폭 사람인 대비 작음", "이력서 자동 작성 도구 일반적"],
  },
  b: {
    name: "사람인", blurb: "중견·중소·스타트업 공고 폭 넓음.",
    iconUrl: fav("saramin.co.kr"), emoji: "👥", pickRef: { category: "jobs", hub: "saramin" },
    recommendedFor: ["중소·중견 회사 지원", "스타트업·신생 회사 정보", "지역 기반 채용"],
    pros: ["중소·스타트업 공고 가장 풍부", "회사 평점·후기 데이터", "직무·태그 기반 검색 강력"],
    cons: ["대기업 공채는 잡코리아 대비 약간 적음", "이력서 자동 작성 일반적"],
  },
  scores: [
    { label: "공채·대기업 공고", aScore: 10, bScore: 8 },
    { label: "중견·중소·스타트업", aScore: 7, bScore: 10 },
    { label: "연봉정보", aScore: 10, bScore: 8 },
    { label: "회사 평점·후기", aScore: 7, bScore: 10 },
    { label: "이력서·자기소개서 도구", aScore: 9, bScore: 9 },
  ],
  pricing: [
    { plan: "구직자", aPrice: "무료", bPrice: "무료" },
    { plan: "채용 기업 (참고)", aPrice: "유료 (월 10~수십만원)", bPrice: "유료 (월 10~수십만원)" },
  ],
  scenarios: [
    { scenario: "본인이 대기업·공기업 공채 준비", winner: "a", reason: "잡코리아 공채 시즌 공고 가장 풍부" },
    { scenario: "본인이 중견·중소·스타트업 지원", winner: "b", reason: "사람인 중견·중소 공고 폭 넓음" },
    { scenario: "본인이 회사 평점·내부자 후기 보고 싶다", winner: "b", reason: "사람인 회사 평점·후기 데이터 강함" },
    { scenario: "본인이 연봉정보 정확히 알고 싶다", winner: "a", reason: "잡코리아 연봉정보 표 풍부" },
    { scenario: "본인이 채용 시즌 빠짐없이 알림", winner: "both", reason: "두 곳 모두 등록 + 알림 설정이 표준" },
  ],
  detailTable: [
    { label: "주력", aValue: "공채·대기업", bValue: "중견·중소·스타트업" },
    { label: "공고 수 (대기업)", aValue: "많음", bValue: "양호", bigger: "a" },
    { label: "공고 수 (중소·스타트업)", aValue: "양호", bValue: "많음", bigger: "b" },
    { label: "연봉정보", aValue: "풍부", bValue: "양호", bigger: "a" },
    { label: "회사 평점·후기", aValue: "양호", bValue: "풍부", bigger: "b" },
    { label: "이력서 도구", aValue: "표준", bValue: "표준" },
    { label: "구직자 비용", aValue: "무료", bValue: "무료" },
    { label: "한국 사용자", aValue: "수백만", bValue: "수백만" },
  ],
  faq: [
    { q: "한 곳에만 이력서 등록해도 되나요?", a: "비추. 한국 회사는 한쪽에만 공고를 올리는 경우가 많아 양쪽 등록이 채용 기회 누락 방지에 표준." },
    { q: "이력서를 두 곳에 똑같이 올려도 되나요?", a: "가능. 다만 자기소개서·경력 기술은 본인이 직접 갱신해야 양쪽 최신 상태." },
    { q: "어디가 더 빨리 공고가 올라오나요?", a: "회사·시점에 따라 다름. 대기업 공채는 잡코리아가 빠른 편, 스타트업·중소는 사람인이 빠른 편." },
    { q: "연봉정보가 정확한가요?", a: "두 곳 모두 사용자 입력 + 공시 데이터 기반. 평균은 신뢰 가능하나 개별 회사·연차별 정확도는 한정. 본인 협상 시 추가 자료(원티드·블라인드 등) 병행 권장." },
    { q: "회사 평점은 신뢰할 만한가요?", a: "사람인이 후기 양 많음. 다만 광고성·악의성 후기 가능. 다수 후기 + 최근 + 구체 사례 위주로 판단." },
  ],
  relatedPicks: [
    { category: "jobs", hub: "jobkorea", label: "잡코리아 자세히" },
    { category: "jobs", hub: "saramin", label: "사람인 자세히" },
  ],
  relatedKeywords: ["잡코리아 사람인", "채용 사이트", "이력서", "연봉정보", "공채 사이트"],
  publishedAt: TODAY, updatedAt: TODAY,
};

// ===========================================================================
// 21. 인프런 vs 클래스101
// ===========================================================================
const INFLEARN_VS_CLASS101: Comparison = {
  slug: "inflearn-vs-class101",
  title: "인프런 vs 클래스101 비교 — 온라인 강의 어느 게 본인 학습에 맞나",
  metaTitle: "인프런 vs 클래스101 비교",
  shortTitle: "인프런 vs 클래스101",
  oneLiner: "IT·개발·직무 강의는 인프런, 취미·라이프스타일·자기계발은 클래스101 이 강점입니다.",
  headline: "인프런 = 강의별 단품 결제·평생 시청. 클래스101 = 월 구독으로 무제한 수강.",
  description: "한국 온라인 강의 인프런과 클래스101 비교. 강의 분야·결제 모델·수강 환경.",
  longIntro: [
    "인프런과 클래스101 은 한국 온라인 강의 양대 플랫폼. 결제 모델과 강의 분야가 완전히 다릅니다.",
    "인프런은 IT·개발·직무 강의 중심으로 강의별 단품 결제 + 평생 시청. 클래스101 은 취미·자기계발·라이프스타일 강의 + 월 구독 무제한 수강.",
  ],
  a: {
    name: "인프런", blurb: "IT·개발·직무 강의 1순위. 강의당 결제 + 평생 시청.",
    iconUrl: fav("inflearn.com"), emoji: "🎓", pickRef: { category: "study", hub: "inflearn" },
    recommendedFor: ["IT·개발 학습", "직무 자격증·실무 강의", "한 번 사서 평생 보고 싶은 사람"],
    pros: ["IT 강의 가장 많음 + 깊이 있음", "평생 시청 모델 (한 번 결제)", "강사 평점·후기 풍부"],
    cons: ["취미·라이프스타일 강의 적음", "전체 강의 비용 누적 클 수 있음"],
  },
  b: {
    name: "클래스101", blurb: "취미·라이프스타일·자기계발. 월 구독 무제한.",
    iconUrl: fav("class101.net"), emoji: "🎨",
    recommendedFor: ["취미·자기계발 학습", "여러 분야 동시 학습", "월 구독으로 가성비"],
    pros: ["월 19,000원 무제한 수강 (연간 결제 시 15,000원대)", "취미·라이프스타일 강의 풍부", "강의 + 키트 결합 상품"],
    cons: ["IT·개발 강의 깊이 인프런 대비 약함", "구독 해지 시 학습 콘텐츠 접근 끊김"],
  },
  scores: [
    { label: "IT·개발 강의", aScore: 10, bScore: 5 },
    { label: "취미·라이프스타일", aScore: 5, bScore: 10 },
    { label: "평생 시청 vs 구독", aScore: 10, bScore: 5 },
    { label: "강의 다양성", aScore: 8, bScore: 9 },
    { label: "강사·후기 평점", aScore: 9, bScore: 8 },
  ],
  pricing: [
    { plan: "결제 방식", aPrice: "강의당 단품", bPrice: "월 구독" },
    { plan: "기본 가격", aPrice: "강의당 1~30만원", bPrice: "월 19,000원" },
    { plan: "할인", aPrice: "블프·연말 30~50%", bPrice: "연간 결제 시 월 15,000원대" },
  ],
  scenarios: [
    { scenario: "본인이 개발자·IT 직무 학습", winner: "a", reason: "인프런 IT 강의 깊이·다양성 압도" },
    { scenario: "본인이 취미·자기계발 여러 분야 동시 학습", winner: "b", reason: "클래스101 월 구독으로 무제한 수강" },
    { scenario: "본인이 한 강의를 평생 다시 보고 싶다", winner: "a", reason: "인프런 평생 시청 모델" },
    { scenario: "본인이 자격증·실무 강의 필요", winner: "a", reason: "인프런 직무 강의 풍부" },
    { scenario: "본인이 가성비 + 다양한 강의 체험", winner: "b", reason: "클래스101 구독 가성비" },
  ],
  detailTable: [
    { label: "주력 분야", aValue: "IT·개발·직무", bValue: "취미·라이프스타일·자기계발" },
    { label: "결제 모델", aValue: "강의당 단품", bValue: "월 구독" },
    { label: "강의 가격", aValue: "1~30만원/강의", bValue: "월 19,000원 무제한" },
    { label: "시청 기간", aValue: "평생", bValue: "구독 기간만" },
    { label: "강의 종류", aValue: "수천 개", bValue: "6,000+ 개" },
    { label: "할인 시즌", aValue: "블프·연말", bValue: "연간 결제 시" },
    { label: "키트·물품", aValue: "거의 없음", bValue: "강의 + 키트 결합", bigger: "b" },
    { label: "강사 평점·후기", aValue: "풍부", bValue: "양호" },
  ],
  faq: [
    { q: "인프런 강의는 정말 평생 볼 수 있나요?", a: "네. 한 번 결제한 강의는 본인 계정에서 무제한·평생 시청 가능. 강의 업데이트도 자동 반영." },
    { q: "클래스101 구독 해지하면 강의 접근 못 하나요?", a: "구독 해지 시 강의 접근 끊김. 다만 구독 중 다운로드한 일부 자료는 보관 가능." },
    { q: "인프런 강의는 언제 사는 게 가장 싸요?", a: "블랙프라이데이·연말연시·신학기 시즌 30~50% 할인. 관심 강의는 위시리스트에 담아두고 할인 알림 활용." },
    { q: "두 플랫폼 다 구독·결제할 가치가 있나요?", a: "본인 학습 분야가 IT + 취미 양쪽이면 가능. IT 만 이면 인프런 단독, 취미 만 이면 클래스101 단독이 효율적." },
    { q: "강사 수익 분배는 어떻게 되나요?", a: "인프런은 강의별 결제 기준 강사 70~80%. 클래스101 은 구독 시청 시간 기준 분배 (평균 50%). 강사 입장에서는 인프런이 단가 높음." },
  ],
  relatedPicks: [{ category: "study", hub: "inflearn", label: "인프런 자세히" }],
  relatedChecklists: [{ slug: "ai-side-income-start", label: "AI 도구로 첫 부수입 시작" }],
  relatedKeywords: ["인프런 클래스101", "온라인 강의", "IT 강의", "취미 강의", "구독 vs 단품"],
  publishedAt: TODAY, updatedAt: TODAY,
};

// ===========================================================================
// 스카이스캐너 vs 구글 플라이트
// ===========================================================================
const SKYSCANNER_VS_GOOGLE_FLIGHTS: Comparison = {
  slug: "skyscanner-vs-google-flights",
  title: "스카이스캐너 vs 구글 플라이트 비교 — 항공권 최저가 검색, 가격 알림·날짜 검색·수수료 차이",
  metaTitle: "스카이스캐너 vs 구글 플라이트 비교 (항공권 검색)",
  shortTitle: "스카이스캐너 vs 구글 플라이트",
  oneLiner:
    "둘 다 항공권을 직접 팔지 않는 무료 가격 비교(메타서치)라 결제·환불은 예약한 항공사·여행사가 맡습니다. 날짜를 못 정했을 때 가격 알림과 '지금 가격이 싼지' 판단은 구글 플라이트, 항공권·호텔·렌터카를 한 앱에서 같이 비교하려면 스카이스캐너가 편합니다.",
  headline: "같은 노선을 두 곳에서 모두 검색하고, 마지막에는 연결된 예약처 결제 화면의 총액(수하물·카드 수수료 포함)으로 비교하세요.",
  description:
    "스카이스캐너와 구글 플라이트를 공식 도움말 기준으로 비교했습니다. 둘 다 항공권을 직접 팔지 않는 메타서치이며 결제·변경·환불은 예약처 책임입니다. 표시 가격의 세금 포함 여부, 가격 알림 조건, 날짜 유연 검색, 호텔·렌터카 지원, 해외 결제 통화 주의점까지 정리했습니다. (2026년 12월 확인 기준)",
  longIntro: [
    "스카이스캐너와 구글 플라이트는 모두 여러 항공사·온라인 여행사의 운임을 모아 보여 주는 메타서치(가격 비교) 서비스입니다. 두 곳 모두 항공권을 직접 팔지 않습니다. 결과에서 항공편을 고르면 항공사나 여행사 사이트로 이동해 그곳에서 결제하고, 예약 확인·변경·취소·환불도 그 예약처에 요청해야 합니다.",
    "실제 차이는 '검색을 돕는 도구'에서 납니다. 구글 플라이트는 날짜별 요금 표('날짜')와 '가격 그래프', 현재 요금이 과거 평균보다 낮은지·보통인지·높은지 알려 주는 가격 정보, 날짜를 정하지 않아도 되는 '모든 날짜' 가격 추적을 제공합니다. 스카이스캐너는 '한 달 전체'·'가장 저렴한 달' 날짜 검색, 목적지를 비워 두는 '어디든지' 검색, 그리고 같은 앱 안에서 호텔·렌터카 비교를 제공합니다. 스카이스캐너 가격 알림은 로그인해야 쓸 수 있고 도움말 기준으로 특정 노선·날짜 단위로 걸립니다.",
    "어느 쪽이 더 싸다고 정해진 것은 없습니다. 두 서비스가 연결하는 예약처 목록과 가격 갱신 시점이 달라 같은 항공편도 다르게 보일 수 있으므로, 같은 노선을 양쪽에서 검색한 뒤 예약처 결제 화면의 최종 금액으로 고르는 것이 안전합니다. 해외 여행사로 연결되면 외화로 청구돼 카드사 해외 이용 수수료나 환율 차이가 붙을 수 있다는 점도 결제 전에 확인해야 합니다.",
  ],
  a: {
    name: "스카이스캐너",
    blurb: "항공권·호텔·렌터카 가격 비교 앱. 2016년 트립닷컴 그룹(당시 Ctrip)이 인수. 한국어 사이트 skyscanner.co.kr 운영.",
    iconUrl: fav("skyscanner.co.kr"),
    emoji: "🔎",
    pickRef: { category: "travel", hub: "skyscanner" },
    recommendedFor: [
      "출발일을 '한 달 전체'로 놓고 가장 싼 날을 찾고 싶은 사람",
      "목적지를 정하지 않고 '어디든지'로 나라·도시별 최저가부터 보고 싶은 사람",
      "항공권·호텔·렌터카를 한 앱에서 같이 비교하려는 사람",
    ],
    pros: [
      "'한 달 전체'·'가장 저렴한 달' 날짜 검색으로 출발일 후보를 빠르게 좁힐 수 있음",
      "'어디든지' 검색으로 목적지 없이 출발지 기준 최저가를 볼 수 있음",
      "같은 앱에서 호텔·렌터카 가격도 비교",
      "표시 가격에 세금과 여행사 수수료 추정치를 포함하고, 무료 결제 수단 기준으로 보여 준다고 안내",
    ],
    cons: [
      "가격 알림은 로그인이 필요하고, 도움말 기준 특정 노선·날짜 단위로만 설정",
      "월별 최저가 화면의 가격은 최근 검색 기반 추정치라 클릭 후 실제 가격이 달라질 수 있음",
      "결제·환불은 연결된 항공사·여행사가 처리하므로 스카이스캐너가 예약을 대신 바꿔 주지 않음",
    ],
  },
  b: {
    name: "구글 플라이트",
    blurb: "구글의 항공권 검색 서비스. 300곳이 넘는 항공사·온라인 여행사 파트너의 운임을 보여 줌. 한국어 지원.",
    iconUrl: fav("google.com"),
    emoji: "✈️",
    pickRef: { category: "travel", hub: "google-flights" },
    recommendedFor: [
      "여행 날짜가 정해지지 않아 '모든 날짜'로 가격 추적을 걸어 두고 싶은 사람",
      "지금 요금이 과거 평균보다 싼지 비싼지 보고 결정하고 싶은 사람",
      "날짜별 요금 표·가격 그래프로 출발·귀국일을 바꿔 가며 비교하려는 사람",
    ],
    pros: [
      "'날짜' 요금 표와 '가격 그래프'로 요일·주별 요금 차이를 바로 비교",
      "현재 요금이 같은 노선 과거 평균 대비 낮음·보통·높음인지 표시",
      "'모든 날짜' 가격 추적 — 날짜를 정하지 않아도 노선 최저가가 크게 내리면 이메일 알림",
      "가격이 오를 것으로 예상되거나 현재 요금이 곧 끝날 때도 알림",
    ],
    cons: [
      "항공편 화면은 항공 전용 — 호텔은 별도 '구글 호텔'에서 따로 검색",
      "표시 가격은 VAT·공항세를 포함하지만 수하물·신용카드 수수료 등은 예약처에서 추가될 수 있음",
      "결과의 '가격 보장' 배지는 미국 출발 일부 'Book on Google' 일정 대상이라 한국 출발편과는 무관",
    ],
  },
  scores: [
    { label: "날짜 유연 검색", aScore: 9, bScore: 9, note: "스카이스캐너는 '한 달 전체'·'가장 저렴한 달', 구글 플라이트는 '날짜' 요금 표·'가격 그래프'를 공식 도움말에서 안내합니다. 방식만 다르고 둘 다 제공합니다." },
    { label: "가격 알림 조건", aScore: 7, bScore: 9, note: "스카이스캐너는 로그인 후 특정 노선·날짜 단위 알림, 구글 플라이트는 '모든 날짜' 추적과 가격 인상 예상 알림까지 지원합니다." },
    { label: "지금 사도 되는지 판단 정보", aScore: 7, bScore: 9, note: "구글 플라이트는 과거 평균 대비 낮음·보통·높음 표시와 보통 언제 가장 쌌는지를 안내합니다. 스카이스캐너는 월별 최저가 달력이 중심입니다(공식 안내로 확인된 기능 기준)." },
    { label: "목적지 미정 탐색", aScore: 9, bScore: 8, note: "스카이스캐너 '어디든지'는 출발지만 넣으면 나라·도시별 최저가 목록을, 구글 플라이트 '탐색'은 지도 위에 목적지별 가격을 보여 줍니다." },
    { label: "호텔·렌터카까지 한 곳에서", aScore: 9, bScore: 6, note: "스카이스캐너는 같은 앱에서 호텔·렌터카를 비교합니다. 구글은 항공편과 호텔(구글 호텔)이 별도 화면입니다." },
  ],
  pricing: [
    { plan: "검색·가격 알림 이용료", aPrice: "무료", bPrice: "무료" },
    { plan: "서비스 자체 예약 수수료", aPrice: "없음 (스카이스캐너 안내)", bPrice: "없음 (결제는 예약처에서)", note: "두 곳 모두 결제를 받지 않고 항공사·여행사 사이트로 연결합니다." },
    { plan: "추가될 수 있는 비용", aPrice: "여행사 자체 수수료·수하물·좌석·보험 등", bPrice: "수하물·신용카드 수수료 등", note: "최종 금액은 예약처 결제 화면에서 확인해야 합니다. (2026년 12월 확인 기준)" },
  ],
  scenarios: [
    { scenario: "휴가 날짜를 아직 못 정했는데 노선 가격이 내려가면 알림을 받고 싶다", winner: "b", reason: "구글 플라이트는 '모든 날짜'로 노선 가격을 추적해 최저가가 크게 내리면 이메일을 보냅니다. 스카이스캐너 알림은 도움말 기준 특정 날짜 단위입니다." },
    { scenario: "지금 보이는 요금이 싼 편인지 판단하고 결제하고 싶다", winner: "b", reason: "구글 플라이트는 같은 노선 과거 평균과 비교해 낮음·보통·높음을 표시합니다." },
    { scenario: "항공권을 고른 뒤 같은 앱에서 호텔·렌터카까지 비교하고 싶다", winner: "a", reason: "스카이스캐너는 항공권·호텔·렌터카 검색을 한 앱에서 제공합니다." },
    { scenario: "목적지 없이 '이번 달 제일 싸게 갈 수 있는 곳'부터 보고 싶다", winner: "both", reason: "스카이스캐너 '어디든지'는 나라·도시 목록, 구글 플라이트 '탐색'은 지도 형태입니다. 보기 편한 쪽을 쓰고 마음에 드는 노선은 다른 쪽에서도 검색해 보세요." },
    { scenario: "여행사 가격이 항공사 공식 사이트보다 싸게 나왔다", winner: "both", reason: "두 곳 모두 결제·변경·환불을 예약처가 맡습니다. 여행사로 사면 여행사 자체 수수료·변경 규정이 따로 붙을 수 있으니 결제 전에 규정과 총액을 확인하세요." },
    { scenario: "최종 결제 직전, 정말 최저가인지 확인하고 싶다", winner: "both", reason: "두 서비스가 연결하는 예약처와 가격 갱신 시점이 달라 결과가 다를 수 있습니다. 같은 항공편을 양쪽에서 검색해 예약처 결제 화면 총액으로 비교하세요." },
  ],
  detailTable: [
    { label: "서비스 성격", aValue: "메타서치 — 항공권 직접 판매 안 함", bValue: "메타서치 — 항공권 직접 판매 안 함" },
    { label: "결제하는 곳", aValue: "연결된 항공사·여행사 사이트", bValue: "연결된 항공사·여행사 사이트" },
    { label: "변경·취소·환불 문의", aValue: "예약한 항공사·여행사", bValue: "예약한 항공사·여행사" },
    { label: "표시 가격에 포함", aValue: "세금·여행사 수수료 추정치 포함, 무료 결제 수단 기준. 수하물·좌석·보험 등은 별도", bValue: "VAT·GST·공항세 포함. 수하물·신용카드 수수료 등은 별도 가능" },
    { label: "날짜 유연 검색", aValue: "'한 달 전체'·'가장 저렴한 달'", bValue: "'날짜' 요금 표·'가격 그래프'" },
    { label: "목적지 미정 검색", aValue: "'어디든지' (나라·도시 목록)", bValue: "'탐색' (지도)" },
    { label: "가격 알림", aValue: "로그인 필요, 특정 노선·날짜 단위, 이메일", bValue: "특정 날짜 또는 '모든 날짜' 추적, 이메일, 인상 예상 알림" },
    { label: "호텔·렌터카", aValue: "같은 앱에서 비교", bValue: "항공 전용 (호텔은 구글 호텔 별도)" },
    { label: "공식 발표 파트너 수", aValue: "1,200곳 이상 (항공·숙박·렌터카 등 포함)", bValue: "300곳 이상 (항공사·온라인 여행사)" },
  ],
  faq: [
    {
      q: "스카이스캐너랑 구글 플라이트 가격 차이 있나요?",
      a: "같은 항공편이라도 다르게 보일 수 있습니다. 두 곳 모두 예약처 가격을 모아 보여 주지만 연결된 예약처 목록과 가격 갱신 시점이 다르고, 스카이스캐너는 검색 화면 가격을 추정치라고 안내합니다. 양쪽에서 검색한 뒤 예약처 결제 화면의 최종 금액으로 비교하세요.",
    },
    {
      q: "스카이스캐너나 구글 플라이트에서 산 항공권 환불은 어디에 하나요?",
      a: "항공권을 실제로 결제한 항공사나 여행사에 해야 합니다. 두 서비스 모두 항공권을 판매하지 않아 예약에 접근할 수 없다고 안내합니다. 예약 확인 메일에 적힌 예약처 연락처를 확인하세요.",
    },
    {
      q: "스카이스캐너·구글 플라이트 수수료 있나요?",
      a: "검색과 가격 알림은 무료이고 두 서비스가 따로 받는 예약 수수료는 없습니다. 다만 여행사를 통해 사면 여행사 자체 수수료가 붙을 수 있고, 수하물·좌석 지정·신용카드 수수료도 예약처에 따라 추가될 수 있습니다.",
    },
    {
      q: "표시된 항공권 가격에 세금이 포함돼 있나요?",
      a: "네, 두 곳 모두 세금을 포함해 표시합니다. 구글 플라이트는 VAT·GST·공항세 포함, 스카이스캐너는 세금과 여행사 수수료 추정치 포함이라고 안내합니다. 수하물·좌석 같은 선택 사항과 일부 결제 수단 수수료는 빠져 있을 수 있습니다.",
    },
    {
      q: "가격 알림은 어느 쪽이 더 편한가요?",
      a: "날짜가 정해지지 않았다면 구글 플라이트가 편합니다. '모든 날짜'로 노선을 추적하면 최저가가 크게 내릴 때 이메일이 옵니다. 스카이스캐너 알림은 로그인 후 특정 노선·날짜 단위로 걸고 이메일로 받습니다.",
    },
    {
      q: "구글 플라이트 '가격 보장'은 한국에서도 되나요?",
      a: "한국 출발편에는 해당하지 않습니다. 구글이 밝힌 가격 보장은 미국 출발 일부 'Book on Google' 일정을 대상으로 한 시범 기능입니다.",
    },
    {
      q: "해외 여행사로 연결되면 해외 결제 수수료가 붙나요?",
      a: "붙을 수 있습니다. 예약처가 외화로 청구하면 카드사가 환율을 적용하고 해외 이용 수수료를 받을 수 있다고 스카이스캐너도 안내합니다. 결제 화면에서 청구 통화가 원화인지 외화인지 먼저 확인하세요.",
    },
    {
      q: "날짜를 아직 못 정했을 때는 어디서 검색하나요?",
      a: "둘 다 가능합니다. 스카이스캐너는 출발일을 '한 달 전체'나 '가장 저렴한 달'로, 구글 플라이트는 '날짜' 요금 표나 '가격 그래프'로 비교합니다. 마음에 드는 날짜를 찾았다면 다른 쪽에서도 같은 날짜로 다시 검색해 보세요.",
    },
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
  title: "호텔스컴바인 vs 트리바고 비교 — 호텔 최저가 비교 사이트, 회원가·최저가 보장·취소 문의처 차이",
  metaTitle: "호텔스컴바인 vs 트리바고 비교 (호텔 가격비교)",
  shortTitle: "호텔스컴바인 vs 트리바고",
  oneLiner:
    "둘 다 호텔을 직접 팔지 않는 무료 가격 비교(메타서치)라 결제·취소·환불은 실제로 예약한 사이트가 맡습니다. 비교 범위가 넓고 항공·렌터카까지 같이 보려면 호텔스컴바인, 숙소만 빠르게 보고 회원가를 확인하려면 트리바고 — 같은 숙소는 두 곳 모두 검색하는 것이 정답에 가깝습니다.",
  headline: "두 사이트 모두 로그인해 회원 전용 가격을 켠 뒤 '가격순'으로 정렬하고, 연결된 예약 사이트 결제 화면의 세금 포함 총액으로 비교하세요.",
  description:
    "호텔스컴바인과 트리바고를 공식 안내 기준으로 비교했습니다. 둘 다 예약·결제를 하지 않는 호텔 메타서치이며 취소·환불은 예약 사이트 책임입니다. 비교 사이트 수, 항공·렌터카 지원, 로그인 회원가, 가격 알림, 호텔스컴바인 최저가 보장 조건, 추천 순위에 광고 수익이 반영되는 방식까지 정리했습니다. (2026년 12월 확인 기준)",
  longIntro: [
    "호텔스컴바인과 트리바고는 부킹닷컴·아고다·익스피디아 같은 예약 사이트의 숙소 요금을 모아 보여 주는 메타서치(가격 비교) 서비스입니다. 두 곳 모두 숙소를 직접 팔거나 결제를 받지 않습니다. 원하는 요금을 누르면 예약 사이트(또는 호텔 공식 사이트)로 이동해 그곳에서 예약·결제하고, 변경·취소·환불도 그 사이트의 규정에 따라 그 사이트에 요청해야 합니다.",
    "차이는 범위와 부가 기능입니다. 호텔스컴바인은 부킹홀딩스(Booking Holdings)의 독립 자회사(카약 계열)로, 공식 소개 기준 700개 이상 예약 사이트와 제휴하고 호텔뿐 아니라 항공권·렌터카·에어텔도 검색합니다. 로그인하면 '시크릿 특가'가 우선 표시되고, 예약 후 24시간 안에 신고하면 차액을 돌려주는 최저가 보장 제도를 한국 사이트에 안내합니다. 트리바고는 익스피디아 그룹이 최대주주인 숙소 전용 메타서치로, 한국 사이트 첫 화면에서 100개 이상 사이트 요금을 비교한다고 안내하며 로그인 회원에게만 보이는 '회원가'와 앱의 가격 하락 알림을 제공합니다.",
    "두 서비스 모두 기본 '추천' 정렬에 자사 수익이 영향을 준다고 스스로 밝히고 있습니다. 호텔스컴바인은 추천 순위에 예상 수익을 반영한다고 공개하고, 트리바고는 연차보고서에서 광고주의 클릭당 입찰가가 노출에 영향을 준다고 설명합니다. 그래서 맨 위 가격이 곧 최저가라고 단정하지 말고, 가격순으로 정렬한 뒤 같은 숙소를 두 사이트에서 모두 확인하는 것이 실제로 돈을 아끼는 방법입니다.",
  ],
  a: {
    name: "호텔스컴바인",
    blurb: "부킹홀딩스 산하 카약 계열 메타서치. 호텔·항공권·렌터카 비교, 700개 이상 예약 사이트와 제휴(공식 소개).",
    iconUrl: fav("hotelscombined.co.kr"),
    emoji: "🏨",
    pickRef: { category: "travel", hub: "hotelscombined" },
    recommendedFor: [
      "숙소를 최대한 많은 예약 사이트와 비교하고 싶은 사람",
      "호텔과 함께 항공권·렌터카도 한 사이트에서 비교하려는 사람",
      "예약 후 더 싼 가격이 보일 때를 대비해 최저가 보장 조건을 챙기려는 사람",
    ],
    pros: [
      "공식 소개 기준 700개 이상 예약 사이트 대부분과 제휴",
      "호텔·항공권·렌터카·에어텔을 한 사이트에서 검색",
      "로그인하면 '시크릿 특가'가 우선 표시",
      "한국 사이트에 최저가 보장 안내 — 예약 후 24시간 안에 신고, 승인 시 체크아웃 후 30일 안에 차액 지급",
      "초록색으로 강조한 가격으로 그 숙소의 최저가를 바로 찾을 수 있다고 안내",
    ],
    cons: [
      "기본 '추천' 정렬과 대표 예약 사이트 선택에 자사 예상 수익이 반영된다고 공개",
      "최저가 보장은 조건이 까다로움 — 당일 예약 제외, 회원 특가·포인트 할인 요금 제외, 차액은 PayPal 계정으로 지급",
      "결제·취소·환불은 연결된 예약 사이트 책임이라 호텔스컴바인이 대신 처리하지 않음",
    ],
  },
  b: {
    name: "트리바고",
    blurb: "익스피디아 그룹이 최대주주인 숙소 전용 메타서치. 한국 사이트 trivago.co.kr, 로그인 회원가 제공.",
    iconUrl: fav("trivago.co.kr"),
    emoji: "🛏️",
    pickRef: { category: "travel", hub: "trivago" },
    recommendedFor: [
      "숙소만 빠르게 비교하고 싶은 사람",
      "로그인 회원에게만 보이는 회원가를 확인하려는 사람",
      "앱에서 찜한 숙소 가격이 내리면 알림을 받고 싶은 사람",
    ],
    pros: [
      "숙소 검색에 집중한 단순한 화면",
      "로그인 회원에게만 보이는 '회원가' 제공 (가입 무료)",
      "앱에서 찜한 숙소 가격 하락 알림 (회원 기능)",
      "인기 도시별 평균 요금과 예약하기 좋은 시기 안내",
    ],
    cons: [
      "숙소 전용 — 항공권·렌터카는 검색하지 않음",
      "한국 사이트 첫 화면 기준 비교 사이트 수는 '100개 이상' (호텔스컴바인의 700개는 항공·렌터카 사이트도 포함한 수치라 단순 비교는 어려움)",
      "광고주 클릭당 입찰가가 노출에 영향 — 2022년 호주 연방법원이 상단 노출 가격을 최저가처럼 보이게 한 행위로 4,470만 호주달러 벌금 부과",
      "표시 가격의 세금 포함 여부가 국가 사이트마다 달라 최종 금액은 예약 사이트에서 확인해야 함",
    ],
  },
  scores: [
    { label: "비교 범위", aScore: 9, bScore: 7, note: "공식 소개 기준 호텔스컴바인은 700개 이상 예약 사이트와 제휴(항공·렌터카 포함), 트리바고 한국 사이트는 100개 이상 사이트 비교를 안내합니다." },
    { label: "검색 대상", aScore: 9, bScore: 6, note: "호텔스컴바인은 호텔·항공권·렌터카·에어텔, 트리바고는 숙소만 검색합니다." },
    { label: "로그인 회원 가격", aScore: 8, bScore: 8, note: "호텔스컴바인은 로그인 시 '시크릿 특가' 우선 표시, 트리바고는 로그인 회원 전용 '회원가'를 제공합니다. 둘 다 가입 무료입니다." },
    { label: "가격 알림", aScore: 8, bScore: 7, note: "호텔스컴바인은 로그인 후 검색 결과에서 가격 알림 설정, 트리바고는 앱에서 찜한 숙소 가격 하락 알림(회원)을 안내합니다." },
    { label: "한국어·원화 표시", aScore: 9, bScore: 9, note: "두 곳 모두 한국 사이트(hotelscombined.co.kr, trivago.co.kr)에서 한국어 화면과 원화(₩) 표시를 제공합니다." },
  ],
  pricing: [
    { plan: "검색·회원 가입", aPrice: "무료", bPrice: "무료" },
    { plan: "서비스 자체 수수료", aPrice: "없음 (따로 부과하지 않는다고 안내)", bPrice: "없음 (숙박 대금을 받지 않는다고 안내)", note: "두 곳 모두 예약 사이트로 연결될 때 그 사이트에서 광고비·수수료를 받는 구조입니다." },
    { plan: "실제 결제처", aPrice: "예약 사이트 또는 호텔", bPrice: "예약 사이트", note: "결제 통화·카드 해외 수수료·세금은 결제한 사이트 기준입니다. (2026년 12월 확인 기준)" },
  ],
  scenarios: [
    { scenario: "호텔을 고르면서 항공권·렌터카 가격도 같이 보고 싶다", winner: "a", reason: "호텔스컴바인은 한 사이트에서 호텔·항공권·렌터카·에어텔을 검색합니다. 트리바고는 숙소만 다룹니다." },
    { scenario: "예약한 뒤 다른 곳에서 더 싸게 보일까 걱정된다", winner: "a", reason: "호텔스컴바인 한국 사이트는 예약 후 24시간 안에 신고하면 차액을 지급하는 최저가 보장을 안내합니다. 당일 예약·회원 특가 등은 제외되니 조건을 먼저 읽으세요." },
    { scenario: "회원 전용 가격까지 놓치지 않고 싶다", winner: "both", reason: "호텔스컴바인 '시크릿 특가'와 트리바고 '회원가' 모두 로그인해야 보입니다. 두 곳 모두 무료로 가입해 로그인한 상태로 비교하세요." },
    { scenario: "찜해 둔 숙소 가격이 내리면 알림을 받고 싶다", winner: "both", reason: "호텔스컴바인은 로그인 후 가격 알림, 트리바고는 앱에서 찜한 숙소 가격 하락 알림을 제공합니다." },
    { scenario: "맨 위에 크게 뜬 가격이 정말 최저가인지 확인하고 싶다", winner: "both", reason: "두 곳 모두 기본 정렬에 수익 요소가 반영됩니다. '가격순'으로 정렬하고, 호텔스컴바인은 초록색 강조 가격을 확인하세요." },
    { scenario: "예약을 취소하거나 날짜를 바꿔야 한다", winner: "both", reason: "두 서비스 모두 예약을 관리하지 않습니다. 예약 확인 메일에 적힌 예약 사이트(또는 호텔)에 그 사이트의 취소 규정대로 요청해야 합니다." },
  ],
  detailTable: [
    { label: "서비스 성격", aValue: "메타서치 — 예약·결제 안 함", bValue: "메타서치 — 예약·결제 안 함" },
    { label: "결제·취소·환불", aValue: "예약 사이트 또는 호텔 규정·책임", bValue: "예약 사이트 규정·책임" },
    { label: "비교 범위 (공식 소개)", aValue: "700개 이상 예약 사이트와 제휴 (항공·렌터카 포함)", bValue: "100개 이상 사이트 (숙소 기준)" },
    { label: "검색 대상", aValue: "호텔·항공권·렌터카·에어텔", bValue: "숙소" },
    { label: "로그인 혜택", aValue: "'시크릿 특가' 우선 표시", bValue: "회원 전용 '회원가'" },
    { label: "가격 알림", aValue: "로그인 후 검색 결과에서 설정", bValue: "앱에서 찜한 숙소 가격 하락 알림 (회원)" },
    { label: "기본 정렬에 반영되는 것", aValue: "평점·인기도·가격 + 예상 수익 (공식 공개)", bValue: "요금·클릭 가능성 + 광고주 클릭당 입찰가 (연차보고서)" },
    { label: "운영 그룹", aValue: "부킹홀딩스 독립 자회사 (카약 계열)", bValue: "익스피디아 그룹 최대주주 (2026년 3월 말 지분 59.1%)" },
  ],
  faq: [
    {
      q: "호텔스컴바인이랑 트리바고 가격 차이 있나요?",
      a: "같은 숙소라도 다르게 나올 수 있습니다. 두 곳 모두 예약 사이트 요금을 가져오지만 제휴한 예약 사이트 목록과 갱신 시점이 다르기 때문입니다. 두 곳에서 같은 날짜로 검색해 가격순으로 정렬한 뒤, 예약 사이트 결제 화면의 세금 포함 총액으로 비교하세요.",
    },
    {
      q: "트리바고나 호텔스컴바인에서 예약한 호텔 취소는 어디에 하나요?",
      a: "실제로 예약한 사이트(또는 호텔)에 해야 합니다. 두 서비스 모두 예약을 관리하거나 취소할 수 없다고 안내합니다. 예약한 곳이 기억나지 않으면 확인 메일이나 카드 명세서의 결제처 이름을 확인하세요.",
    },
    {
      q: "호텔스컴바인·트리바고 수수료 있나요?",
      a: "없습니다. 두 곳 모두 검색은 무료이고 숙박 대금을 직접 받지 않습니다. 대신 예약 사이트로 연결될 때 그 사이트에서 광고비·수수료를 받습니다. 결제 시 붙는 세금·카드 수수료는 예약 사이트 기준입니다.",
    },
    {
      q: "맨 위에 나온 가격이 최저가인가요?",
      a: "아닐 수 있습니다. 호텔스컴바인은 추천 순위와 대표 예약 사이트 선택에 예상 수익을 반영한다고 밝히고, 트리바고는 광고주의 클릭당 입찰가가 노출에 영향을 준다고 설명합니다. 트리바고는 2022년 호주에서 상단 노출 가격을 최저가처럼 보이게 했다는 이유로 벌금을 받았습니다. '가격순' 정렬로 다시 확인하세요.",
    },
    {
      q: "호텔스컴바인 최저가 보장은 어떻게 받나요?",
      a: "호텔스컴바인을 통해 예약한 뒤 24시간 안에 고객 지원에 이름·예약번호·확정 메일과 더 싼 사이트 정보를 보내야 합니다. 당일 예약, 회원 특가·포인트 할인 요금, 취소한 예약은 제외되며 승인되면 체크아웃 후 30일 안에 PayPal 계정으로 차액이 들어옵니다.",
    },
    {
      q: "트리바고 회원가는 어떻게 보나요?",
      a: "트리바고에 무료로 가입해 로그인하면 회원에게만 보이는 회원가가 표시됩니다. 호텔스컴바인도 로그인하면 시크릿 특가가 우선 표시되므로 두 곳 모두 로그인한 상태에서 비교하는 것이 좋습니다.",
    },
    {
      q: "표시된 호텔 가격에 세금이 포함돼 있나요?",
      a: "사이트·숙소마다 다르므로 예약 사이트 결제 화면에서 확인해야 합니다. 트리바고는 가격을 객실 1개·1박 기준으로 보여 주며 세금 포함 여부가 국가 사이트마다 다르다고 안내합니다. 최종 결제 화면의 총액으로 비교하세요.",
    },
    {
      q: "호텔스컴바인과 트리바고는 어느 회사 계열인가요?",
      a: "호텔스컴바인은 부킹닷컴·아고다를 거느린 부킹홀딩스의 독립 자회사(카약 계열)입니다. 트리바고는 익스피디아 그룹이 최대주주입니다. 두 그룹의 예약 사이트를 모두 비교하려면 두 곳을 함께 쓰는 것이 좋습니다.",
    },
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
  title: "부킹닷컴 vs 아고다 비교 — 숙소 예약 어디가 나을까, 결제 방식·원화 결제 수수료·Genius·VIP 차이",
  metaTitle: "부킹닷컴 vs 아고다 비교 (숙소 예약)",
  shortTitle: "부킹닷컴 vs 아고다",
  oneLiner:
    "둘 다 같은 부킹홀딩스 계열의 실제 숙소 예약 사이트(OTA)이고, 어느 쪽이 항상 싸다는 근거는 없습니다. 가입 즉시 받는 Genius 할인(참여 숙소 10%)과 '세금 포함 여부'를 요금 설명에 붙여 주는 점은 부킹닷컴, 항공 마일리지 적립(포인트맥스)과 VIP 특가는 아고다가 강점이며, 아고다는 결제 통화를 표시 통화와 다르게 고르면 최대 5%가 더 붙을 수 있어 결제 화면 확인이 필수입니다.",
  headline: "같은 숙소·같은 날짜를 두 곳에서 로그인한 채 검색하고, 세금 포함 총액을 같은 통화로 맞춰 비교한 뒤 결제하세요.",
  description:
    "부킹닷컴과 아고다를 공식 약관·안내 기준으로 비교했습니다. 결제 방식(현장 결제·나중에 결제), 표시 가격의 세금 포함 여부, 원화로 결제할 때 붙는 추가 금액, 취소·환불 책임, Genius와 아고다 VIP 회원 할인, 최저가 보장, 2026년 아고다 과징금까지 정리했습니다. (2026년 12월 확인 기준)",
  longIntro: [
    "부킹닷컴과 아고다는 가격만 비교해 주는 메타서치가 아니라 실제로 예약을 받는 온라인 여행사(OTA)입니다. 두 회사 모두 부킹홀딩스(Booking Holdings) 소속이지만 사이트·회원 제도·결제 방식은 따로 운영합니다. 숙소 계약은 이용자와 숙소 사이에 맺어지고, 취소·노쇼 위약금과 환불은 각 숙소가 정한 정책을 따른다는 점은 두 곳이 같습니다.",
    "실제로 갈리는 곳은 결제와 가격 표시입니다. 부킹닷컴은 숙소에서 결제, 숙소의 사전 청구, 부킹닷컴의 사전 결제 처리 세 가지 방식이 있고 요금 설명에 세금·기타 비용 포함 여부를 표시합니다. 아고다는 '지금 결제하기', '지금 예약 & 나중에 결제하기', '숙소에서 결제하기'를 제공하며, 검색 화면 가격은 일반적으로 세금·봉사료를 뺀 금액이라 '요금 보기 설정'에서 포함 가격으로 바꿔 보는 것이 좋습니다. 아고다 약관은 청구 통화를 표시 통화와 다르게 고르면 요금의 최대 5% 추가 금액이 붙을 수 있다고 정하고 있고, 2026년 7월 방송미디어통신위원회는 이 추가 금액 등을 명확히 알리지 않았다며 아고다에 과징금 24억 2,400만 원을 부과했습니다.",
    "회원 할인도 방식이 다릅니다. 부킹닷컴 Genius는 가입만 하면 레벨 1(참여 숙소 10% 할인)이 되고 2년 안에 5회·15회 예약하면 레벨 2·3으로 오르며 한번 오른 레벨은 유지됩니다. 아고다 VIP는 완료 예약 수·지출액 등 아고다가 정한 기준으로 골드·플래티넘·다이아몬드 등급이 정해집니다. 같은 숙소도 날짜·회원 등급·결제 통화에 따라 값이 달라지므로 한쪽만 보지 말고 두 곳의 최종 결제 금액을 같은 통화로 맞춰 비교하세요.",
  ],
  a: {
    name: "부킹닷컴",
    blurb: "1996년 네덜란드 암스테르담에서 설립된 숙소 예약 사이트. 부킹홀딩스 그룹사, 43개 언어·24시간 고객 지원.",
    iconUrl: fav("booking.com"),
    emoji: "🏨",
    pickRef: { category: "travel", hub: "booking" },
    recommendedFor: [
      "가입하자마자 참여 숙소 할인(Genius 레벨 1, 10%)을 받고 싶은 사람",
      "체크인할 때 숙소에서 직접 결제하는 요금을 찾는 사람",
      "아파트·홈 같은 숙소까지 넓게 보고 싶은 사람",
    ],
    pros: [
      "Genius 레벨 1은 가입만 하면 적용, 레벨 기준(2년 내 5회·15회 예약)이 공개돼 있고 한번 오른 레벨은 유지",
      "요금 설명에 세금·기타 비용 포함 여부를 표시",
      "결제 방식 세 가지 — 숙소에서 결제, 숙소 사전 청구, 부킹닷컴 사전 결제 처리",
      "예약 후 다른 사이트에서 같은 조건 더 싼 요금을 찾으면 차액 보상(최저가 맞춤)",
      "공식 소개 기준 2,800만 개 이상 숙박 옵션, 40개 이상 언어 24시간 고객 지원",
    ],
    cons: [
      "Genius 할인은 프로그램에 참여한 숙소에만 적용되고 세금·기타 비용을 뺀 금액에 적용",
      "'고객이 사용하는 통화로 결제'를 고르면 환전 수수료가 환율에 포함되거나 따로 표시됨",
      "숙소가 직접 결제를 받는 예약은 환불도 숙소가 처리",
      "기본 정렬에 Genius·추천 숙소 프로그램 참여 여부가 영향 (높은 수수료를 내는 숙소 노출 증가)",
    ],
  },
  b: {
    name: "아고다",
    blurb: "싱가포르에 본사를 둔 부킹홀딩스 계열 숙소·항공 예약 사이트. 600만여 개 호텔·휴가용 숙소, 39개 언어·24시간 고객센터.",
    iconUrl: fav("agoda.com"),
    emoji: "🌏",
    pickRef: { category: "travel", hub: "agoda" },
    recommendedFor: [
      "숙소 예약으로 항공사 마일리지를 같이 쌓고 싶은 사람 (포인트맥스)",
      "숙소 예약이 잦아 VIP 등급 특가를 노리는 사람",
      "결제를 체크인 전 정해진 날짜로 미루고 싶은 사람 ('지금 예약 & 나중에 결제하기')",
    ],
    pros: [
      "'지금 결제하기'·'지금 예약 & 나중에 결제하기'·'숙소에서 결제하기' 중 선택 (숙소별 제공 여부 다름)",
      "포인트맥스로 제휴 항공사 마일리지 등 적립 — 적립을 위해 예약 금액을 더 받지 않는다고 약관에 명시",
      "VIP 등급(골드·플래티넘·다이아몬드) 특가 — 다이아몬드는 전용 특가 최대 25% 할인 (2025년 10월 신설)",
      "'요금 보기 설정'에서 세금 포함 1박 요금·총 숙박 요금으로 표시 변경 가능",
      "아고다 보장제 — 예약 후 같은 조건 더 싼 가격을 찾으면 차액 맞춤",
    ],
    cons: [
      "검색 화면 가격은 일반적으로 세금·봉사료 제외 금액",
      "청구 통화를 표시 통화와 다르게 고르면 요금의 최대 5% 추가 금액 ('숙소에서 결제하기'는 제외)",
      "'세금 및 제반요금'에 아고다 예약 수수료(편의 수수료)가 들어갈 수 있고 이 수수료는 환불되지 않음",
      "2026년 7월 방송미디어통신위원회 과징금 24억 2,400만 원 — 숙소 추가 금액·항공권 환불 조건 고지 미흡",
      "VIP 등급 기준(예약 수·지출액 등)은 아고다가 정하고 수시로 바뀔 수 있음",
    ],
  },
  scores: [
    { label: "회원 할인 받기 쉬움", aScore: 9, bScore: 7, note: "부킹닷컴 Genius는 가입 즉시 레벨 1(참여 숙소 10%), 레벨 기준이 공개돼 있습니다. 아고다 VIP는 아고다가 정한 기준으로 등급이 정해지며 기준이 바뀔 수 있습니다." },
    { label: "결제 방식 선택지", aScore: 8, bScore: 8, note: "부킹닷컴은 숙소에서 결제·숙소 사전 청구·부킹닷컴 사전 결제, 아고다는 지금 결제·나중에 결제·숙소에서 결제를 제공합니다(숙소별로 제공 여부 다름)." },
    { label: "표시 가격 이해하기 쉬움", aScore: 8, bScore: 6, note: "부킹닷컴은 요금 설명에 세금 포함·제외를 표시합니다. 아고다는 검색 가격이 일반적으로 세금 제외이고 설정을 바꿔야 포함 가격이 보이며, 2026년 추가 금액 고지 미흡으로 과징금을 받았습니다." },
    { label: "최저가 보장", aScore: 8, bScore: 8, note: "부킹닷컴은 '최저가 맞춤', 아고다는 '아고다 보장제'로 예약 후 같은 조건의 더 싼 요금을 찾으면 차액을 보상합니다. 두 곳 모두 동일 조건·온라인 공개 요금 등 요건이 있습니다." },
    { label: "적립·부가 혜택", aScore: 7, bScore: 8, note: "부킹닷컴은 Wallet 리워드·Genius 무료 조식·업그레이드(일부 숙소), 아고다는 AgodaCash·포인트맥스 항공 마일리지 적립·VIP 혜택을 제공합니다." },
  ],
  pricing: [
    { plan: "가입·검색", aPrice: "무료", bPrice: "무료" },
    { plan: "회원 할인", aPrice: "Genius 레벨 1 10% / 레벨 2 10~15% / 레벨 3 10~20% (참여 숙소)", bPrice: "VIP 등급별 특가 — 다이아몬드 전용 특가 최대 25%", note: "부킹닷컴 레벨 2는 2년 안에 5회, 레벨 3은 15회 예약. 아고다 VIP 기준은 앱·사이트 VIP 메뉴에서 확인. (2026년 12월 확인 기준)" },
    { plan: "통화 관련 추가 비용", aPrice: "'고객 통화로 결제' 선택 시 환전 수수료가 환율에 포함되거나 별도 표시", bPrice: "청구 통화 ≠ 표시 통화면 최대 5% 추가 금액 ('숙소에서 결제하기' 제외)", note: "카드 통화와 결제 통화가 다르면 카드사 해외 이용 수수료도 따로 붙을 수 있습니다." },
    { plan: "사이트 자체 수수료", aPrice: "숙소가 부킹닷컴에 수수료를 내는 구조로 안내", bPrice: "'세금 및 제반요금'에 예약 수수료(편의 수수료)가 포함될 수 있음, 환불 불가" },
  ],
  scenarios: [
    { scenario: "처음 가입해서 바로 할인을 받고 싶다", winner: "a", reason: "부킹닷컴 Genius 레벨 1은 가입만 하면 적용돼 참여 숙소 10% 할인을 받을 수 있습니다." },
    { scenario: "숙소 예약하면서 항공사 마일리지도 쌓고 싶다", winner: "b", reason: "아고다 포인트맥스는 제휴 로열티 프로그램(항공사 마일리지 등)에 포인트를 적립해 주고, 적립을 이유로 요금을 더 받지 않는다고 약관에 적혀 있습니다." },
    { scenario: "원화로 결제하고 싶다", winner: "both", reason: "아고다는 청구 통화를 표시 통화와 다르게 고르면 최대 5%가 붙고, 부킹닷컴은 '고객 통화로 결제' 수수료가 환율에 들어갑니다. 결제 화면에서 원화와 숙소 현지 통화 총액을 모두 보고 싼 쪽을 고르세요." },
    { scenario: "아고다에서 '나중에 결제하기'를 고르려 한다", winner: "b", reason: "아고다에서는 가능하지만 청구 통화가 표시 통화나 숙소 통화와 다르면 추가 금액이 붙고 결제일 환율로 최종 금액이 정해집니다. 결제 화면의 통화 선택을 꼭 확인하세요." },
    { scenario: "체크인할 때 현지에서 결제하고 싶다", winner: "both", reason: "부킹닷컴은 숙소에서 결제하는 요금, 아고다는 '숙소에서 결제하기' 옵션이 있습니다. 숙소마다 제공 여부가 다르고 보증금·사전 승인이 걸릴 수 있습니다." },
    { scenario: "같은 숙소를 가장 싸게 잡고 싶다", winner: "both", reason: "어느 쪽이 항상 싸다는 근거는 없습니다. 두 곳 모두 로그인해 회원가를 켜고, 세금 포함 총액을 같은 통화로 맞춰 비교한 뒤 예약하세요. 예약 후 더 싼 요금을 찾으면 각 사이트의 최저가 보장 조건을 확인하세요." },
  ],
  detailTable: [
    { label: "서비스 성격", aValue: "숙소 예약 사이트(OTA) — 계약은 이용자와 숙소 사이", bValue: "숙소·항공 예약 사이트(OTA) — 일부 예약은 파트너가 처리" },
    { label: "결제 방식", aValue: "숙소에서 결제 / 숙소 사전 청구 / 부킹닷컴 사전 결제", bValue: "지금 결제 / 지금 예약 & 나중에 결제 / 숙소에서 결제" },
    { label: "검색 가격의 세금", aValue: "요금 설명에 포함·제외 표시", bValue: "일반적으로 세금·봉사료 제외, 설정에서 포함 표시로 변경" },
    { label: "통화 관련 추가 금액", aValue: "'고객 통화로 결제' 수수료가 환율에 포함되거나 별도 표시", bValue: "청구 통화 ≠ 표시 통화면 최대 5% ('숙소에서 결제' 제외)" },
    { label: "취소·환불 규정", aValue: "숙소의 취소·노쇼 정책", bValue: "숙소(여행 공급업체) 약관, 아고다가 취소·변경 수수료를 대신 청구할 수 있음" },
    { label: "회원 제도", aValue: "Genius 레벨 1~3 (2년 내 5회·15회 예약), 레벨 평생 유지", bValue: "VIP 골드·플래티넘·다이아몬드, 기준은 아고다가 정함" },
    { label: "최저가 보장", aValue: "최저가 맞춤 — 같은 조건 더 싼 요금 차액 보상", bValue: "아고다 보장제 — 같은 조건 더 싼 가격 차액 맞춤" },
    { label: "적립", aValue: "Wallet 리워드", bValue: "AgodaCash, 포인트맥스(항공 마일리지 등)" },
    { label: "규모 (공식 소개)", aValue: "숙박 옵션 2,800만 개 이상, 43개 언어", bValue: "호텔·휴가용 숙소 600만여 개, 39개 언어" },
  ],
  faq: [
    {
      q: "부킹닷컴이랑 아고다 어디가 더 싸요?",
      a: "항상 한쪽이 싸다는 근거는 없습니다. 같은 숙소도 날짜·회원 등급·결제 통화에 따라 달라집니다. 두 곳 모두 로그인한 상태로 검색하고, 세금 포함 총액을 같은 통화로 맞춰 비교하세요. 호텔스컴바인 같은 가격 비교 사이트로 한 번 더 확인하는 것도 방법입니다.",
    },
    {
      q: "부킹닷컴과 아고다는 같은 회사인가요?",
      a: "둘 다 부킹홀딩스(Booking Holdings) 소속이지만 사이트·회원 제도·결제 방식은 따로 운영합니다. 부킹닷컴 Genius 등급과 아고다 VIP 등급은 서로 연동되지 않습니다.",
    },
    {
      q: "아고다 원화 결제하면 수수료 붙나요?",
      a: "붙을 수 있습니다. 아고다 약관은 '지금 결제하기'에서 청구 통화가 표시 통화와 다르면 요금의 최대 5% 추가 금액을 더한다고 정합니다. '나중에 결제하기'는 청구 통화가 표시 통화나 숙소 통화와 다를 때 추가 금액이 붙고, '숙소에서 결제하기'에는 붙지 않습니다. 카드사 해외 이용 수수료는 별도입니다.",
    },
    {
      q: "부킹닷컴 Genius 등급 조건은 어떻게 되나요?",
      a: "가입하면 바로 레벨 1(참여 숙소 10% 할인)입니다. 2년 안에 5회 예약하면 레벨 2(10~15% 할인, 일부 숙소 무료 조식·업그레이드), 15회면 레벨 3(10~20% 할인, 우선 상담)이 됩니다. 한번 오른 레벨은 내려가지 않고, 할인은 세금·기타 비용을 뺀 금액에 적용됩니다.",
    },
    {
      q: "아고다 VIP 등급은 어떻게 올라가나요?",
      a: "완료 예약 수·지출액 등 아고다가 정한 기준에 따라 정해지며 기준은 바뀔 수 있습니다. 2025년 10월 골드·플래티넘 위에 다이아몬드 등급이 생겼고, 다이아몬드는 전용 특가 최대 25% 할인과 우선 고객 지원을 받습니다. 현재 등급과 조건은 앱이나 agoda.com/account/vip 에서 확인하세요.",
    },
    {
      q: "취소·환불은 누가 해 주나요?",
      a: "두 곳 모두 숙소가 정한 취소·노쇼 정책을 따릅니다. 부킹닷컴은 숙소가 직접 결제를 받았다면 환불도 숙소가 처리하고, 부킹닷컴이 결제를 처리했다면 부킹닷컴이 환불합니다. 아고다는 확인 메일·셀프 서비스·고객센터로 요청하며, 숙소 약관에 따른 취소·변경 수수료를 아고다가 대신 청구할 수 있습니다.",
    },
    {
      q: "'환불 불가' 요금은 정말 환불이 안 되나요?",
      a: "원칙적으로 예약 조건대로 환불되지 않는다고 보고 골라야 합니다. 공정거래위원회가 두 회사의 환불 불가 조항에 시정명령을 냈지만, 법원은 환불 가능 요금과 비교해 고를 수 있다는 점 등을 들어 명령을 취소했고 2023년 대법원에서 확정됐습니다. 일정이 불확실하면 무료 취소 요금을 고르세요.",
    },
    {
      q: "세금 포함 가격으로 보려면 어떻게 하나요?",
      a: "아고다는 화면 위 '요금 보기 설정'에서 '박당 요금(세금 및 봉사료 포함)'이나 '총 숙박 요금'을 고르면 됩니다. 부킹닷컴은 요금 아래 설명에 세금·기타 비용 포함 여부가 표시되니 예약 단계의 상세 요금까지 확인하세요.",
    },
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
  title: "원티드 vs 리멤버 커리어 비교 — 합격 보상금·헤드헌터 제안·회사 몰래 이직, 경력직은 어디",
  metaTitle: "원티드 vs 리멤버 커리어 비교 — 합격 보상금·이직 제안 차이",
  shortTitle: "원티드 vs 리멤버",
  oneLiner: "합격 보상금을 확실히 받고 싶으면 원티드(정규직 50만 원, 면접 제안 합격도 현금), 헤드헌터·채용담당자 스카웃 제안을 받고 싶으면 리멤버 커리어가 구조상 맞습니다.",
  headline: "두 곳 모두 프로필을 올리되, 원티드는 '제외 기업'을 직접 설정하고 리멤버는 재직 회사를 '재직 중'으로 등록해 현 직장에 노출되지 않게 하세요.",
  description:
    "원티드와 리멤버 커리어를 공식 도움말 기준으로 비교했습니다. 원티드는 정규직 합격 보상금 50만 원(추천인도 50만 원, 8.8% 원천징수), 리멤버는 지급 대상 공고만 보상금을 주고 입사 후 92일 안에 직접 신청해야 하며 22%를 원천징수합니다. 제안을 보내는 쪽, 재직 회사 숨기기, 연봉 정보 차이도 정리했습니다.",
  longIntro: [
    "원티드와 리멤버 커리어는 둘 다 구직자에게 무료이고, 프로필을 올려 두면 기업이 먼저 연락하는 '제안' 기능이 핵심입니다. 차이는 누가 제안을 보내느냐입니다. 원티드의 면접 제안은 채용 중인 기업이 인재풀에서 이력서를 보고 보내는 구조이고, 리멤버는 리멤버 기업 서비스를 쓰는 채용담당자와 헤드헌터 모두에게 프로필이 공개됩니다. 리멤버는 승인된 1만 개 이상 기업의 채용담당자에게서 제안을 받을 수 있다고 안내합니다.",
    "합격 보상금 구조도 다릅니다. 원티드는 원티드에서 지원해 정규직으로 합격하면 합격자 50만 원, 추천인이 있으면 추천인도 50만 원을 받고(계약직은 각 10만 원), 면접 제안으로 합격해도 같은 금액을 줍니다. 리멤버는 '합격 보상금 지급 공고'에 직접 지원해 입사한 경우에만 보상금을 주고, 입사일로부터 92일 안에 본인이 신청해야 합니다. 리멤버에서 제안을 받아 입사하면 현금 대신 '합격 축하 선물'이 대상 포지션에 한해 지급됩니다.",
    "세금도 차이가 납니다. 원티드는 보상금에서 기타소득세 8.8%를, 리멤버는 제세공과금 22%를 원천징수한다고 안내합니다. 50만 원 기준으로 계산하면 실수령액은 원티드 45만 6천 원, 리멤버 39만 원입니다. 두 서비스 모두 입사 후 3개월(원티드 93일 초과, 리멤버 92일 이상) 재직해야 받을 수 있습니다.",
  ],
  a: {
    name: "원티드",
    blurb: "지원·추천·면접 제안 합격 모두 보상금이 있는 채용 플랫폼. 직군·연차별 예상 연봉 공개.",
    iconUrl: fav("wanted.co.kr"),
    emoji: "🎯",
    pickRef: { category: "jobs", hub: "wanted" },
    recommendedFor: [
      "합격 보상금(정규직 50만 원)을 확실히 챙기고 싶은 사람",
      "지인을 추천해 추천인 보상금을 받고 싶은 사람",
      "직군·연차별 예상 연봉을 보고 지원할 회사를 고르려는 사람",
      "신입이거나 이력서를 원티드 양식으로 새로 정리하려는 사람",
    ],
    pros: [
      "정규직 합격 시 합격자 50만 원, 추천인 50만 원 (계약직 각 10만 원)",
      "면접 제안으로 합격해도 합격자에게 같은 금액 지급",
      "보상금은 원티드가 100% 부담, 원천징수 8.8%",
      "면접 제안 수락 전까지 이름·연락처 비공개, 수락 시 자동 서류 통과",
      "내 이력서를 열람한 기업 목록 확인 가능",
    ],
    cons: [
      "재직 회사는 '제외 기업'으로 직접 설정해야 숨겨짐 (원티드를 쓰는 기업만 검색 가능)",
      "2026년 11월 공지 이후 '구직 중·관심 있음' 회원의 이력서 파일이 자동 변환되어 인재풀에 노출",
      "받은 면접 제안은 30일 안에 수락하지 않으면 자동 거절",
      "공식 안내상 면접 제안은 채용 중인 기업이 보내는 구조 (헤드헌터 제안 안내는 없음)",
    ],
  },
  b: {
    name: "리멤버 커리어",
    blurb: "명함 앱 리멤버의 경력직 채용 서비스. 채용담당자와 헤드헌터가 프로필을 보고 스카웃 제안.",
    iconUrl: fav("rememberapp.co.kr"),
    emoji: "📇",
    pickRef: { category: "jobs", hub: "remember-career" },
    recommendedFor: [
      "당장 이직 생각은 없지만 헤드헌터 제안은 받아 보고 싶은 경력직",
      "현 직장에 이직 준비를 들키지 않는 것이 가장 중요한 사람",
      "희망 연봉 수준 등 원하는 제안 조건을 미리 걸어 두고 싶은 사람",
      "명함 관리·직장인 커뮤니티를 이미 리멤버로 쓰는 사람",
    ],
    pros: [
      "기업 채용담당자와 헤드헌터 모두에게 프로필 공개 (승인된 1만 개 이상 기업)",
      "'재직 중'으로 등록한 회사에는 프로필이 자동 비공개, 차단 회사 추가 가능",
      "선호하는 제안 조건(연봉 수준 등) 설정 — 채용담당자·헤드헌터에게만 공개",
      "제안을 거절할 때 사유를 채용담당자에게 전달 가능",
      "제안으로 입사하면 대상 포지션에 합격 축하 선물 (세금은 리멤버 부담)",
    ],
    cons: [
      "합격 보상금은 '지급 대상 공고'에 직접 지원해 입사한 경우만",
      "입사일로부터 92일 안에 본인이 신청하지 않으면 보상금 지급 불가",
      "보상금 원천징수 22%, 재직증명서 등 서류 3종을 안내 받은 뒤 7일 안에 제출",
      "커넥트 프로필은 리멤버 회원과 구글 등 검색엔진에 보일 수 있음 (설정에서 끄기 가능)",
    ],
  },
  scores: [
    {
      label: "합격 보상금 받기 쉬움",
      aScore: 9,
      bScore: 6,
      note: "원티드는 추천인 없이 지원·면접 제안 합격도 현금 50만 원(8.8% 원천징수), 리멤버는 지급 대상 공고만·92일 내 본인 신청·22% 원천징수",
    },
    {
      label: "헤드헌터·스카웃 제안",
      aScore: 6,
      bScore: 9,
      note: "리멤버는 채용담당자와 헤드헌터 모두에게 프로필 공개(승인 기업 1만 곳 이상), 원티드 공식 안내의 면접 제안은 채용 중인 기업이 보내는 구조",
    },
    {
      label: "현 직장에 안 들키기",
      aScore: 7,
      bScore: 9,
      note: "리멤버는 재직 중 회사 자동 비공개+차단 추가, 원티드는 제외 기업을 직접 설정해야 하고 수락 전 이름·연락처는 비공개",
    },
    {
      label: "연봉 정보",
      aScore: 8,
      bScore: 4,
      note: "원티드는 직군·직무·연차별 예상 연봉 페이지 공개(공고의 경력·연봉 범위로 추정), 리멤버는 공식 연봉 통계 페이지를 확인하지 못함(커뮤니티 억대 연봉 인증 배지만 확인)",
    },
    {
      label: "제안 관리 기능",
      aScore: 8,
      bScore: 8,
      note: "원티드는 열람 기업 목록·수락 시 자동 서류 통과·자동 제안 끄기, 리멤버는 선호 제안 조건 설정·거절 사유 전달·알림 방식 설정",
    },
  ],
  pricing: [
    { plan: "구직자 이용", aPrice: "무료", bPrice: "무료" },
    {
      plan: "합격 보상금 (정규직)",
      aPrice: "합격자 50만 원 + 추천인 50만 원",
      bPrice: "지급 대상 공고에 표기된 금액 (확인한 공고는 50만 원)",
      note: "원티드도 공고에 따라 금액이 다를 수 있다고 안내합니다. 2026년 12월 확인 기준.",
    },
    {
      plan: "계약직·인턴",
      aPrice: "계약직 각 10만 원, 인턴은 정규직 전환 시 50만 원",
      bPrice: "지급 대상 공고 여부로 판단 (신청 기한은 고용 형태 무관 92일)",
    },
    {
      plan: "50만 원 기준 실수령",
      aPrice: "45만 6천 원 (기타소득세 8.8%)",
      bPrice: "39만 원 (제세공과금 22%)",
      note: "각 회사 공식 도움말의 원천징수율로 계산한 값입니다.",
    },
  ],
  scenarios: [
    {
      scenario: "지원할 회사가 정해져 있고 합격 보상금을 꼭 받고 싶다",
      winner: "a",
      reason: "원티드는 원티드에서 지원해 정규직으로 합격하면 추천인이 없어도 50만 원을 주고, 3개월 재직 후 안내 메일로 신청하면 됩니다.",
    },
    {
      scenario: "이직 생각은 반반인데 헤드헌터 제안은 받아 보고 싶다",
      winner: "b",
      reason: "리멤버는 '좋은 제안이 오면 이직 의향이 있습니다'로 설정하면 채용담당자와 헤드헌터에게 프로필이 공개됩니다.",
    },
    {
      scenario: "같은 업계라 현 직장에 들키면 곤란하다",
      winner: "b",
      reason: "리멤버는 '재직 중'으로 등록한 회사에 프로필이 자동 비공개됩니다. 원티드를 같이 쓴다면 제외 기업에 현 직장을 꼭 추가하세요.",
    },
    {
      scenario: "친구에게 좋은 자리를 소개해 주고 싶다",
      winner: "a",
      reason: "원티드는 추천한 지인이 정규직으로 합격하면 추천인에게도 50만 원을 줍니다. 리멤버 공식 도움말에서는 추천인 보상을 확인하지 못했습니다.",
    },
    {
      scenario: "내 직무·연차의 시장 연봉부터 알고 싶다",
      winner: "a",
      reason: "원티드는 직군·직무·연차별 예상 연봉 페이지를 공개합니다. 다만 공고의 연봉 범위로 추정한 값이라 실제 협상은 오퍼 내용으로 판단해야 합니다.",
    },
    {
      scenario: "이직 기회를 최대한 넓게 받고 싶다",
      winner: "both",
      reason: "두 서비스의 제안 경로가 달라 겹치지 않는 제안이 옵니다. 둘 다 프로필을 올리고 현 직장 차단 설정만 각각 해 두세요.",
    },
  ],
  detailTable: [
    { label: "제안을 보내는 쪽", aValue: "채용 중인 기업 (인재풀)", bValue: "기업 채용담당자 + 헤드헌터", bigger: "b" },
    { label: "제안 수락 전 공개 정보", aValue: "이름 첫 글자, 경력·학력", bValue: "프로필 이력 (연락처는 수락할 때 입력)" },
    { label: "재직 회사 숨기기", aValue: "제외 기업 직접 설정", bValue: "재직 중 회사 자동 비공개 + 차단 추가", bigger: "b" },
    { label: "지원 후 합격 보상금", aValue: "정규직 50만 원 (공고 무관 기본 정책)", bValue: "지급 대상 공고만", bigger: "a" },
    { label: "제안으로 입사 시", aValue: "현금 50만 원 (정규직)", bValue: "합격 축하 선물 (대상 포지션)", bigger: "a" },
    { label: "지인 추천 보상", aValue: "추천인 50만 원 (정규직)", bValue: "공식 도움말에서 확인 안 됨", bigger: "a" },
    { label: "보상금 신청 방식", aValue: "93일 초과 재직 후 안내 메일로 신청", bValue: "입사 후 92일 안에 직접 신청 + 서류 3종" },
    { label: "원천징수", aValue: "8.8%", bValue: "22%" },
    { label: "연봉 정보", aValue: "직군·직무·연차별 예상 연봉 페이지", bValue: "희망 연봉을 제안 조건으로 설정", bigger: "a" },
    { label: "함께 있는 서비스", aValue: "교육·이벤트, 프리랜서", bValue: "명함 관리, 직장인 커뮤니티" },
  ],
  faq: [
    {
      q: "원티드 합격 보상금 얼마인가요?",
      a: "정규직은 합격자 50만 원, 추천인이 있으면 추천인도 50만 원입니다. 계약직은 각 10만 원, 인턴은 정규직으로 전환될 때 50만 원입니다. 입사일 기준 3개월(93일)을 넘겨 재직해야 하고, 안내 메일로 정보를 입력하면 다음 달 10일에 지급됩니다. 공고에 따라 금액이 다를 수 있습니다.",
    },
    {
      q: "리멤버 커리어도 합격 보상금 주나요?",
      a: "지급 대상 공고에 직접 지원해 입사한 경우에만 줍니다. 공고 상세 화면이나 지원 현황에 '합격 보상금 신청 가능'이 보이면 대상이고, 확인한 공고에는 50만 원으로 표기돼 있었습니다. 입사일로부터 92일 안에 직접 신청해야 하며, 기한이 지나면 지급되지 않습니다.",
    },
    {
      q: "합격 보상금에 세금을 떼나요?",
      a: "뗍니다. 원티드는 기타소득세 8.8%, 리멤버는 제세공과금 22%를 원천징수한다고 안내합니다. 50만 원 기준 실수령액은 원티드 45만 6천 원, 리멤버 39만 원입니다.",
    },
    {
      q: "원티드·리멤버에 프로필 올리면 지금 회사가 알 수 있나요?",
      a: "설정하면 막을 수 있습니다. 리멤버는 '재직 중'으로 등록한 회사에 프로필이 자동 비공개되고 다른 회사도 차단 목록에 넣을 수 있습니다. 원티드는 '프로필 열람 제외 기업'에 현 직장을 직접 추가해야 하며, 제안을 수락하기 전까지 기업에는 이름 첫 글자와 경력·학력만 보입니다.",
    },
    {
      q: "원티드에 올린 이력서 파일이 자동으로 공개된다던데 사실인가요?",
      a: "구직 상태가 '현재 구직 중' 또는 '관심 있음'이면 그렇습니다. 원티드는 2026년 11월 공지에서 이력서 탭의 파일을 원티드 이력서로 자동 변환하고, 가장 최근 이력서를 기업 인재풀에 노출한다고 밝혔습니다. 원하지 않으면 구직 상태를 '전혀 관심 없음'으로 바꾸면 즉시 인재풀에서 빠집니다.",
    },
    {
      q: "헤드헌터 제안을 많이 받으려면 어디가 낫나요?",
      a: "리멤버 커리어가 구조상 맞습니다. 리멤버는 기업 채용담당자와 헤드헌터에게 프로필을 공개하며, 직무·연차·전문분야를 꼭 입력하고 업무 내용을 구체적으로 적으면 검색에 잘 걸린다고 안내합니다. 수락·거절 응답을 꾸준히 하는 것도 추천 확률을 높인다고 밝혔습니다.",
    },
    {
      q: "입사 3개월 안에 퇴사하면 보상금은 어떻게 되나요?",
      a: "두 곳 모두 받을 수 없습니다. 원티드는 입사일부터 92일 이내 퇴사(예정 포함)는 지급 대상에서 빠지고 이미 받았으면 전액 돌려줘야 합니다. 리멤버도 92일 재직을 채우지 못하면 지급하지 않습니다.",
    },
    {
      q: "연봉 정보는 어디서 보나요?",
      a: "원티드는 직군·직무·연차별 예상 연봉 페이지를 공개합니다. 채용 공고에 적힌 요구 경력과 연봉 범위로 추정한 값이라 참고용입니다. 리멤버에서는 공식 연봉 통계 페이지를 확인하지 못했고, 선호하는 제안 조건에 희망 연봉 수준을 적어 두면 채용담당자·헤드헌터에게만 공개됩니다.",
    },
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
  title: "닥터나우 vs 굿닥 비교 — 비대면 진료는 어디, 병원 예약·미리접수는 어디 (2026년 12월 제도 변경 반영)",
  metaTitle: "닥터나우 vs 굿닥 비교 — 비대면 진료·병원 예약 앱 차이",
  shortTitle: "닥터나우 vs 굿닥",
  oneLiner: "집에서 비대면 진료를 신청하는 게 목적이면 닥터나우, 동네 병원을 예약하고 대기 순서를 미리 잡는 게 목적이면 굿닥이 기능 구성상 더 맞습니다.",
  headline: "비대면 진료는 2026년 12월 24일부터 제도가 바뀌므로, 신청 전 '최근 6개월 안에 그 병원에서 대면 진료를 받았는지'부터 확인하세요.",
  description:
    "닥터나우와 굿닥 차이를 공식 앱 안내 기준으로 비교했습니다. 닥터나우는 비대면 진료 신청·진료비 비교·약국 지도, 굿닥은 병원 예약·미리접수·예방접종 가격 비교가 중심입니다. 2026년 12월 24일 시행되는 비대면진료 제도(재진 중심·초진 지역 제한·약 배송 대상)도 함께 정리했습니다.",
  longIntro: [
    "닥터나우와 굿닥은 둘 다 비대면 진료와 병원 찾기를 제공하지만 앱의 중심이 다릅니다. 닥터나우는 앱 설명 첫머리가 '병원에서 전화가 온다'는 비대면 진료 신청이고, 2026년 3분기에만 비대면 진료 91만 건 이상을 처리했다고 밝혔습니다. 굿닥은 '병원 예약·미리접수'가 첫 기능이고, 전국 약 6천 곳 제휴 병원에서 방문 전 접수와 실시간 대기 현황 확인을 제공합니다.",
    "가격 비교 대상도 다릅니다. 닥터나우는 탈모·여드름·다이어트처럼 비급여 비중이 큰 진료의 진료비를 미리 비교하는 기능을, 굿닥은 독감·HPV 같은 예방접종과 진료 항목의 주변 병원 가격 비교를 내세웁니다. 아이 진료가 잦은 집이라면 굿닥의 자녀 추가 접수·접종검진수첩도 차이점입니다.",
    "제도도 바뀝니다. 비대면진료를 정식 제도로 만든 개정 의료법이 2026년 12월 24일 시행되며, 재진 환자·의원급 중심, 마약류 처방 금지, 약 배송은 섬·벽지 거주자·장기요양 수급자·등록장애인·감염병 확진자·희귀질환자 등으로 한정됩니다. 초진 지역 제한과 처방일수 같은 세부 기준은 2026년 10월 입법예고안 기준이라 최종 공포 내용을 보건복지부 발표로 다시 확인해야 합니다. 이 글은 의료 효과를 비교하지 않으며, 진료 판단은 의사에게 받아야 합니다.",
  ],
  a: {
    name: "닥터나우",
    blurb: "비대면 진료 신청 중심 앱. 진료비 비교·약국 지도·AI 건강 상담 제공.",
    iconUrl: fav("doctornow.co.kr"),
    emoji: "📞",
    pickRef: { category: "health", hub: "doctornow" },
    recommendedFor: [
      "밤·주말에 집에서 비대면 진료를 신청하려는 사람",
      "탈모·여드름·다이어트 진료비를 병원별로 미리 비교하려는 사람",
      "진료 후기와 전문의 여부를 보고 의사를 고르려는 사람",
      "야간·휴일에 문 연 약국을 지도로 찾으려는 사람",
    ],
    pros: [
      "365일 24시간 진료 신청 가능 (병원에서 전화, 화상 통화 지원) — 공식 앱 안내",
      "진료 후기 110만 건 이상, 의사의 전문의 여부 확인 가능",
      "탈모·여드름·다이어트 진료비 비교, 포인트로 진료비 할인",
      "전국 약국 위치·운영시간 지도",
      "2026년 3분기 비대면 진료 91만 건 이상 처리 (회사 발표)",
    ],
    cons: [
      "대면 병원 예약은 다이어트 병원 방문 예약 등 일부 항목 중심",
      "굿닥 같은 일반 병원 미리접수·실시간 대기 현황 기능은 공식 앱 설명에 없음",
      "비대면 진료 자체가 제도 범위(재진·지역·처방일수) 안에서만 가능",
    ],
  },
  b: {
    name: "굿닥",
    blurb: "병원 예약·미리접수 중심 앱. 비대면 진료·예방접종 가격 비교·가족 건강관리 제공.",
    iconUrl: fav("goodoc.co.kr"),
    emoji: "🏥",
    pickRef: { category: "health", hub: "goodoc" },
    recommendedFor: [
      "동네 병원 대기 시간을 줄이려고 미리 접수하려는 사람",
      "아이 진료 접수와 예방접종 일정을 한 앱에서 관리하려는 부모",
      "독감·HPV 등 예방접종 가격을 주변 병원끼리 비교하려는 사람",
      "카카오톡·카카오맵에서 바로 병원을 예약하고 싶은 사람",
    ],
    pros: [
      "방문 전 미리접수와 실시간 병원 대기 현황 확인 (제휴 병원)",
      "카카오톡 예약하기·카카오맵 연동 (2025년 12월부터, 제휴 병원 대상)",
      "예방접종·진료 항목별 주변 병원 가격 비교",
      "자녀 추가 접수, 접종검진수첩·접종 알림",
      "병·의원 7만 곳 정보와 방문자 리뷰 60만 건 이상 — 공식 앱 안내",
    ],
    cons: [
      "미리접수·카카오 예약은 굿닥 제휴 병원(약 6천 곳)에서만 가능",
      "비대면 진료 처리 건수 같은 이용 규모를 공개한 자료는 확인되지 않음",
      "진료비 비교 대상이 예방접종·일부 진료 항목 중심",
    ],
  },
  scores: [
    {
      label: "동네 병원 예약·미리접수",
      aScore: 5,
      bScore: 9,
      note: "굿닥은 예약·미리접수·실시간 대기 현황·카카오톡 예약 연동(제휴 약 6천 곳), 닥터나우 공식 앱 설명의 방문 예약은 다이어트 병원 중심",
    },
    {
      label: "비대면 진료 신청 기능",
      aScore: 9,
      bScore: 7,
      note: "둘 다 24시간 비대면 진료 신청·화상 진료 제공. 닥터나우는 진료 후기 110만 건·전문의 여부 확인·분기 91만 건 처리 공개, 굿닥은 이용 규모 공개 자료 없음",
    },
    {
      label: "가족·아이 건강관리",
      aScore: 6,
      bScore: 9,
      note: "굿닥은 자녀 추가 접수·접종검진수첩·접종 알림 제공, 닥터나우는 소아과 비대면 진료 신청 가능",
    },
    {
      label: "진료비·가격 비교",
      aScore: 8,
      bScore: 8,
      note: "비교 대상이 다름: 닥터나우는 탈모·여드름·다이어트 진료비, 굿닥은 독감·HPV 등 예방접종·진료 항목 가격",
    },
    {
      label: "병원·약국 찾기 정보",
      aScore: 8,
      bScore: 9,
      note: "굿닥은 병·의원 7만 곳 정보·리뷰 60만 건 이상·문 연 병원과 약국 찾기, 닥터나우는 전국 약국 위치·운영시간 지도",
    },
  ],
  pricing: [
    {
      plan: "앱 이용",
      aPrice: "무료",
      bPrice: "무료",
      note: "두 앱 모두 무료로 내려받아 씁니다 (App Store 기준).",
    },
    {
      plan: "진료비·약값",
      aPrice: "병원·약국에 내는 진료비·약값",
      bPrice: "병원·약국에 내는 진료비·약값 (앱에서 간편 결제)",
      note: "건강보험이 적용되는 진료는 본인부담금, 비급여 진료는 병원이 정한 금액입니다. 앱마다 결제 방식은 진료 신청 화면에서 확인하세요.",
    },
    {
      plan: "할인",
      aPrice: "포인트로 진료비 할인",
      bPrice: "공식 안내에서 확인 안 됨",
    },
  ],
  scenarios: [
    {
      scenario: "평일 밤에 감기 기운이 있어 집에서 진료를 신청하고 싶다",
      winner: "a",
      reason: "닥터나우는 365일 24시간 진료 신청과 문 연 병원 찾기를 앱 중심 기능으로 둡니다. 다만 12월 24일 이후에는 재진 여부·거주 지역 같은 제도 조건이 적용됩니다.",
    },
    {
      scenario: "아이 소아과를 가야 하는데 대기 줄이 길까 봐 걱정된다",
      winner: "b",
      reason: "굿닥은 방문 전 미리접수와 실시간 대기 현황, 자녀 추가 접수를 제공합니다 (제휴 병원 한정).",
    },
    {
      scenario: "독감·HPV 예방접종 가격을 주변 병원끼리 비교하고 싶다",
      winner: "b",
      reason: "굿닥은 예방접종 항목을 누르면 주변 병원 가격을 비교하고 예약하는 기능을 제공합니다.",
    },
    {
      scenario: "탈모·여드름 진료비가 병원마다 얼마나 다른지 먼저 보고 싶다",
      winner: "a",
      reason: "닥터나우는 탈모·여드름·다이어트 진료비 비교와 포인트 할인을 앱 기능으로 안내합니다.",
    },
    {
      scenario: "카카오톡에서 바로 병원을 예약하고 싶다",
      winner: "b",
      reason: "굿닥은 2025년 12월부터 카카오톡 예약하기 병원 카테고리 협력사로 참여해 예약·미리접수를 제공합니다.",
    },
    {
      scenario: "다니던 동네 의원에서 비대면으로 재진을 받고 싶다",
      winner: "both",
      reason: "어느 앱이든 그 의원이 해당 앱에서 비대면 진료를 받는지가 먼저입니다. 두 앱에서 의원 이름을 검색해 보고, 되는 쪽으로 신청하세요.",
    },
  ],
  detailTable: [
    { label: "앱의 중심 기능", aValue: "비대면 진료 신청", bValue: "병원 예약·미리접수" },
    { label: "비대면 진료", aValue: "24시간 신청, 병원에서 전화·화상", bValue: "24시간 신청, 화상·음성 진료" },
    { label: "대면 진료 예약", aValue: "다이어트 병원 방문 예약 등", bValue: "예약·미리접수·실시간 대기 현황", bigger: "b" },
    { label: "외부 연동", aValue: "공식 안내에서 확인 안 됨", bValue: "카카오톡 예약하기·카카오맵 (제휴 병원)", bigger: "b" },
    { label: "가격 비교 대상", aValue: "탈모·여드름·다이어트 진료비", bValue: "예방접종·진료 항목 가격" },
    { label: "후기·병원 정보", aValue: "진료 후기 110만 건 이상", bValue: "병·의원 7만 곳, 방문자 리뷰 60만 건 이상" },
    { label: "가족 기능", aValue: "소아과 진료 신청", bValue: "자녀 추가 접수, 접종검진수첩", bigger: "b" },
    { label: "약국 찾기", aValue: "전국 약국 위치·운영시간 지도", bValue: "문 연 병원·약국 찾기" },
    { label: "건강 상담", aValue: "AI 실시간 상담 (건강 질문)", bValue: "공식 앱 설명에 없음" },
    { label: "누적 다운로드", aValue: "940만 건 이상 (2026년 11월 회사 발표)", bValue: "1,500만 (구글 플레이 앱 설명)" },
  ],
  faq: [
    {
      q: "닥터나우랑 굿닥 중 비대면 진료는 어디가 나은가요?",
      a: "비대면 진료가 주 목적이면 닥터나우가 기능 구성상 더 맞습니다. 닥터나우는 진료 후기 110만 건 이상과 전문의 여부 확인, 진료비 비교를 비대면 진료 중심으로 제공합니다. 굿닥도 24시간 비대면 진료를 제공하므로, 원하는 병원이 어느 앱에 있는지 양쪽에서 검색해 보는 것이 가장 확실합니다.",
    },
    {
      q: "비대면 진료 초진도 되나요?",
      a: "2026년 12월 24일부터는 재진 환자 중심입니다. 개정 의료법은 비대면 진료를 대면 진료의 보완 수단으로 두고, 대면 기록이 없는 초진은 지역과 처방 범위를 제한합니다. 2026년 10월 입법예고안에는 초진은 주소지와 같은 시·도의 의원에서, 처방은 원칙적으로 7일 이내로 하는 안이 담겼습니다. 최종 기준은 보건복지부 공포 내용을 확인하세요.",
    },
    {
      q: "비대면 진료 받으면 약 배송도 되나요?",
      a: "누구나 되는 것은 아닙니다. 개정 의료법상 약 배송은 섬·벽지 거주자, 장기요양 수급자, 등록장애인, 감염병 확진자, 희귀질환자 등에게만 허용됩니다. 그 밖의 경우는 앱에서 처방전을 보낼 약국을 골라 직접 받으러 가야 합니다.",
    },
    {
      q: "닥터나우·굿닥 앱 이용료가 있나요?",
      a: "앱 자체는 무료입니다. 진료를 받으면 병원 진료비와 약국 약값을 내며, 건강보험이 적용되는 진료는 본인부담금, 비급여 진료는 병원이 정한 금액입니다. 닥터나우는 포인트로 진료비를 할인받는 기능을 안내합니다.",
    },
    {
      q: "비대면 진료로 처방이 안 되는 약도 있나요?",
      a: "있습니다. 개정 의료법은 비대면 진료로 마약류 의약품을 처방할 수 없게 했고, 환자 정보가 충분하지 않으면 처방 가능한 약의 종류와 일수를 제한할 수 있게 했습니다. 어떤 약이 처방되는지는 진료한 의사가 판단합니다.",
    },
    {
      q: "굿닥 미리접수는 모든 병원에서 되나요?",
      a: "아닙니다. 미리접수는 굿닥 제휴 병원에서만 됩니다. 굿닥은 2025년 12월 기준 전국 약 6천 곳 병원과 제휴했다고 밝혔고, 카카오에서는 병원 정보의 '카카오와 굿닥의 제휴 병원' 배너로 확인할 수 있습니다.",
    },
    {
      q: "두 앱을 같이 써도 되나요?",
      a: "같이 써도 됩니다. 예를 들어 동네 병원 대기는 굿닥 미리접수로 줄이고, 밤·주말 비대면 진료나 탈모·여드름 진료비 비교는 닥터나우로 하는 식입니다. 다만 같은 증상으로 여러 병원에 중복 진료를 신청하지 않도록 주의하세요.",
    },
    {
      q: "비대면 진료 앱도 정부 규제를 받나요?",
      a: "받습니다. 개정 의료법에 따라 비대면 진료 중개 플랫폼은 신고제와 인증제를 적용받고 의료광고 사전심의 대상에 포함됩니다. 플랫폼은 의료적 판단에 영향을 주는 행위를 할 수 없고 개인정보 보호 조치를 지켜야 합니다.",
    },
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
  title: "DeepL vs 파파고 비교 — 무료 한도·문서 번역·요금·지원 언어·개인정보 차이 (2026년 12월)",
  metaTitle: "DeepL vs 파파고 비교 — 무료 한도·문서 번역·요금 차이",
  shortTitle: "DeepL vs 파파고",
  oneLiner: "무료로 문서·이미지를 많이 번역하거나 한글(HWPX) 파일, 여행 회화가 필요하면 파파고, 100개가 넘는 언어나 다양한 파일 형식, 유료 업무용 번역이 필요하면 DeepL이 맞습니다.",
  headline: "어느 쪽이 더 정확한지는 문장마다 다르므로, 중요한 문장은 두 번역기에 모두 넣어 보고 뜻이 다르게 나온 부분만 원문과 대조하세요.",
  description:
    "DeepL과 파파고를 공식 요금표·도움말 기준으로 비교했습니다. 무료 한도(DeepL 월 5만 자·파일 월 1개, 파파고 문서 월 20개·이미지 월 30회), 문서 형식(파파고만 HWPX), 지원 언어(DeepL 110개 이상, 파파고 14개), 유료 요금(DeepL Individual 연간 결제 시 월 €7.49, 파파고 플러스 Basic 월 13,000원), 무료 사용 시 데이터 학습 정책까지 정리했습니다.",
  longIntro: [
    "DeepL은 독일 DeepL SE가, 파파고는 네이버가 운영하는 번역기입니다. 둘 다 무료로 쓸 수 있지만 무료로 주는 범위가 다릅니다. DeepL 무료 버전은 텍스트 월 5만 자, 파일 번역 월 1개(최대 5MB)이고 번역된 파일은 편집할 수 없습니다. 파파고는 로그인하면 문서 번역 월 20개(2만 자·20MB 이하), 이미지 번역 월 30회, 음성 파일 번역 월 30분을 무료로 줍니다. 텍스트는 로그인하지 않아도 한 번에 3,000자까지 번역됩니다.",
    "지원 범위도 차이가 큽니다. DeepL 도움말의 언어 목록에는 2026년 12월 기준 114개 언어가 올라 있고, Word·PowerPoint·PDF 외에 HTML·자막(SRT)·XLIFF 같은 형식도 유료 플랜에서 번역합니다. 파파고는 14개 언어(힌디어·포르투갈어는 영어와만)를 지원하지만, 한국 공문서에 많이 쓰는 한글(HWPX) 파일을 번역하고 대화 번역·오프라인 번역 같은 여행용 기능을 앱에서 무료로 제공합니다.",
    "회사 자료를 넣을 때는 무료 버전을 조심해야 합니다. DeepL 무료 서비스 약관은 올린 내용을 일정 기간 신경망 학습·개선에 쓸 수 있다고 밝히고, 기밀·개인정보가 담긴 내용을 무료 서비스에 넣지 말라고 정하고 있습니다. 유료 플랜은 DeepL은 '데이터 훈련에 사용되지 않음', 파파고 플러스는 '번역 데이터를 서버에 저장하지 않고 즉시 파기'를 내세웁니다. 업무 자료가 많다면 유료 플랜이나 회사 보안 지침부터 확인하세요.",
  ],
  a: {
    name: "DeepL",
    blurb: "독일 DeepL SE의 번역기. 110개가 넘는 언어, 다양한 파일 형식, 업무용 유료 플랜.",
    iconUrl: fav("deepl.com"),
    emoji: "🌐",
    pickRef: { category: "ai", hub: "deepl" },
    recommendedFor: [
      "영어 외에 유럽·동남아·아프리카 언어 등 다양한 언어를 번역하는 사람",
      "HTML·자막(SRT)·XLIFF 같은 파일을 번역해야 하는 실무자",
      "업무 문서를 매달 많이 번역해 유료 플랜이 필요한 사람",
      "Word·Google Workspace·브라우저 확장 등 다른 도구 안에서 번역하려는 사람",
    ],
    pros: [
      "도움말 언어 목록 기준 114개 언어 (2026년 12월 확인)",
      "유료 플랜은 HTML·SRT·XLIFF·Excel 등 파일 형식이 다양함",
      "유료 플랜은 번역 내용을 데이터 훈련에 쓰지 않는다고 명시, SOC 2 Type 2·ISO 27001 표기",
      "모바일 앱 카메라 이미지 번역, PNG·JPG 이미지 파일 번역 (계정 필요)",
      "유료 플랜에 실시간 음성 번역 DeepL Voice 30분 제공",
    ],
    cons: [
      "무료는 텍스트 월 5만 자, 파일 월 1개(5MB)로 적고 번역 파일 편집 불가",
      "무료 서비스에 올린 내용은 학습에 쓰일 수 있고, 기밀·개인정보 입력 금지 (약관)",
      "한글(HWP·HWPX) 파일은 지원 형식 목록에 없음",
      "요금이 유로·달러 기준이라 환율에 따라 원화 부담이 달라짐",
    ],
  },
  b: {
    name: "파파고",
    blurb: "네이버 번역기. 무료 문서·이미지 번역, 한글(HWPX) 파일, 대화·오프라인 번역.",
    iconUrl: fav("papago.naver.com"),
    emoji: "🦜",
    pickRef: { category: "ai", hub: "papago" },
    recommendedFor: [
      "PDF·한글(HWPX)·Word 문서를 무료로 자주 번역하는 학생·직장인",
      "해외여행에서 대화·음성·카메라 번역이 필요한 사람",
      "일본·중국 여행처럼 데이터가 불안한 곳에서 오프라인 번역이 필요한 사람",
      "강의·회의 녹음 파일을 번역하고 요약까지 해 보려는 사람",
    ],
    pros: [
      "로그인하면 문서 월 20개·이미지 월 30회·음성 파일 월 30분 무료",
      "한글(HWPX) 파일 번역 지원",
      "앱 대화 번역·음성 번역 무료, 한·영·일·중 오프라인 번역",
      "원화 요금 (파파고 플러스 Basic 월 13,000원), 1개월 무료 체험",
      "파파고 플러스는 번역 데이터를 서버에 저장하지 않고 즉시 파기",
    ],
    cons: [
      "지원 언어 14개 (힌디어·포르투갈어는 영어와만)",
      "무료 문서 번역은 한국어 ↔ 영어·일본어·중국어만, 다른 언어는 플러스 전용",
      "무료 용어집은 1개, 용어 10개까지",
      "파파고 웹의 웹사이트 번역은 종료 (웨일 브라우저 번역으로 대체)",
    ],
  },
  scores: [
    {
      label: "지원 언어 수",
      aScore: 10,
      bScore: 5,
      note: "DeepL 도움말 언어 목록 114개, 파파고 텍스트 번역 14개(힌디어·포르투갈어는 영어와만) — 2026년 12월 확인",
    },
    {
      label: "무료 문서·이미지 번역량",
      aScore: 4,
      bScore: 9,
      note: "DeepL 무료는 파일 월 1개(5MB)·편집 불가, 파파고는 로그인 시 문서 월 20개·이미지 월 30회",
    },
    {
      label: "파일 형식 폭",
      aScore: 9,
      bScore: 6,
      note: "DeepL 유료는 Word·PPT·Excel·PDF·HTML·SRT·XLIFF 등, 파파고는 PDF·HWPX·DOCX·PPTX·XLSX (한글 HWPX는 파파고만)",
    },
    {
      label: "여행·대화 (모바일)",
      aScore: 5,
      bScore: 9,
      note: "파파고 앱은 대화 번역·음성 번역 무료, 한·영·일·중 오프라인 텍스트·음성 번역. DeepL 앱은 카메라·받아쓰기 번역, 실시간 음성 번역(Voice)은 유료 플랜",
    },
    {
      label: "업무용 유료 플랜 데이터 보호",
      aScore: 9,
      bScore: 9,
      note: "DeepL 유료는 데이터 훈련 미사용·SOC 2 Type 2·ISO 27001 표기, 파파고 플러스는 번역 데이터 서버 미저장·즉시 파기 표기",
    },
  ],
  pricing: [
    {
      plan: "무료",
      aPrice: "텍스트 월 5만 자, 파일 월 1개 (5MB)",
      bPrice: "텍스트 1회 3,000자(비로그인), 문서 월 20개·이미지 월 30회 (로그인)",
      note: "2026년 12월 공식 요금표·도움말 확인 기준. 파파고 로그인 시 텍스트 길이 한도는 공식 안내에 숫자가 없습니다.",
    },
    {
      plan: "개인 유료",
      aPrice: "Individual 월 €8.99, 연간 결제 시 월 €7.49 (월 30만 자, 파일 월 3개)",
      bPrice: "플러스 Basic 월 13,000원, 연간 132,000원 (텍스트 무제한, 문서 월 30개, 이미지 월 100개)",
      note: "DeepL 가격은 독일(유로·부가세 포함) 표시 기준이며, 한국은 달러 결제로 설정되어 있어 실제 청구 금액은 요금 페이지에서 확인하세요.",
    },
    {
      plan: "팀",
      aPrice: "Team 사용자당 월 €29.99, 연간 결제 시 월 €24.99 (월 100만 자)",
      bPrice: "플러스 Standard 1인 월 40,000원, 연간 408,000원 (문서 월 70개, 팀 최대 100명)",
    },
    {
      plan: "대용량",
      aPrice: "Business 사용자당 월 €59.99, 연간 결제 시 월 €49.99 (글자 수 무제한·공정사용정책)",
      bPrice: "플러스 Advanced 1인 월 75,000원, 연간 762,000원 (문서 월 150개, 이미지 월 1,000개)",
    },
  ],
  scenarios: [
    {
      scenario: "대학 과제로 영어 논문 PDF 여러 편을 무료로 번역해야 한다",
      winner: "b",
      reason: "파파고는 로그인하면 문서 월 20개(2만 자·20MB 이하)를 무료로 번역합니다. DeepL 무료는 파일 월 1개입니다. 2만 자가 넘는 논문은 나눠서 올려야 합니다.",
    },
    {
      scenario: "관공서·학교에서 받은 한글(HWPX) 파일을 영어로 바꿔야 한다",
      winner: "b",
      reason: "파파고 문서 번역은 HWPX를 지원하고, DeepL 지원 형식 목록에는 한글 파일이 없습니다.",
    },
    {
      scenario: "일본 여행 중 식당에서 직원과 대화하고 메뉴판을 읽어야 한다",
      winner: "b",
      reason: "파파고 앱은 대화 번역·카메라 번역을 무료로 제공하고, 한·영·일·중은 오프라인 언어팩도 있습니다.",
    },
    {
      scenario: "폴란드어·스와힐리어처럼 파파고에 없는 언어를 번역해야 한다",
      winner: "a",
      reason: "DeepL 언어 목록에는 114개 언어가 있어 파파고 14개 언어에 없는 언어도 번역할 수 있습니다.",
    },
    {
      scenario: "영상 자막(SRT)이나 웹 문서(HTML) 파일을 통째로 번역해야 한다",
      winner: "a",
      reason: "DeepL 유료 플랜은 SRT·HTML·XLIFF 등 파일을 번역합니다. 파파고 문서 번역은 PDF·HWPX·DOCX·PPTX·XLSX만 받습니다.",
    },
    {
      scenario: "계약서나 영문 이메일 문장이 자연스러운지 확인하고 싶다",
      winner: "both",
      reason: "어느 쪽이 더 정확하다는 공식 비교 자료는 없습니다. 두 번역기 결과가 다른 문장만 골라 원문과 대조하고, 중요한 문서는 사람 검토를 거치세요. 기밀 문서는 무료 버전에 넣지 마세요.",
    },
  ],
  detailTable: [
    { label: "운영사", aValue: "DeepL SE (독일)", bValue: "네이버 (한국)" },
    { label: "지원 언어", aValue: "114개 (도움말 목록)", bValue: "14개 (힌디어·포르투갈어는 영어와만)", bigger: "a" },
    { label: "무료 텍스트", aValue: "월 5만 자", bValue: "비로그인 1회 3,000자, 로그인 시 더 긴 텍스트" },
    { label: "무료 문서 번역", aValue: "월 1개, 5MB, 편집 불가", bValue: "월 20개, 2만 자·20MB, 결과 7일 보관", bigger: "b" },
    { label: "한글(HWPX) 파일", aValue: "지원 안 함", bValue: "지원", bigger: "b" },
    { label: "무료 이미지 번역", aValue: "앱 카메라·이미지 파일 (계정 필요)", bValue: "웹 월 30회 (로그인), 앱 카메라" },
    { label: "음성·대화", aValue: "앱 받아쓰기, 실시간 음성(Voice)은 유료", bValue: "음성·대화 번역 무료, 음성 파일 월 30분", bigger: "b" },
    { label: "오프라인 번역", aValue: "공식 안내에서 확인 안 됨", bValue: "한·영·일·중 텍스트·음성 (앱)", bigger: "b" },
    { label: "무료 사용 시 데이터", aValue: "학습에 쓰일 수 있음, 기밀·개인정보 입력 금지 (약관)", bValue: "'품질 개선 동의' 별도 메뉴" },
    { label: "개인 유료 최저가", aValue: "연간 결제 시 월 €7.49", bValue: "연간 결제 시 월 11,000원" },
  ],
  faq: [
    {
      q: "DeepL이랑 파파고 무료로 얼마나 쓸 수 있나요?",
      a: "DeepL 무료 버전은 텍스트 월 5만 자, 파일 번역 월 1개(5MB)입니다. 파파고는 텍스트를 로그인 없이 한 번에 3,000자까지 번역하고, 로그인하면 더 긴 텍스트와 문서 월 20개·이미지 월 30회·음성 파일 월 30분을 무료로 씁니다. 2026년 12월 공식 요금표·도움말 기준입니다.",
    },
    {
      q: "PDF나 한글 파일 번역은 어디가 좋나요?",
      a: "한글(HWPX) 파일은 파파고만 됩니다. PDF·Word·PowerPoint는 둘 다 되지만 무료로는 파파고가 월 20개, DeepL이 월 1개라 파파고가 넉넉합니다. 단, 파파고 무료 문서 번역은 한국어와 영어·일본어·중국어 사이만 되고, 문서 안 이미지 속 글자와 암호 걸린 문서는 번역하지 않습니다.",
    },
    {
      q: "DeepL이랑 파파고 중 어디가 더 정확한가요?",
      a: "어느 쪽이 더 정확하다고 단정할 공식 비교 자료는 확인하지 못했습니다. 문장 성격에 따라 결과가 달라지므로, 중요한 문장은 두 번역기에 모두 넣어 보고 뜻이 다르게 나온 부분만 원문과 대조하는 방법이 실용적입니다. 고유명사·전문용어는 두 서비스 모두 용어집 기능으로 고정할 수 있습니다.",
    },
    {
      q: "회사 자료를 번역기에 넣어도 되나요?",
      a: "무료 버전에는 넣지 않는 것이 안전합니다. DeepL 무료 서비스 약관은 올린 내용을 일정 기간 학습에 쓸 수 있다고 하고 기밀·개인정보 입력을 금지합니다. DeepL 유료 플랜은 데이터 훈련에 쓰지 않고, 파파고 플러스는 번역 데이터를 서버에 저장하지 않고 즉시 파기한다고 밝힙니다. 회사 보안 지침도 함께 확인하세요.",
    },
    {
      q: "DeepL 유료랑 파파고 플러스 요금은 얼마인가요?",
      a: "DeepL Individual은 월 €8.99, 연간 결제 시 월 €7.49(독일 표시 기준)이고 월 30만 자·파일 월 3개입니다. 파파고 플러스 Basic은 월 13,000원, 연간 132,000원이고 텍스트 무제한·문서 월 30개·이미지 월 100개입니다. 두 서비스 모두 개인용 유료 플랜에 무료 체험이 있습니다.",
    },
    {
      q: "지원 언어는 몇 개인가요?",
      a: "DeepL 도움말 언어 목록에는 2026년 12월 기준 114개 언어가 있습니다. 다만 용어집·격식체 선택 같은 기능은 일부 언어만 됩니다. 파파고는 한국어·영어·일본어·중국어(간체·번체)·베트남어·태국어·인도네시아어·러시아어·독일어·프랑스어·스페인어·이탈리아어·아랍어 14개이고, 힌디어·포르투갈어는 영어와만 번역됩니다.",
    },
    {
      q: "해외여행 갈 때는 어느 앱이 좋나요?",
      a: "여행 회화가 목적이면 파파고 앱이 맞습니다. 대화 번역·음성 번역을 무료로 쓰고, 한·영·일·중은 오프라인 언어팩을 받아 두면 인터넷 없이 텍스트·음성 번역이 됩니다. 파파고에 없는 언어를 쓰는 나라라면 DeepL 앱의 카메라·받아쓰기 번역을 함께 쓰세요.",
    },
    {
      q: "웹페이지 전체 번역은 어떻게 하나요?",
      a: "파파고 웹의 웹사이트 번역 기능은 종료됐고, 네이버는 파파고 번역이 들어간 웨일 브라우저 번역 기능을 안내합니다. DeepL은 브라우저 확장 프로그램으로 웹페이지를 번역하며, 요금표에는 전체 페이지 번역이 기능으로 올라 있습니다.",
    },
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
