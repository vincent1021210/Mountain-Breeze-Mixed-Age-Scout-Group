import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "tw.hcc.scout",
  appName: "山風童軍團務",
  webDir: "out",
  android: {
    allowMixedContent: true,
  },
};

export default config;
