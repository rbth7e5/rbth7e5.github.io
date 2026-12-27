// The iPhone beta and Mac download can become available independently.
export const macBuild = process.env.DESKBOI_MAC_BUILD || "";
export const testFlightURL = process.env.DESKBOI_TESTFLIGHT_URL?.trim() || "";

if (macBuild && !/^[1-9]\d*$/.test(macBuild)) throw new Error("Invalid Deskboi Mac build");
if (testFlightURL && !/^https:\/\/testflight\.apple\.com\/join\/[A-Za-z0-9]+\/?$/.test(testFlightURL)) {
  throw new Error("Expected a public TestFlight invitation from https://testflight.apple.com/join/");
}

export const macDownload = macBuild
  ? `https://github.com/rbth7e5/rbth7e5.github.io/releases/download/deskboi-mac-${macBuild}/Deskboi-${macBuild}.zip`
  : "";
