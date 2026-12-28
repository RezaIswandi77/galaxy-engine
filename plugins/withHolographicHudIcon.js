const { withAndroidManifest, withDangerousMod } = require("@expo/config-plugins");
const fs = require("fs");
const path = require("path");

const ANDROID_NS = "http://schemas.android.com/apk/res/android";
const foreground = `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="${ANDROID_NS}" android:width="108dp" android:height="108dp" android:viewportWidth="108" android:viewportHeight="108">
  <path android:fillColor="#061426" android:pathData="M0,0h108v108h-108z"/>
  <path android:strokeColor="#00D9FF" android:strokeWidth="2.5" android:fillColor="#00000000" android:pathData="M18,54 C18,34 34,18 54,18 C74,18 90,34 90,54 C90,74 74,90 54,90 C34,90 18,74 18,54 Z"/>
  <path android:strokeColor="#B8F7FF" android:strokeWidth="4" android:fillColor="#00000000" android:pathData="M25,54 C37,29 71,29 83,54 C71,79 37,79 25,54 Z"/>
  <path android:fillColor="#00D9FF" android:pathData="M54,42 A12,12 0,1 0,54 66 A12,12 0,1 0,54 42"/>
  <path android:fillColor="#B8F7FF" android:pathData="M54,49 A5,5 0,1 0,54 59 A5,5 0,1 0,54 49"/>
</vector>`;
const background = `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="${ANDROID_NS}" android:shape="rectangle"><gradient android:startColor="#07182B" android:centerColor="#0B3150" android:endColor="#030812" android:angle="135"/></shape>`;
const adaptive = `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="${ANDROID_NS}"><background android:drawable="@drawable/ic_launcher_background"/><foreground android:drawable="@drawable/ic_launcher_foreground"/><monochrome android:drawable="@drawable/ic_launcher_monochrome"/></adaptive-icon>`;

module.exports = function withHolographicHudIcon(config) {
  config = withAndroidManifest(config, (config) => {
    const app = config.modResults.manifest.application[0];
    app.$["android:icon"] = "@mipmap/ic_launcher";
    app.$["android:roundIcon"] = "@mipmap/ic_launcher_round";
    return config;
  });
  config = withDangerousMod(config, ["android", async (config) => {
    const root = config.modRequest.platformProjectRoot;
    const dirs = {
      drawable: path.join(root, "app/src/main/res/drawable"),
      adaptive: path.join(root, "app/src/main/res/mipmap-anydpi-v26"),
      legacy: path.join(root, "app/src/main/res/mipmap-anydpi")
    };
    Object.values(dirs).forEach((dir) => fs.mkdirSync(dir, { recursive: true }));
    fs.writeFileSync(path.join(dirs.drawable, "ic_launcher_foreground.xml"), foreground);
    fs.writeFileSync(path.join(dirs.drawable, "ic_launcher_monochrome.xml"), foreground.replaceAll("#00D9FF", "#FFFFFF").replaceAll("#B8F7FF", "#FFFFFF"));
    fs.writeFileSync(path.join(dirs.drawable, "ic_launcher_background.xml"), background);
    fs.writeFileSync(path.join(dirs.adaptive, "ic_launcher.xml"), adaptive);
    fs.writeFileSync(path.join(dirs.adaptive, "ic_launcher_round.xml"), adaptive);
    fs.writeFileSync(path.join(dirs.legacy, "ic_launcher.xml"), foreground);
    fs.writeFileSync(path.join(dirs.legacy, "ic_launcher_round.xml"), foreground);
    return config;
  }]);
  return config;
};
