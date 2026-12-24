// The iPhone beta and Mac download can become available independently.
export const macBuild = process.env.DESKBOI_MAC_BUILD || "";
export const testFlightURL = process.env.DESKBOI_TESTFLIGHT_URL?.trim() || "";

if (macBuild && !/^[1-9]\d*$/.test(macBuild)) throw new Error("Invalid Deskboi Mac build");
if (testFlightURL && !/^https:\/\/testflight\.apple\.com\/join\/[A-Za-z0-9]+\/?$/.test(testFlightURL)) {
  throw new Error("Expected a public TestFlight invitation from https://testflight.apple.com/join/");
}

export const iphoneLink = testFlightURL ||
  "mailto:caijie96@gmail.com?subject=Deskboi%20beta&body=Please%20let%20me%20know%20when%20I%20can%20try%20Deskboi%20on%20TestFlight.";
export const iphoneAction = testFlightURL ? "Join on TestFlight" : "Notify me when the beta opens";
