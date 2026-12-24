"""Select a public Deskboi release and copy its signed feed byte-for-byte."""
import json
from pathlib import Path
import re
import subprocess
from urllib.request import urlopen
from xml.etree import ElementTree as ET

REPO = "rbth7e5/rbth7e5.github.io"
SPARKLE = "{http://www.andymatuschak.org/xml-namespaces/sparkle}"


def select(releases):
    eligible = [r for r in releases if r["published_at"] and not r["draft"] and
                not r["prerelease"] and re.fullmatch(r"deskboi-mac-[1-9][0-9]*", r["tag_name"])]
    return max(eligible, key=lambda r: r["published_at"], default=None)


def validate(release, data):
    tag = release["tag_name"]
    build = tag.split("-")[-1]
    archive = f"Deskboi-{build}.zip"
    assets = {a["name"]: a["size"] for a in release["assets"] if a["state"] == "uploaded"}
    expected = f"https://github.com/{REPO}/releases/download/{tag}/{archive}"
    channel = ET.fromstring(data).find("channel")
    item, = channel.findall("item")
    file, = item.findall("enclosure")
    # Check consistency at deploy time. Sparkle verifies both signatures on the Mac.
    if (assets.get("appcast.xml") != len(data) or not assets.get(archive)
            or b"edSignature:" not in data or not file.get(SPARKLE + "edSignature")
            or item.findtext(SPARKLE + "version") != build
            or file.get("length") != str(assets[archive]) or file.get("url") != expected):
        raise ValueError("The Deskboi feed and release assets do not match")
    return build


if __name__ == "__main__":
    pages = json.loads(subprocess.check_output(
        ["gh", "api", "--paginate", "--slurp", f"repos/{REPO}/releases?per_page=100"]))
    release = select(r for page in pages for r in page)
    target = Path("public/deskboi/appcast.xml")
    if release:
        url = f"https://github.com/{REPO}/releases/download/{release['tag_name']}/appcast.xml"
        with urlopen(url, timeout=30) as response:
            data = response.read(1_000_001)
        if len(data) > 1_000_000:
            raise ValueError("Unexpectedly large update feed")
        build = validate(release, data)
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_bytes(data)
        print(build)
    else:
        target.unlink(missing_ok=True)
