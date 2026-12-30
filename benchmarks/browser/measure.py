"""Optional local browser harness. Requires Python Playwright and Chromium."""
import json
import os
import statistics
from playwright.sync_api import sync_playwright, TimeoutError

BASE = os.environ.get("CHRONOVIS_BENCH_URL", "http://127.0.0.1:4173")
SAMPLES = int(os.environ.get("CHRONOVIS_BENCH_SAMPLES", "3"))
TIMEOUT = int(os.environ.get("CHRONOVIS_BENCH_TIMEOUT", "30000"))
SIZES = [int(x) for x in os.environ.get("CHRONOVIS_BENCH_SIZES", "100,1000,10000").split(",")]
VIEWS = os.environ.get("CHRONOVIS_BENCH_VIEWS", "list,timeline").split(",")

def two_frames(page):
    return page.evaluate("() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve(performance.now()))))")

with sync_playwright() as p:
    launch = {"headless": True}
    if os.environ.get("CHROMIUM_EXECUTABLE"):
        launch["executable_path"] = os.environ["CHROMIUM_EXECUTABLE"]
        launch["args"] = ["--no-sandbox", "--disable-dev-shm-usage", "--no-zygote", "--single-process"]
    for n in SIZES:
        for view in VIEWS:
            samples = []
            for _ in range(SAMPLES):
                # Independent browser per trial. A dense renderer can fail or time out.
                browser = p.chromium.launch(**launch)
                page = browser.new_page(viewport={"width":1440,"height":1000})
                page.set_default_timeout(TIMEOUT)
                errors = []
                page.on("pageerror", lambda error: errors.append(str(error)))
                try:
                    page.goto(f"{BASE}/?n={n}&view={view}",wait_until="domcontentloaded",timeout=TIMEOUT)
                    selector = ".chronovis-event-list li" if view == "list" else ".vis-item"
                    page.wait_for_function("""(s) => s.view === "list" ? document.querySelectorAll(s.selector).length >= Math.min(s.n, 100) : !!document.querySelector(".vis-timeline") && (document.querySelectorAll(s.selector).length > 0 || !!document.querySelector("[data-chronovis-density=summary]"))""", arg={"selector":selector,"n":n,"view":view},timeout=TIMEOUT)
                    ready = two_frames(page)
                    mount = ready - page.evaluate("window.__chronovisMountStart")
                    count = page.locator(selector).count()
                    mode = "summary" if page.locator("[data-chronovis-density=summary]").count() else ("paginated" if view == "list" and count < n else "individual")
                    cdp = page.context.new_cdp_session(page)
                    cdp.send("HeapProfiler.collectGarbage")
                    heap = cdp.send("Runtime.getHeapUsage")["usedSize"] / (1024*1024)
                    nodes = cdp.send("Memory.getDOMCounters")["nodes"]
                    search_start = page.evaluate("performance.now()")
                    page.get_by_role("searchbox").fill("event-00000")
                    page.wait_for_function("(selector) => document.querySelectorAll(selector).length === 1", arg=selector, timeout=TIMEOUT)
                    filter_ms = two_frames(page) - search_start
                    if errors:
                        raise RuntimeError(str(errors))
                    samples.append({"mount_ms":mount,"search_ms":filter_ms,"heap_mib":heap,"dom_nodes":nodes,"rendered_items":count})
                except (TimeoutError, RuntimeError) as error:
                    print(json.dumps({"events":n,"view":view,"error":str(error).splitlines()[0]}),flush=True)
                finally:
                    browser.close()
            summary = {"events":n,"view":view,"samples":len(samples),"requested":SAMPLES}
            if samples:
                summary["mode"] = mode
                summary.update({key:round(statistics.median(s[key] for s in samples),2) for key in samples[0]})
            print(json.dumps(summary),flush=True)
