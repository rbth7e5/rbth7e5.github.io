"""Check the static Deskboi pages after building with the same release variables."""
import os
import unittest
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit

SITE = "https://chencaijie.com"
ROOTS = {"en": "/deskboi/", "zh-Hans": "/deskboi/zh-hans/"}
PAGES = ("", "mac/", "support/", "privacy/")


def explicit(locale, page):
    return ROOTS[locale] + (page or ("?lang=en" if locale == "en" else ""))


class Page(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.links, self.ids, self.alternates = [], set(), {}
        self.feed((Path("dist") / path.lstrip("/") / "index.html").read_text(encoding="utf-8"))

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if "id" in attrs:
            self.ids.add(attrs["id"])
        if tag == "html":
            self.lang = attrs["lang"]
        if tag == "a":
            self.links.append(attrs["href"])
            if "hreflang" in attrs:
                self.switch = (attrs["hreflang"], attrs["href"])
        if tag == "link" and attrs.get("rel") == "canonical":
            self.canonical = attrs["href"]
        if tag == "link" and attrs.get("rel") == "alternate":
            self.alternates[attrs["hreflang"]] = attrs["href"]


class DeskboiPages(unittest.TestCase):
    def test_navigation_and_downloads(self):
        pages = {root + name: Page(root + name) for root in ROOTS.values() for name in PAGES}
        invite = os.getenv("DESKBOI_TESTFLIGHT_URL", "").strip()
        build = os.getenv("DESKBOI_MAC_BUILD")
        for lang, root in ROOTS.items():
            other = "en" if lang == "zh-Hans" else "zh-Hans"
            for name in PAGES:
                with self.subTest(lang=lang, name=name):
                    page = pages[root + name]
                    self.assertEqual(page.lang, lang)
                    self.assertEqual(page.switch, (other, explicit(other, name)))
                    self.assertEqual(page.alternates["x-default"], SITE + ROOTS["en"] + name)
                    self.assertEqual(page.canonical, SITE + root + name)
                    for locale in ROOTS:
                        self.assertEqual(page.alternates[locale], SITE + explicit(locale, name))
                    for href in page.links:
                        if href.startswith("/") and href != page.switch[1]:
                            url = urlsplit(href)
                            self.assertEqual(pages[url.path].lang, lang)
                            if url.path == "/deskboi/":
                                self.assertEqual(url.query, "lang=en")
                            if url.fragment:
                                self.assertIn(url.fragment, pages[url.path].ids)
                    joins = [url for url in page.links if "testflight.apple.com/join/" in url]
                    count = {"": 2, "mac/": 1, "support/": 1}.get(name, 0)
                    self.assertEqual(joins, [invite] * count if invite else [])
                    downloads = [url for url in page.links if url.endswith(".zip")]
                    expected = (f"https://github.com/rbth7e5/rbth7e5.github.io/releases/download/"
                                f"deskboi-mac-{build}/Deskboi-{build}.zip")
                    self.assertEqual(downloads, [expected] if build and name == "mac/" else [])


if __name__ == "__main__":
    unittest.main()
