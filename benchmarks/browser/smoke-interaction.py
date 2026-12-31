"""Verify keyboard, category/period filters and empty state in the packed Vite fixture."""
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
        page.goto(f"{base}/?n=12")
        expect(page.locator(".vis-item[role=button]").first).to_be_visible(timeout=20000)
        target = page.locator(".vis-item[role=button]").first
        target.focus()
        page.keyboard.press("Enter")
        expect(page.locator("dialog[open]")).to_be_visible()
        page.keyboard.press("Escape")
        expect(page.locator("dialog[open]")).to_have_count(0)
        page.get_by_role("button", name="List", exact=True).click()
        page.get_by_role("combobox", name="Category").select_option("research")
        expect(page.locator(".chronovis-event-list li")).to_have_count(4)
        page.get_by_role("combobox", name="Period").select_option("sample")
        expect(page.locator(".chronovis-event-list li")).to_have_count(4)
        page.get_by_role("searchbox").fill("does-not-exist")
        expect(page.locator(".chronovis-empty")).to_be_visible()
        page.get_by_role("button", name="Clear filters").click()
        expect(page.locator(".chronovis-event-list li")).to_have_count(12)
        assert not errors, errors
        print("Keyboard, category/period and empty state passed.")
    finally:
        browser.close()
