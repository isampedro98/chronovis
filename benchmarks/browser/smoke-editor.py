"""Test local JSON/CSV import, validation, exports and mobile editor layout."""
import json, os
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

base = os.environ.get("CHRONOVIS_DEMO_URL", "http://127.0.0.1:3000").rstrip("/")
with sync_playwright() as p:
    options = {"headless": True}
    if os.environ.get("CHROMIUM_EXECUTABLE"):
        options.update(executable_path=os.environ["CHROMIUM_EXECUTABLE"],
                       args=["--no-sandbox", "--disable-dev-shm-usage", "--no-zygote", "--single-process"])
    browser = p.chromium.launch(**options)
    page = browser.new_page(locale="es-AR", viewport={"width": 1440, "height": 900}, accept_downloads=True)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(base + "/playground")
    expect(page.locator(".vis-timeline")).to_have_count(1, timeout=20000)
    page.get_by_role("button", name="JSON / CSV").click()
    draft = page.get_by_label("Contenido JSON")
    original = draft.input_value()
    draft.fill("{")
    page.get_by_role("button", name="Aplicar datos").click()
    expect(page.get_by_label("Errores de validación")).to_contain_text("Invalid JSON")
    expect(page.locator(".chronovis-block__eyebrow")).to_have_text("Product roadmap")
    page.get_by_role("button", name="Descartar cambios").click()
    expect(draft).to_have_value(original)

    csv = b'id,title,start,end,group,category,summary\r\n1,"First, event",2026-01-01,,Work,Milestone,Start\r\n2,Second event,2026-02-01,2026-08-01,Work,Milestone,Finish\r\n'
    page.locator('input[type="file"]').set_input_files({"name":"custom.csv","mimeType":"text/csv","buffer":csv})
    expect(page.get_by_label("Contenido CSV")).to_have_value(csv.decode().replace("\r\n", "\n"))
    page.get_by_role("button", name="Aplicar datos").click()
    expect(page.locator(".playground-preview-heading")).to_contain_text("2 eventos")
    expect(page.locator(".chronovis-block__eyebrow")).to_have_text("Imported timeline")
    page.get_by_role("button", name="List", exact=True).click()
    expect(page.locator(".chronovis-event-list li")).to_have_count(2)
    page.get_by_role("searchbox").fill("Second")
    expect(page.locator(".chronovis-event-list li")).to_have_count(1)
    page.locator(".chronovis-event-list button").click()
    expect(page.locator("dialog[open]")).to_contain_text("Second event")
    page.keyboard.press("Escape")

    with page.expect_download() as json_event:
        page.get_by_role("button", name="Descargar JSON").click()
    json_bytes = Path(json_event.value.path()).read_bytes()
    data = json.loads(json_bytes)
    assert len(data["events"]) == 2 and data["events"][0]["title"] == "First, event"
    with page.expect_download() as csv_event:
        page.get_by_role("button", name="Descargar CSV").click()
    csv_bytes = Path(csv_event.value.path()).read_bytes()
    assert b"record,id" in csv_bytes and b'"event"' in csv_bytes
    page.locator('input[type="file"]').set_input_files({"name":"roundtrip.csv","mimeType":"text/csv","buffer":csv_bytes})
    expect(page.locator(".playground-status")).to_contain_text("roundtrip.csv cargado")
    page.get_by_role("button", name="Aplicar datos").click()
    expect(page.locator(".playground-preview-heading")).to_contain_text("2 eventos")
    page.locator('input[type="file"]').set_input_files({"name":"roundtrip.json","mimeType":"application/json","buffer":json_bytes})
    expect(page.locator(".playground-status")).to_contain_text("roundtrip.json cargado")
    page.get_by_role("button", name="Aplicar datos").click()
    expect(page.get_by_label("Contenido JSON")).to_be_visible()
    assert json.loads(page.get_by_label("Contenido JSON").input_value()) == data

    # Validate imported source links and renderer text escaping.
    data["groups"][0]["content"] = '<b>Plain text</b>'
    data["sources"] = [{"id":"ref","title":"Reference","publisher":"Example","url":"https://example.org"}]
    data["events"][0]["sourceIds"] = ["ref"]
    data["events"][0]["relatedEventIds"] = [data["events"][1]["id"]]
    page.get_by_label("Contenido JSON").fill(json.dumps(data))
    page.get_by_role("button", name="Aplicar datos").click()
    expect(page.locator(".vis-labelset")).to_contain_text("<b>Plain text</b>")
    assert page.locator(".vis-labelset b").count() == 0
    page.get_by_role("button", name="List", exact=True).click()
    opener = page.locator(".chronovis-event-list button").first
    opener.click()
    expect(page.locator("dialog[open] a[href='https://example.org']")).to_have_count(1)
    expect(page.locator(".chronovis-modal-title")).to_be_focused()
    page.locator(".chronovis-modal-related-button").click()
    expect(page.locator(".chronovis-modal-title")).to_have_text("Second event")
    expect(page.locator(".chronovis-modal-title")).to_be_focused()
    page.keyboard.press("Escape")
    expect(opener).to_be_focused()
    page.set_viewport_size({"width":390,"height":844})
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 1")
    expect(page.get_by_label("Contenido JSON")).to_be_visible()
    assert not errors, errors
    print("Invalid draft, CSV/JSON import and download, roundtrip, source link, escaped group, search/details and mobile layout passed.")
    browser.close()
