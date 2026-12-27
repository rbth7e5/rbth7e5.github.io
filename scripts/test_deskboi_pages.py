"""Check the static Deskboi pages after building with the same release variables."""
import os
import unittest
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit

ROOTS = {"en": "/deskboi/", "zh-Hans": "/deskboi/zh-hans/"}
PAGES = ("", "mac/", "support/", "privacy/")


def explicit(locale, page):
    return ROOTS[locale] + (page or ("?lang=en" if locale == "en" else ""))


class Page(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.links, self.ids = set(), set()
        self.feed((Path("dist") / path.lstrip("/") / "index.html").read_text(encoding="utf-8"))

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if "id" in attrs:
            self.ids.add(attrs["id"])
        if tag == "html":
            self.lang = attrs["lang"]
        if tag == "a":
            self.links.add(attrs["href"])
            if "hreflang" in attrs:
                self.switch = (attrs["hreflang"], attrs["href"])


class DeskboiPages(unittest.TestCase):
    def test_navigation_and_downloads(self):
        pages = {root + name: Page(root + name) for root in ROOTS.values() for name in PAGES}
        invite = os.getenv("DESKBOI_TESTFLIGHT_URL", "").strip()
        build = os.getenv("DESKBOI_MAC_BUILD")
        expected = (f"https://github.com/rbth7e5/rbth7e5.github.io/releases/download/"
                    f"deskboi-mac-{build}/Deskboi-{build}.zip")
        for lang, root in ROOTS.items():
            other = "en" if lang == "zh-Hans" else "zh-Hans"
            for name in PAGES:
                with self.subTest(lang=lang, name=name):
                    page = pages[root + name]
                    self.assertEqual(page.lang, lang)
                    self.assertEqual(page.switch, (other, explicit(other, name)))
                    for href in page.links:
                        if href.startswith("/") and href != page.switch[1]:
                            url = urlsplit(href)
                            self.assertEqual(pages[url.path].lang, lang)
                            if url.path == "/deskboi/":
                                self.assertEqual(url.query, "lang=en")
                            if url.fragment:
                                self.assertIn(url.fragment, pages[url.path].ids)
                    # Keep the two entry points usable. Other pages may repeat either action.
                    joins = {url for url in page.links if "testflight.apple.com/join/" in url}
                    downloads = {url for url in page.links if url.endswith(".zip")}
                    if joins or name == "":
                        self.assertEqual(joins, {invite} if invite else set())
                    if downloads or name == "mac/":
                        self.assertEqual(downloads, {expected} if build else set())


if __name__ == "__main__":
    unittest.main()
