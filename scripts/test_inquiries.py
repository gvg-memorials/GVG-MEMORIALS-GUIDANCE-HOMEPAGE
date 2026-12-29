"""Run with python3 scripts/test_inquiries.py and Playwright for Python + Chromium.

Serve only files from this checkout. Intercept every request, including analytics
and the form POST, so tests cannot contact the shop or send metrics to Google.
"""

import shutil
import unittest
from pathlib import Path
from urllib.parse import urlsplit

from playwright.sync_api import expect, sync_playwright


ROOT = Path(__file__).resolve().parents[1]
# Use the site's origin in the offline browser so the production analytics guard runs.
ORIGIN = "https://www.gvgmemorials.com"
QUOTE = "A free written quote"
RESTORE = "Existing memorial or added lettering"


class InquiryTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        pw = sync_playwright().start()
        cls.addClassCleanup(pw.stop)
        cls.browser = pw.chromium.launch(executable_path=shutil.which("chromium"))
        cls.addClassCleanup(cls.browser.close)

    def serve(self, route):
        request = route.request
        if not request.url.startswith(ORIGIN + "/"):
            return route.abort()
        path = urlsplit(request.url).path
        if request.method == "POST":
            self.posts.append(request.post_data_buffer)
            return route.fulfill(status=303, headers={"Location": "/thank-you/"})
        file = ROOT / path.lstrip("/")
        if file.is_dir():
            file /= "index.html"
        if not file.is_file() or ROOT not in file.resolve().parents:
            return route.abort()
        route.fulfill(path=file)

    def visit(self, lang, width):
        self.posts = []
        context = self.browser.new_context(
            offline=True, service_workers="block", reduced_motion="reduce",
            viewport={"width": width, "height": 844},
        )
        self.addCleanup(context.close)
        context.route("**/*", self.serve)
        page = context.new_page()
        page.set_default_timeout(4000)
        # Collect the queued events across page loads, including the Spanish redirect.
        page.add_init_script("""
            window.dataLayer = [];
            window.dataLayer.push = function (args) {
              if (args[0] === "event") {
                const events = JSON.parse(sessionStorage.testEvents || "[]");
                events.push([args[1], args[2]]);
                sessionStorage.testEvents = JSON.stringify(events);
              }
              return Array.prototype.push.call(this, args);
            };
            document.addEventListener("click", event => {
              if (event.target.closest('a[href^="tel:"], a[href^="sms:"]')) event.preventDefault();
            });
        """)
        page.goto(ORIGIN + ("/es/" if lang == "es" else "/"))
        self.page = page
        self.topic = page.locator('[name="starting_point"]')
        self.message = page.locator('[name="message"]')
        self.summary = page.locator("[data-guidance-context-text]")
        self.quote = page.locator(".hero [data-guidance-starting-point]")
        return page

    def events(self, name):
        events = self.page.evaluate('JSON.parse(sessionStorage.testEvents || "[]")')
        return [args for event, args in events if event == name]

    def check_summary(self, caption=None):
        label = self.topic.locator("option:checked").text_content() if self.topic.input_value() else ""
        expected = " · ".join(filter(None, [label, caption]))
        expect(self.summary).to_have_text(expected)
        expect(self.page.locator('[name="guidance_item"]')).to_have_value(expected)
        self.assertEqual(self.summary.is_visible(), bool(expected))

    def test_design_quote_and_language_switch(self):
        for lang, width in [("en", 1280), ("es", 390)]:
            with self.subTest(lang=lang):
                page = self.visit(lang, width)
                card = page.locator(".completed-card").filter(has_text="Oxford Gray").first
                caption = card.locator("strong").text_content()
                card.locator(".completed-card-trigger").click()
                page.locator(".memorial-viewer-inquiry").click()
                expect(page.locator("#contact-form-title")).to_be_focused()
                self.check_summary(caption)
                original = self.message.input_value()
                self.assertIn(caption, original)
                self.quote.click()
                expect(self.topic).to_have_value(QUOTE)
                expect(self.message).to_have_value(original)
                self.check_summary(caption)
                self.assertFalse(self.events("contact_form_start"))
                self.assertTrue(page.locator("form").evaluate("el => el.scrollWidth <= el.clientWidth + 1"))

                page.locator("footer [hreflang]").click()
                translated = card.locator("strong").text_content()
                self.assertNotEqual(caption, translated)
                self.check_summary(translated)
                self.assertIn(translated, self.message.input_value())
                page.locator("[data-guidance-open-details]").click()
                expect(self.topic).to_have_value(RESTORE)
                self.assertIn(translated, self.message.input_value())
                repair = page.locator("[data-guidance-message]").get_attribute("data-guidance-message")
                self.assertIn(repair, self.message.input_value())
                self.message.fill("Keep these words exactly. Gracias.")
                self.check_summary(translated)
                page.reload()
                self.check_summary(translated)
                page.locator("[data-remove-design]").click()
                self.check_summary()
                expect(self.message).to_have_value("Keep these words exactly. Gracias.")
                self.topic.select_option("")
                self.check_summary()
                self.assertFalse(self.posts)
                page.locator("footer [hreflang]").click()
                expect(self.message).to_have_value("Keep these words exactly. Gracias.")
                self.check_summary()

    def test_topic_and_restored_draft(self):
        for lang in ["en", "es"]:
            with self.subTest(lang=lang):
                page = self.visit(lang, 390)
                self.quote.click()
                page.locator("[data-guidance-context-review]").click()
                # Use keyboard input. select_option dispatches synthetic events.
                self.topic.press("ArrowUp")
                self.topic.press("ArrowUp")
                expect(self.topic).to_have_value(RESTORE)
                self.check_summary()
                before = self.summary.text_content()
                self.assertEqual(len(self.events("contact_form_start")), 1)
                page.locator("footer [hreflang]").click()
                expect(self.topic).to_have_value(RESTORE)
                self.check_summary()
                self.assertNotEqual(before, self.summary.text_content())
                self.quote.click()
                expect(self.topic).to_have_value(QUOTE)
                self.check_summary()

    def test_contact_metrics_and_validation(self):
        for lang, width in [("en", 390), ("es", 1280)]:
            with self.subTest(lang=lang):
                page = self.visit(lang, width)
                page.locator('.hero a[href^="tel:"]').click()
                for _ in range(2):
                    page.locator('.contact a[href^="sms:"]').click()
                self.assertEqual(len(self.events("phone_click")), 1)
                self.assertEqual(len(self.events("text_click")), 2)
                self.quote.click()
                expect(page.locator("#contact-form-title")).to_be_focused()
                name = page.locator('[name="name"]')
                page.locator('[type="submit"]').click()
                expect(name).to_be_focused()
                expect(page.locator("[data-form-status]")).to_be_visible()
                self.assertFalse(self.events("contact_form_start"))
                self.assertFalse(self.events("contact_form_submit"))
                self.assertFalse(self.events("generate_lead"))
                self.assertFalse(self.posts)
                name.fill("Example")
                page.keyboard.press("Tab")
                phone = page.locator('[name="phone"]')
                expect(phone).to_be_focused()
                expect(phone).to_have_css("outline-style", "solid")
                page.locator('[name="email"]').fill("test@example.invalid")
                expect(phone).to_have_css("border-top-color", "rgb(134, 103, 47)")
                self.assertEqual(len(self.events("contact_form_start")), 1)
                topic = self.summary.text_content()
                page.locator('[type="submit"]').click()
                page.wait_for_url(ORIGIN + ("/es/gracias/" if lang == "es" else "/thank-you/"))
                page.reload()
                self.assertEqual(len(self.posts), 1)
                self.assertIn(topic.encode(), self.posts[0])
                self.assertEqual(len(self.events("contact_form_submit")), 1)
                self.assertEqual([e["method"] for e in self.events("generate_lead")], ["contact_form"])
                card = page.locator("[data-analytics-event=save_contact_click]")
                self.assertEqual(urlsplit(card.get_attribute("href")).path, "/assets/gvg-memorials.vcf")

    def test_opt_out_and_direct_confirmation(self):
        page = self.visit("es", 390)
        page.goto(ORIGIN + "/es/gracias/")
        self.assertFalse(self.events("generate_lead"))
        page.goto(ORIGIN + "/es/")
        page.locator("[data-analytics-choices]").click()
        page.locator("[data-analytics-decline]").click()
        page.reload()
        self.quote.click()
        page.locator('[name="name"]').fill("Example")
        page.locator('[name="phone"]').fill("8055550123")
        page.locator('[type="submit"]').click()
        page.wait_for_url(ORIGIN + "/es/gracias/")
        self.assertEqual(len(self.posts), 1)
        for event in ["contact_form_start", "contact_form_submit", "generate_lead"]:
            self.assertFalse(self.events(event))

    def test_contact_card(self):
        card = (ROOT / "assets/gvg-memorials.vcf").read_bytes()
        self.assertIn(b"Sat 11-3", card)
        self.assertNotRegex(card, rb"(?<!\r)\n")


if __name__ == "__main__":
    unittest.main(verbosity=2)
