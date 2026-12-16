"""첫 화면 HTML(표준 입력)에서 사이트 아이콘 주소를 찾아 한 줄에 하나씩 출력한다.

운영 점검 '로고받기' 단계에서 쓴다 (.github/workflows/ops-check.yml).
순서: apple-touch-icon → 큰 icon → og:image → 표준 경로(/apple-touch-icon.png, /favicon.ico).
사용: python3 icon-links.py <페이지 주소> < page.html
"""

import sys
from html.parser import HTMLParser
from urllib.parse import urljoin


class IconParser(HTMLParser):
    def __init__(self) -> None:
        super().__init__()
        self.touch: list[str] = []
        self.icons: list[tuple[int, str]] = []  # (크기, 주소)
        self.og: list[str] = []

    def handle_starttag(self, tag, attrs):
        a = {k.lower(): (v or "") for k, v in attrs}
        if tag == "link" and a.get("href"):
            rel = a.get("rel", "").lower()
            if "apple-touch-icon" in rel:
                self.touch.append(a["href"])
            elif "icon" in rel:
                size = a.get("sizes", "").lower().split("x")[0]
                self.icons.append((int(size) if size.isdigit() else 0, a["href"]))
        elif tag == "meta" and a.get("property", a.get("name", "")).lower() == "og:image" and a.get("content"):
            self.og.append(a["content"])


def icon_links(page_url: str, html: str) -> list[str]:
    p = IconParser()
    p.feed(html)
    found = p.touch + [h for _, h in sorted(p.icons, reverse=True)] + p.og + ["/apple-touch-icon.png", "/favicon.ico"]
    out: list[str] = []
    for h in found:
        u = urljoin(page_url, h.strip())
        if u.startswith("https://") and u not in out:
            out.append(u)
    return out


if __name__ == "__main__":
    for link in icon_links(sys.argv[1], sys.stdin.read()):
        print(link)
