// IndexNow: 새 글 주소를 검색엔진에 즉시 알린다 (무료).
// 지원: 네이버(2023-07~), Bing, Yandex 등. 구글은 미지원(구글은 sitemap 으로 수집).
// 키 확인 파일: public/{INDEXNOW_KEY}.txt (내용 = 키). 키는 공개돼도 되는 값.

export const INDEXNOW_KEY = "4355a6536dc6aa94cc8f8bfb3433f65c";
const HOST = "www.eloan.kr";
const ENDPOINTS = ["https://searchadvisor.naver.com/indexnow", "https://api.indexnow.org/IndexNow"];

export type IndexNowResult = { endpoint: string; status: number | string };

// 글 동기화 뒤 알릴 주소: 새로 공개한 글 + 내용이 바뀐 글(내림 포함 — IndexNow 는 삭제도 알리는 용도) + 새 글이 있으면 목록 페이지.
// 12/18: 새 글만 알리고 결과를 버리고 있었는데, 네이버에 글 페이지가 한 편도 없어서(쇼핑·생활정보·블로그 0/101) 고친 글도 알리고 결과를 남긴다.
export function postPathsToPing(sectionPath: string, newlyPublished: readonly string[], changed: readonly string[]): string[] {
  const posts = [...new Set([...newlyPublished, ...changed])].map((slug) => `${sectionPath}/${slug}`);
  return posts.length && newlyPublished.length ? [...posts, sectionPath] : posts;
}

// 기록용 한 줄: "네이버 200 · indexnow.org 202" (200·202 = 접수, 그 밖은 거절·오류)
export function indexNowLine(results: readonly IndexNowResult[]): string {
  return results.map((r) => `${r.endpoint.includes("naver") ? "네이버" : "indexnow.org"} ${r.status}`).join(" · ");
}

export async function pingIndexNow(paths: string[]): Promise<IndexNowResult[]> {
  const urlList = paths.map((p) => `https://${HOST}${p}`);
  const body = JSON.stringify({
    host: HOST,
    key: INDEXNOW_KEY,
    keyLocation: `https://${HOST}/${INDEXNOW_KEY}.txt`,
    urlList,
  });
  return Promise.all(
    ENDPOINTS.map(async (endpoint) => {
      try {
        const res = await fetch(endpoint, {
          method: "POST",
          headers: { "content-type": "application/json; charset=utf-8" },
          body,
        });
        return { endpoint, status: res.status };
      } catch (e) {
        return { endpoint, status: e instanceof Error ? e.message : "error" };
      }
    }),
  );
}
