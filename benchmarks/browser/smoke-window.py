"""Run against the packed beta.4 Vite fixture (see README)."""
import os
from playwright.sync_api import sync_playwright, expect

base = os.environ.get("CHRONOVIS_BENCH_URL", "http://127.0.0.1:4173")
with sync_playwright() as p:
    options = {"headless": True}
    if os.environ.get("CHROMIUM_EXECUTABLE"):
        options.update(executable_path=os.environ["CHROMIUM_EXECUTABLE"],
                       args=["--no-sandbox", "--disable-dev-shm-usage", "--no-zygote", "--single-process"])
    browser = p.chromium.launch(**options)
    try:
        page = browser.new_page(viewport={"width":1440,"height":1000})
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.goto(f"{base}/?n=10000")
        summary = page.locator("[data-chronovis-density=summary]")
        expect(summary).to_contain_text("10,000")
        expect(page.locator(".vis-timeline")).to_have_count(1, timeout=20000)
        expect(page.locator(".vis-item")).to_have_count(0)
        page.evaluate("window.timelineBefore=document.querySelector('.vis-timeline')")
        for _ in range(12):
            if summary.count() == 0:
                break
            labels = page.locator(".chronovis-window-date")
            before = labels.inner_text()
            page.get_by_role("button", name="Zoom in").click()
            expect(labels).not_to_have_text(before)
            page.wait_for_timeout(180)
        expect(summary).to_have_count(0)
        page.wait_for_selector(".vis-item", timeout=20000)
        assert page.evaluate("window.timelineBefore===document.querySelector('.vis-timeline')")
        page.get_by_role("button", name="Fit all").click()
        expect(summary).to_contain_text("10,000")
        summary.locator("button").click()
        expect(page.locator(".chronovis-event-list li")).to_have_count(100)
        expect(page.locator(".chronovis-list-pagination")).to_contain_text("1–100")
        page.get_by_role("button", name="Next").click()
        expect(page.locator(".chronovis-list-pagination")).to_contain_text("101–200")
        page.get_by_role("searchbox").fill("event-09999")
        expect(page.locator(".chronovis-event-list li")).to_have_count(1)
        expect(page.locator(".chronovis-event-list")).to_contain_text("event-09999")
        page.locator(".chronovis-event-list button").click()
        expect(page.locator("dialog[open]")).to_contain_text("event-09999")
        page.keyboard.press("Escape")
        expect(page.locator("dialog[open]")).to_have_count(0)
        assert not errors, errors
        print("10k overview, zoom, reset, pages, search and detail passed.")
    finally:
        browser.close()
