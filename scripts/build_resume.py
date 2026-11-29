"""Render resume/resume.html to public/Aman_Chhetri_Resume.pdf (the file the site's Resume button links to).

Usage:
    pip install playwright && python -m playwright install chromium
    python scripts/build_resume.py
"""

from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / "resume" / "resume.html"
TARGET = ROOT / "public" / "Aman_Chhetri_Resume.pdf"


def main() -> None:
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page()
        page.goto(SOURCE.as_uri())
        page.pdf(path=str(TARGET), format="A4", prefer_css_page_size=True, print_background=True)
        browser.close()
    print(f"Wrote {TARGET.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
