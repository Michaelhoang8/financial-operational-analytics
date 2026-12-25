"""Referees a few matches on a desktop and a phone. FILM=file.webp also saves a short film of it."""

import io
import os
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

PAGE = (Path(__file__).parent / "index.html").resolve().as_uri()


def main():
    film = os.environ.get("FILM")
    with sync_playwright() as p:
        browser = p.chromium.launch()
        for width, height in ((1280, 900), (390, 844)):
            page = browser.new_page(viewport={"width": width, "height": height}, accept_downloads=True, reduced_motion="reduce")
            errors, frames = [], []
            page.on("pageerror", lambda e, errors=errors: errors.append(str(e)))
            page.goto(PAGE)
            page.evaluate("document.fonts.ready")

            def shot(ms, page=page, frames=frames, on=film and width == 1280):
                if on:
                    frames.append((page.screenshot(), ms))

            shot(1600)
            for turn, guess in enumerate(("moved", "moved", "moved")):
                page.evaluate("scrollTo(0, document.querySelector('.match').offsetTop)")
                shot(1500)
                if film and width == 1280:
                    for i in range(1, 21):
                        page.evaluate(f"draw(3 + 7 * {i} / 21)")
                        shot(130)
                page.locator(f"#{guess}").click()
                expect(page.locator("#say")).to_contain_text("call!")
                shot(2600)
                page.locator("#next").click()
                if turn == 1:
                    break
            for section in (1, 2, 3):
                page.evaluate(f"scrollTo(0, document.querySelectorAll('section')[{section}].offsetTop)")
                shot(2300)
            assert page.locator(".team").count() == 16
            assert page.locator("#real").inner_text() == "225 over"
            with page.expect_download() as event:
                page.locator("#save").click()
            assert len(Path(event.value.path()).read_text(encoding="utf-8-sig").splitlines()) == 12
            page.locator("#mine").fill("Jan,10,10,10\nFeb,20,20,10")
            expect(page.locator("#moves")).to_contain_text("Nobody touched")
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), width
            assert not errors, errors
            if frames:
                from PIL import Image

                pictures = [Image.open(io.BytesIO(f)).convert("RGB").resize((960, 675), Image.LANCZOS) for f, _ in frames]
                pictures[0].save(film, save_all=True, append_images=pictures[1:], duration=[ms for _, ms in frames], loop=0, quality=72, method=6)
            page.close()
        browser.close()
    print("goalposts page works on a desktop and a phone")


if __name__ == "__main__":
    main()
