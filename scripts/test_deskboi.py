import unittest
from deskboi import REPO, select, validate

tag = "deskboi-mac-39"
url = f"https://github.com/{REPO}/releases/download/{tag}/Deskboi-39.zip"
feed = f"""<rss xmlns:sparkle="http://www.andymatuschak.org/xml-namespaces/sparkle">
<channel><item><sparkle:version>39</sparkle:version>
<enclosure url="{url}" length="40" sparkle:edSignature="fixture"/>
</item></channel></rss><!-- edSignature: fixture -->""".encode()
release = dict(tag_name=tag, draft=False, prerelease=False, published_at="2026-01-01",
               assets=[dict(name="Deskboi-39.zip", state="uploaded", size=40),
                       dict(name="appcast.xml", state="uploaded", size=len(feed))])


class Releases(unittest.TestCase):
    def test_public_deskboi_only(self):
        skipped = [dict(release, draft=True), dict(release, prerelease=True),
                   dict(release, tag_name="portfolio-v1"), dict(release, published_at=None)]
        self.assertIsNone(select(skipped))
        self.assertEqual(select([*skipped, release, dict(release, published_at="2025-01-01")]), release)
        self.assertEqual(validate(release, feed), "39")

    def test_unmatched_assets_fail_the_deploy(self):
        for original, replacement in [(b"39.zip", b"38.zip"), (b">39<", b">38<"),
                                      (b"40", b"41"), (b"edSignature:", b"xxxxxxxxxxx:")]:
            with self.assertRaises(ValueError):
                validate(release, feed.replace(original, replacement))
        with self.assertRaises(ValueError):
            validate(dict(release, assets=release["assets"][1:]), feed)


if __name__ == "__main__":
    unittest.main()
