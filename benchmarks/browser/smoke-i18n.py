"""Test the bilingual static demo, persisted language and untouched user drafts."""
import os
from playwright.sync_api import sync_playwright, expect

base = os.environ.get("CHRONOVIS_DEMO_URL", "http://127.0.0.1:3000").rstrip("/")
with sync_playwright() as p:
    options = {"headless": True}
    if os.environ.get("CHROMIUM_EXECUTABLE"):
        options.update(executable_path=os.environ["CHROMIUM_EXECUTABLE"],
                       args=["--no-sandbox", "--disable-dev-shm-usage", "--no-zygote", "--single-process"])
    browser = p.chromium.launch(**options)
    try:
        page = browser.new_page(locale="en-US", viewport={"width": 1440, "height": 900})
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.goto(base + "/")
        expect(page.get_by_role("heading", name="War and technology")).to_be_visible()
        expect(page.locator("html")).to_have_attribute("lang", "en")
        expect(page.locator(".chronovis-block__eyebrow").first).to_contain_text("World wars")
        page.get_by_role("button", name="List", exact=True).click()
        expect(page.locator(".chronovis-event-list")).to_contain_text("First World War")
        page.get_by_role("combobox", name="Site language").select_option("es-AR")
        expect(page.get_by_role("heading", name="Guerra y tecnología")).to_be_visible()
        expect(page.locator("html")).to_have_attribute("lang", "es-AR")
        expect(page.locator(".chronovis-event-list")).to_contain_text("Primera Guerra Mundial")
        page.reload()
        expect(page.locator("html")).to_have_attribute("lang", "es-AR")
        page.get_by_role("link", name="Playground →").click()
        expect(page.get_by_role("heading", name="Construí tu timeline.")).to_be_visible()
        expect(page.get_by_role("heading", name="Nuevo evento")).to_be_visible()
        page.get_by_label("Título", exact=True).fill("My untouched draft")
        page.get_by_role("combobox", name="Idioma del sitio").select_option("en")
        expect(page.get_by_role("heading", name="Build your timeline.")).to_be_visible()
        expect(page.get_by_label("Title", exact=True)).to_have_value("My untouched draft")
        page.get_by_role("combobox", name="Timeline language").select_option("es-AR")
        expect(page.get_by_role("button", name="Acercar")).to_be_visible()
        page.once("dialog", lambda dialog: dialog.accept())
        page.get_by_role("button", name="JSON / CSV").click()
        expect(page.get_by_label("Content JSON")).to_be_visible()
        page.get_by_label("Content JSON").fill("{")
        page.get_by_role("button", name="Apply data").click()
        expect(page.get_by_label("Validation errors")).to_be_visible()
        page.get_by_role("combobox", name="Site language").select_option("es-AR")
        expect(page.get_by_label("Contenido JSON")).to_have_value("{")
        expect(page.get_by_label("Errores de validación")).to_be_visible()
        page.set_viewport_size({"width": 390, "height": 844})
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 1")
        assert not errors, errors
        print("Bilingual atlas, persistence, playground draft safety, localized diagnostics and mobile width passed.")
    finally:
        browser.close()
