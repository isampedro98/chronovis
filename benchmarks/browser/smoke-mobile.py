"""Against the running Next demo; set CHRONOVIS_DEMO_URL for a Pages prefix."""
import os
from playwright.sync_api import sync_playwright, expect

base = os.environ.get("CHRONOVIS_DEMO_URL", "http://127.0.0.1:3000").rstrip("/")
with sync_playwright() as p:
    options = {"headless": True}
    if os.environ.get("CHROMIUM_EXECUTABLE"):
        options.update(executable_path=os.environ["CHROMIUM_EXECUTABLE"],
                       args=["--no-sandbox", "--disable-dev-shm-usage", "--no-zygote", "--single-process"])
    browser = p.chromium.launch(**options)
    page = browser.new_page(locale="es-AR", viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(base + "/")
    expect(page.locator(".vis-timeline").first).to_be_visible(timeout=20000)
    block = page.locator(".chronovis-block").first
    slider = block.locator(".chronovis-canvas-pan input")
    expect(slider).to_be_visible()
    slider.scroll_into_view_if_needed()
    assert slider.bounding_box()["height"] >= 44
    canvas = block.locator(".chronovis-block__canvas-scroll")
    dates = block.locator(".chronovis-window-date").inner_text()
    slider.focus()
    page.keyboard.press("End")
    page.wait_for_function("el => el.scrollLeft >= el.scrollWidth - el.clientWidth - 2", arg=canvas.element_handle())
    expect(slider).to_have_value("1000")
    expect(block.locator(".chronovis-window-date")).to_have_text(dates)
    canvas.evaluate("(el) => { el.scrollLeft = 0; }")
    expect(slider).to_have_value("0")
    box = slider.bounding_box()
    page.touchscreen.tap(box["x"] + box["width"] * .7, box["y"] + box["height"] / 2)
    page.wait_for_function("el => el.scrollLeft > 0", arg=canvas.element_handle())
    expect(block.locator(".chronovis-window-date")).to_have_text(dates)
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 1")
    page.get_by_role("link", name="Playground →").click()
    expect(page.get_by_role("heading", name="Construí tu timeline.")).to_be_visible()
    expect(page.locator(".vis-timeline")).to_have_count(1)
    page.once("dialog", lambda dialog: dialog.accept())
    page.get_by_label("Proyecto").select_option("research")
    expect(page.locator(".chronovis-block__eyebrow")).to_have_text("Research project")
    page.get_by_label("Tema").select_option("dark")
    expect(page.locator(".chronovis-comparative")).to_have_attribute("data-chronovis-theme", "dark")
    page.get_by_role("combobox", name="Idioma de la timeline").select_option("es-AR")
    expect(page.get_by_role("button", name="Acercar")).to_be_visible()
    page.get_by_label("Barras").select_option("0")
    expect(page.locator(".chronovis-comparative")).to_have_attribute("style", "--chronovis-bar-radius: 0px;")
    page.get_by_label("Mostrar leyenda").uncheck()
    expect(page.locator(".chronovis-legend")).to_have_count(0)
    expect(page.locator(".playground-code pre")).to_contain_text('theme="dark"')
    expect(page.locator(".playground-code pre")).to_contain_text("Research project")
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 1")
    page.set_viewport_size({"width": 1440, "height": 900})
    expect(page.locator(".chronovis-canvas-pan")).to_have_count(0)
    assert not errors, errors
    print("Mobile canvas slider, native scroll, touch, dates, playground controls and desktop resize passed.")
    browser.close()
