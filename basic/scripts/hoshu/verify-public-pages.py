from __future__ import annotations

import csv
import os
from pathlib import Path
from urllib.parse import parse_qs, urlparse

from playwright.sync_api import sync_playwright


ROOT = Path(__file__).resolve().parents[2]
DATA = ROOT.parent / "data_copy" / "marumie_hoshu_v1" / "data"
SCREENSHOTS = ROOT.parent / "reports" / "screenshots"
BASE_URL = os.environ.get("MARUMIE_BASE_URL", "http://127.0.0.1:3000")
NOTICE = "非公式サイトです。日本保守党およびチームみらいとは関係ありません。"
EXCLUDED_NAMES = ("石濱哲信", "山下卓人", "松下幸治")
CREATOR_HREFS = (
    "https://x.com/0_zero_new",
    "https://www.instagram.com/0_zero_new/",
    "https://www.youtube.com/channel/UCucBdtRA4t-2tQH5o2_HATw",
    "https://hoshu-kokkai.pages.dev/",
    "https://github.com/team-mirai/marumie",
    "https://github.com/theeternal353/hoshu-marumie",
)
SHARE_SUFFIX = "日本保守党 まる見え政治資金（非公式）【公開情報限定Ver.】"


def yen(value: str) -> str:
    return f"{int(value):,}円"


def verify_share(page, route: str) -> None:
    assert page.get_by_role("button", name="Xで共有（新しいタブで開く）").count() == 1, f"{route}: X share button missing"
    for href in CREATOR_HREFS:
        assert page.locator(f'a[href="{href}"]').count() > 0, f"{route}: required footer link missing: {href}"

    canonical = page.locator('link[rel="canonical"]').get_attribute("href")
    og_url = page.locator('meta[property="og:url"]').get_attribute("content")
    og_image = page.locator('meta[property="og:image"]').get_attribute("content")
    twitter_image = page.locator('meta[name="twitter:image"]').get_attribute("content")
    assert canonical == og_url, f"{route}: canonical and og:url differ"
    for value in (canonical, og_url, og_image, twitter_image):
        assert value and urlparse(value).scheme in ("http", "https") and urlparse(value).netloc, f"{route}: metadata URL is not absolute"
    assert og_image == twitter_image, f"{route}: OGP and Twitter image URLs differ"
    assert og_image.endswith("/social/og-hoshu.png"), f"{route}: unexpected card image"
    assert page.locator('meta[name="twitter:card"]').get_attribute("content") == "summary_large_image"

    page.evaluate("window.__shareIntent = null; window.open = (url) => { window.__shareIntent = url; return null; }")
    page.get_by_role("button", name="Xで共有（新しいタブで開く）").click()
    intent = page.evaluate("window.__shareIntent")
    parsed = urlparse(intent)
    query = parse_qs(parsed.query)
    heading = page.locator("main h1").inner_text().strip()
    assert parsed.scheme == "https" and parsed.netloc == "x.com" and parsed.path == "/intent/post", f"{route}: invalid X intent URL"
    assert query.get("text") == [f"{heading}｜{SHARE_SUFFIX}"], f"{route}: share text is wrong"
    assert query.get("url") == [canonical], f"{route}: share URL is not canonical"
    assert "hashtags" not in query and "#" not in query.get("text", [""])[0], f"{route}: share text must not include a hashtag"


def verify_page(page, slug: str, year: int):
    response = page.goto(f"{BASE_URL}/o/{slug}/{year}", wait_until="domcontentloaded", timeout=120_000)
    assert response is not None and response.status == 200, f"{slug}/{year}: HTTP {response.status if response else 'none'}"
    text = page.locator("body").inner_text()
    assert NOTICE in text, f"{slug}/{year}: shared notice missing"
    for name in EXCLUDED_NAMES:
        assert name not in text, f"{slug}/{year}: excluded name appears: {name}"
    verify_share(page, f"/o/{slug}/{year}")
    return text


def main():
    SCREENSHOTS.mkdir(parents=True, exist_ok=True)
    with (DATA / "expected_totals_v1.csv").open(encoding="utf-8-sig", newline="") as f:
        expected = list(csv.DictReader(f))
    assert len(expected) == 20, f"expected 20 totals, got {len(expected)}"

    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page(viewport={"width": 1440, "height": 1000}, device_scale_factor=1)
        for row in expected:
            text = verify_page(page, row["slug"], int(row["year"]))
            for column in ("income_total", "expenditure", "carried_out"):
                amount = yen(row[column])
                assert amount in text, f"{row['slug']}/{row['year']}: missing {column}={amount}"

        screenshots = [
            ("top", "/"),
            ("honbu-2025", "/o/hoshu-honbu/2025"),
            ("nagoya-2024", "/o/hoshu-nagoya/2024"),
            ("tokyo8-2025", "/o/hoshu-tokyo8/2025"),
            ("hokkaido-2025", "/o/hoshu-hokkaido/2025"),
            ("data-about", "/about"),
        ]
        for name, route in screenshots:
            response = page.goto(BASE_URL + route, wait_until="domcontentloaded", timeout=120_000)
            assert response is not None and response.status == 200, f"{route}: page did not load"
            text = page.locator("body").inner_text()
            assert NOTICE in text, f"{route}: shared notice missing"
            for excluded in EXCLUDED_NAMES:
                assert excluded not in text, f"{route}: excluded name appears: {excluded}"
            verify_share(page, route)
            if name == "hokkaido-2025":
                assert "未取得（届出はあるが、公表分に報告書が見当たらない）" in text
            page.screenshot(path=str(SCREENSHOTS / f"{name}.png"), full_page=True)

        for route in ("/privacy", "/terms"):
            response = page.goto(BASE_URL + route, wait_until="domcontentloaded", timeout=120_000)
            assert response is not None and response.status == 200, f"{route}: page did not load"
            verify_share(page, route)

        response = page.goto(f"{BASE_URL}/o/hoshu-honbu/2026", wait_until="domcontentloaded", timeout=120_000)
        assert response is not None and response.status == 200
        unpublished_text = page.locator("body").inner_text()
        assert "未公表（公表時期になっていない）" in unpublished_text
        assert "この年の収支報告書は未公表です。" in unpublished_text
        assert "収入総額" not in unpublished_text and "支出総額" not in unpublished_text
        browser.close()

    print(f"OK: {len(expected)} totals match; disclaimer, exclusions, creator links, X sharing, and absolute OGP metadata pass; 6 screenshots saved to {SCREENSHOTS}")


if __name__ == "__main__":
    main()
