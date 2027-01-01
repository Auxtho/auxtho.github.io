const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const { TextDecoder } = require('node:util');
const parse5 = require('parse5');

const SHA_PATTERN = /^[0-9a-f]{40}$/;
const HASH_PATTERN = /^[0-9a-f]{64}$/;
const SCRIPT_PATH_PATTERN = /^\/assets\/[A-Za-z0-9._/-]+\.([0-9a-f]{64})\.js$/;
const STYLESHEET_URL_PATTERN = /^(\/assets\/[A-Za-z0-9._/-]+\.css)\?sha256=([0-9a-f]{64})$/;
const IMAGE_URL_PATTERN = /^(\/assets\/[A-Za-z0-9._/-]+\.(?:png|svg|jpg))\?sha256=([0-9a-f]{64})$/;
const MEDIA_URL_PATTERN = /^(\/assets\/[A-Za-z0-9._/-]+\.(?:mp4|vtt))\?sha256=([0-9a-f]{64})$/;
const ALLOWED_ASSET_EXTENSIONS = new Set(['.css', '.js', '.json', '.jpg', '.mp4', '.pdf', '.png', '.svg', '.vtt']);
// The homepage uses one self-hosted font, pinned by path and SHA-256 below.
function isApprovedAssetType(relative) {
  return ALLOWED_ASSET_EXTENSIONS.has(path.posix.extname(relative))
    || relative === 'assets/auxtho-overview-20261026/geist-latin.woff2';
}
const REVIEWED_PUBLIC_JPEG_SHA256 = Object.freeze({
  "assets/isp-engine-vision/street-earlier.06f36a68d149.jpg": "06f36a68d149378a459280a108b27b1e39f320f093157d40544a0b9a09253938",
  "assets/isp-engine-vision/street-later.c3e3e815221f.jpg": "c3e3e815221f0f649ac5811e440ff40cd57a219ab704e0c825ca9dfaded4a9fe",
  "assets/isp-engine-vision/plaza-earlier.a47cf8859129.jpg": "a47cf88591292830d22462872da9a8d6630456e8d6001f7b918f633985e8ba71",
  "assets/isp-engine-vision/plaza-later.5058d2f843ee.jpg": "5058d2f843ee772ee556171494e2015cec963cc7408344210d3d72a441006016",
  "assets/isp-engine-vision/ground-earlier.f776f946a64f.jpg": "f776f946a64f5719baf9f7977351685caf88ce3b74a5add4c9500cfada66bd25",
  "assets/isp-engine-vision/ground-later.5ab0711a4cac.jpg": "5ab0711a4cac7ba89621e5803c170c719bb6497d839a685cdf8a84ea8828ff37",
  "assets/product-access/ledger-s1-v2-hosted-en.jpg": "97d5d6a94622009085c64a447c88c22de7e34af07e4bed1c8beaa15817d5e4f1",
  "assets/product-access/app-original-review-chat.jpg": "c99f4b6a16c5f36519497257acfec3b8d1401e3b559803bb06d0264bf83e0f7d",
  "assets/product-access/console-handoff-workspace.jpg": "a57da209b224b1f64ec7d6e2f87bf8d812ca6714023d4fbc34bf221140cfdbde",
  "assets/product-access/report-findings-v2-en.jpg": "b31b9c248b33bf10cf752564516bf46c4398bd6a046abe8e29fc66df04de5419",
  "assets/product-access/review-film-v2-poster.jpg": "553eb8ff271ebeaa691b8cab97e4af0c22d5bf1cefbfecd74078f1447a723959",
  "assets/product-access/console-replay-conditions.jpg": "87b3090366fc843d947bdc3ad4e1b9a1f6275316e6f132a1d02bb4670c7ad32a",
  "assets/product-access/console-replay-entry.jpg": "3911058acb6e6d1b6733a5dc85009157b34147ff6431ec935f86b122dc868a9a",
  "assets/product-access/console-replay-lab.jpg": "d0078f339f23fa387eee092ea8bb78ec5c40a5935c3de94f636dd5b7a33ce1d2",
  "assets/product-access/ardamire-agent-help.jpg": "4df75fbff16a22cd42d79c70a281600b6d0f4bb93b594d0fa869f444893495ef",
  "assets/product-access/app-03-evidence-repository.jpg": "cc5aed145995b1c849ee1d3a67ea258ab6ce98df75de78acb42578dac970d687",
  "assets/publications-20261018/agentrunner-office-xo-briefing.jpg": "18778aaf67e6b03a8fd1f43975b07019549695d190c65228b080f2f053e51ecb",
  "assets/portfolio-20261009/moirion-mac-archive-20261009.jpg": "43ea1414966ddb2b91764bd943aa03d483334bd06466f3eb44e0ac7d1e219efd",
  "assets/portfolio-20261009/moirion-mac-talk-20261009.jpg": "b242562cee3d5783d97ef082b88fceffa1d3c9ae75e3ee9e07cd2e09fcac6e25",
  "assets/portfolio-20261009/moirion-mac-write-20261009.jpg": "8d35eb4ecc299b7064815f813be6a6be3a74443b6c0ff526d0a75b0029ac3e4c",
  "assets/ardamire-records/ardamire-recorded-tests-share.jpg": "170f07c0a013c15762e39cd3466650d2c721f80db63bbaafc7022c622d8698b4",
  "assets/portfolio-20261009/moirion-mac-a4-20261009.jpg": "2471d9c00cc9025e43c5d942062dfd7fc6bb8d60425d17db81a1d7b0085064ef",
  "assets/portfolio-20261009/moirion-mac-draw-20261009.jpg": "f7e0046508eacd3d2a822f836a2b8e5e1a2c239e73e6ed6d788352bb156b11d4",
  "assets/portfolio-20261009/moirion-mac-glass-20261009.jpg": "6931cdcf9607b260074992d0a7bedb63d6c320fc4932589922ea74987c7b757b",
  "assets/portfolio-20261009/moirion-mac-marker-tools-20261009.jpg": "670b58bd880dacde03ae71f114b370e1daacfa4d2f775658c4287ea04299ed76",
  "assets/portfolio-20261009/moirion-mac-midnight-20261009.jpg": "38bd457db0ab7b1b9d1960b9e0b698fbad228c24a3bf81b12d292e64cd95c7e5",
  "assets/portfolio-20261009/moirion-mac-notebook-20261009.jpg": "ba7aa67261b2c1fdc59317ade46ce569dd2437b4ff8763b058dd0ca3ece62739"
});
const REVIEWED_PUBLICATION_FILES_SHA256 = Object.freeze({
  "assets/publications-20261018/agentrunner-office-xo-briefing.jpg": "18778aaf67e6b03a8fd1f43975b07019549695d190c65228b080f2f053e51ecb",
  "assets/publications-20261018/app.8339630c2273499b070a615a5f79a95c4c714094943a5b57cd202a02acba9fdb.js": "8339630c2273499b070a615a5f79a95c4c714094943a5b57cd202a02acba9fdb",
  "assets/publications-20261018/links.a66b901d7d84828e0673a577380753b7711549d45f8877d37fc56cfb04bfe6a2.js": "a66b901d7d84828e0673a577380753b7711549d45f8877d37fc56cfb04bfe6a2",
  "assets/publications-20261018/record-layout.77b9c5af6d0e475ddc8dfb14fda2fbe51c7affbb6dc07adf374e959ff72dc507.css": "77b9c5af6d0e475ddc8dfb14fda2fbe51c7affbb6dc07adf374e959ff72dc507",
  "assets/publications-20261018/styles.css": "3cbb536c3b95abbd708306cf099fccb92345156e1ba3a8efbc56d38c21a93c22"
});
const REVIEWED_PORTFOLIO_FILES_SHA256 = Object.freeze({
  "assets/portfolio-20261009/agent-runner-office.mp4": "deef130a53631a4c7c8fcf7cad2c723a133daa1d0a0278a07194a133c1883e8e",
  "assets/portfolio-20261009/agent-runner-office.png": "7a492606d9777507db1b861ca853cb980efd88a2deb141fda651bb765f775cda",
  "assets/portfolio-20261009/agent-runner-work.png": "446c12de625dae541852534e383555e09c777b31c4917ef6d65ddbeedf2447b5",
  "assets/portfolio-20261009/app.8b89c32e2f8151399f4703423fdeb3072189f909e63f1473a1c27a77adec905b.js": "8b89c32e2f8151399f4703423fdeb3072189f909e63f1473a1c27a77adec905b",
  "assets/portfolio-20261009/ardamire-console-redacted.png": "adfbb9d12f1f5c1b4d47ee158a0dee209bbe08546ee8bfb536ef21d79c3b794b",
  "assets/portfolio-20261009/json.png": "c44f79af68559b78f277e268e99e5d9062d0dbc2aac92d70cf3028937ed20685",
  "assets/portfolio-20261009/logo-white.svg": "a3b6cb0ab2461fcd6e4a98f147c0a04416801d3caadc77539a02bba8ab19426f",
  "assets/portfolio-20261009/metdol-phone.png": "682fc33a3a82405e2858408306469b9bec91531a7a829b9007a4df1b47db8603",
  "assets/portfolio-20261009/moirion-archive.png": "375e3ebaecc872b779db56c689735dcf0908e7bd9ce9e6e556484ad5d37d5aae",
  "assets/portfolio-20261009/moirion-ask.png": "f53bd020371d35d8c81e9e90109a44150eb8c093a0993667bd324645372cefb1",
  "assets/portfolio-20261009/moirion-iphone-archive-20261009.png": "cb92c377940a42a7059442a82621ac2611b4df79959436f901a5f094a555e069",
  "assets/portfolio-20261009/moirion-iphone-calendar-20261009.png": "f6d3029441258e8c45a14d49f025e478e1c9f4fc26321d57960e792b58911a34",
  "assets/portfolio-20261009/moirion-iphone-entry-20261009.png": "4d2416272019b928811833ac06ca9656e78901aa0354e0e4270afcd59ce06b8e",
  "assets/portfolio-20261009/moirion-iphone-ondevice-20261009.png": "086b4f68eb84efe1bc649c9ce31aff94150aa71d1d24fa85a498db30ee77008d",
  "assets/portfolio-20261009/moirion-iphone-style-20261009.png": "6d0c0740445b42e4fa389082a4fef9066afd45c78c5746414cbe056662f19212",
  "assets/portfolio-20261009/moirion-iphone-welcome-20261009.png": "65bd275819cc17f911fb1b96d3c06e41003d78616d36fcf7ef5e2520a0fdc335",
  "assets/portfolio-20261009/moirion-iphone-write-20261009.png": "2e9e28bed3a6300a9326aeddc493e6de2c616ce28c5d2881765aced0c98ddc2e",
  "assets/portfolio-20261009/moirion-mac-a4-20261009.jpg": "2471d9c00cc9025e43c5d942062dfd7fc6bb8d60425d17db81a1d7b0085064ef",
  "assets/portfolio-20261009/moirion-mac-archive-20261009.jpg": "43ea1414966ddb2b91764bd943aa03d483334bd06466f3eb44e0ac7d1e219efd",
  "assets/portfolio-20261009/moirion-mac-draw-20261009.jpg": "f7e0046508eacd3d2a822f836a2b8e5e1a2c239e73e6ed6d788352bb156b11d4",
  "assets/portfolio-20261009/moirion-mac-glass-20261009.jpg": "6931cdcf9607b260074992d0a7bedb63d6c320fc4932589922ea74987c7b757b",
  "assets/portfolio-20261009/moirion-mac-marker-tools-20261009.jpg": "670b58bd880dacde03ae71f114b370e1daacfa4d2f775658c4287ea04299ed76",
  "assets/portfolio-20261009/moirion-mac-midnight-20261009.jpg": "38bd457db0ab7b1b9d1960b9e0b698fbad228c24a3bf81b12d292e64cd95c7e5",
  "assets/portfolio-20261009/moirion-mac-notebook-20261009.jpg": "ba7aa67261b2c1fdc59317ade46ce569dd2437b4ff8763b058dd0ca3ece62739",
  "assets/portfolio-20261009/moirion-mac-talk-20261009.jpg": "b242562cee3d5783d97ef082b88fceffa1d3c9ae75e3ee9e07cd2e09fcac6e25",
  "assets/portfolio-20261009/moirion-mac-write-20261009.jpg": "8d35eb4ecc299b7064815f813be6a6be3a74443b6c0ff526d0a75b0029ac3e4c",
  "assets/portfolio-20261009/nvidia-inception-member.svg": "d2f1fc25616ba02933506b21fa668289169e58ac4c76b5f7f209f2632f289f2e",
  "assets/portfolio-20261009/pdf.png": "7f204be25135d986daa45cfd2d3f809d4dc4f9542c569420d97d658b0ed6df91",
  "assets/portfolio-20261009/source.png": "fa4400c231bb2a3ebc697566392abe5c2511c91a7f0bb69b0c49f0fe7489bf8c",
  "assets/portfolio-20261009/styles.css": "7a6aae34f98aa936ae58e8854c524623314c40a0269cf7308327da9c2e35cc35",
  "assets/portfolio-20261009/version.png": "488ba192f7541b9fd0531a6492ff9b43013158e8cd486fd6dd06219a4c2e2c46",
  "assets/portfolio-20261009/video-poster.png": "ab0a9da8695a942fb458aa79dfee4bea848600e77df50bfa7f3a9ca33ee1970d",
  "assets/portfolio-20261009/walkthrough.mp4": "2a2e109cc822ae0e5113b11104a3415363e4280fd58b3fe0e73b8ba871500492",
  "assets/whitecell-20261015/styles.css": "ebc37b418648a1eb59ed0f0431ccf4819e5dc3166b497abe7a9b1f7ffe1fc363",
  "assets/whitecell-20261015/app.ca47ba369e16e14565e84821b64f3cb7b71dae7b5561fd97a6d4ba52f3a1bcca.js": "ca47ba369e16e14565e84821b64f3cb7b71dae7b5561fd97a6d4ba52f3a1bcca",
  "assets/whitecell-20261015/cell-field.1ff10979fc8860ae1fb63552454181da5bf433bc6b77a5e8b4c7dadf9e6d447f.js": "1ff10979fc8860ae1fb63552454181da5bf433bc6b77a5e8b4c7dadf9e6d447f",
  "assets/whitecell-20261015/mark.svg": "70a4317e37f55e7662fd2789a92201bad473a1ff3a00335bc98e3240e61f6dc7",
  "assets/whitecell-20261015/jewel-gate.svg": "7139a61409f3662d7082e5a77d4033cdcf6ebb26554aa210d80ab4ea2e5f8dac",
  "assets/whitecell-20261015/jewel-outline.svg": "323f7db0047943ce75e3fbad3e05261f1f9e1674b58d2a82f3148728ba3680c3",
  "assets/whitecell-20261015/jewel-facets.svg": "6a02e06408776c829b65d1670bca69107f4a05251869a3f6b3c9c87b477ceaf6",
  "assets/whitecell-20261015/introduction-link.5280d5f9e629e968bd3704cb315ccbcf645f1e69fb0833f78c2dd83f75cce929.js": "5280d5f9e629e968bd3704cb315ccbcf645f1e69fb0833f78c2dd83f75cce929"
});
const REVIEWED_WORKFLOW_FILES_SHA256 = Object.freeze({
  "assets/isp-engine-vision/vision.06eae2c27fcc.css": "06eae2c27fcc0456960cfd1526847891eca2b9e22955a6eb9b479038d1d15d60",
  "assets/isp-engine-vision/vision.995aefc68548f39735ad393455028be605113f83d836b83ef327e7cde650eb3f.js": "995aefc68548f39735ad393455028be605113f83d836b83ef327e7cde650eb3f",
  "assets/auxtho-overview-20261026/isp.bf21902286a7bbc43a53571cc3630e9ae81b73a62c6c26f8da585bf4953ba32e.js": "bf21902286a7bbc43a53571cc3630e9ae81b73a62c6c26f8da585bf4953ba32e",
  "assets/auxtho-overview-20261026/isp.css": "ed4e27bcff3355b0e72226c27da28d5c010dd5bb01c33d1274ae072dfad1c605",
  "assets/auxtho-overview-20261026/arrows.dacc801790d44ca6069f53aa387295168313567c71b471e0a439e672c2000134.js": "dacc801790d44ca6069f53aa387295168313567c71b471e0a439e672c2000134",

  "assets/auxtho-overview-20261026/defence-navigation.css": "f6a80054cab10c7d7c88b2131cce5b63859f89eb9d4ca2debc268911aa2efb4c",
  "assets/auxtho-overview-20261026/defence-navigation.dabb7d98bf36085c10d82ee2f098586e806110d1d3b8b1596c51cb2e99460704.js": "dabb7d98bf36085c10d82ee2f098586e806110d1d3b8b1596c51cb2e99460704",
  "assets/auxtho-overview-20261026/ardamire-entry.css": "5decf20ae3a5f6e878d99bc3edc55ecbb33a5e76d8a04723bc26d7d695774129",
  "assets/auxtho-overview-20261026/ardamire-entry.6e1a84cb2439c71510805dc911bdd707b295fd50bbbc3489b3118838bc595dcc.js": "6e1a84cb2439c71510805dc911bdd707b295fd50bbbc3489b3118838bc595dcc",
  "assets/auxtho-overview-20261026/notes.css": "e3f7a7f601f168802a486d18a947133bb6c018b0b4709d90655b344eb464a4f4",
  "assets/auxtho-overview-20261026/notes.8a0f809e4820177ce8a6015a3d11ca8a2f6465e9564e8f3b8fef4c40381bc7b8.js": "8a0f809e4820177ce8a6015a3d11ca8a2f6465e9564e8f3b8fef4c40381bc7b8",
  "assets/auxtho-overview-20261026/financial-review.css": "536fd953c7f3a8186d645afa0cc1e2edeead4367136dc0dfd92df9562e918bd2",
  "assets/auxtho-overview-20261026/geist-latin.woff2": "9b6f5ff45b278c744b5f379a2c4ecbaf858a842b8eaf82ac8d21b699ca16c608",
  "assets/auxtho-overview-20261026/review-film-v4.en.vtt": "c01a5a1f0538a31dec6c7a864cc683a550e64f6dff69952df9677aba6c82a952",
  "assets/auxtho-overview-20261026/review-film-v4.ko.vtt": "9c819ad679afcc0a2b8532a47e834623c44ffc0407fb9cb7802ae9a8223c734d",
  "assets/auxtho-overview-20261026/review.79db3969f23145b66ea7d34051f1c61656f21e2282fd6286176cd9e8e564b02a.js": "79db3969f23145b66ea7d34051f1c61656f21e2282fd6286176cd9e8e564b02a",
  "assets/auxtho-overview-20261026/sg-regulatory-archive-en.png": "e494e74aacd8dfbc54349c6ddccce229312e23cb97012f4946ac7ee4346015a9",
  "assets/product-access/draft-example/example.51abe79fb01f998cb19c690446bfb1988bfd1855a0880e929771cad1c9f2b588.js": "51abe79fb01f998cb19c690446bfb1988bfd1855a0880e929771cad1c9f2b588",
  "assets/product-access/draft-example/example.a963857c5daafb7a5b2978295eced7b13693477b51f27ced931b2ac509e24462.css": "a963857c5daafb7a5b2978295eced7b13693477b51f27ced931b2ac509e24462",

  "assets/auxtho-insurance-preview/insurance-demo-policy-v1.pdf": "fedaeb2bed5219f9769658cdd82b2a2b399488a57d6ec500d20275c8f35fca8a",
  "assets/auxtho-insurance-preview/policy-clause-deny.png": "e6a82cb5071605561335fd14b72eec49ab158be934398ec1a02c8bde5174daa0",
  "assets/auxtho-insurance-preview/policy-clause-pay.png": "0e590680af2f184ce384364b597e7c337e8339f7706c6e896a4e1226a6bd5d24",
  "assets/auxtho-insurance-preview/policy-page-2.png": "1a8ac792463dbda088a44fef6f1887e6cd6bcca3520ae22d27fb96530c001651",
  "assets/auxtho-insurance-preview/policy-page-3.png": "858552862da659851a49d57585de6c90d041f5e4fa43da919059a2f034accb13",
  "assets/auxtho-overview-20261026/home.d4d351d2b8d5a0a45bddcd6d82700d19bca9efc1147585b8b09826d1b1e51ae5.js": "d4d351d2b8d5a0a45bddcd6d82700d19bca9efc1147585b8b09826d1b1e51ae5",
  "assets/auxtho-overview-20261026/home.css": "65a61a83e506bc22fc6bf0ec4eb8a44d36e12cc6bdd30f46d79feaba2ba12232",
  "assets/auxtho-overview-20261026/menu.b3690ba6122c8efef544320934776ef92a9ab6ce60705e79cb8343648b359de0.js": "b3690ba6122c8efef544320934776ef92a9ab6ce60705e79cb8343648b359de0",
  "assets/auxtho-overview-20261026/menu.css": "771bed2642c19125b98c2aef5c897dc5ec55521d4c03a652b88963b21c9424f0",
  "assets/auxtho-workflow-20261026/finance-reading.css": "a5f2878c361b95bc0de67494fc68004e7e62f6f2d3bd5ad240f1a2751854b4dc",
  "assets/auxtho-workflow-20261026/flow.7b4b33b5e955e55fd8b349d3d8b03b13de9db37499a7c9671da4f557af309d04.js": "7b4b33b5e955e55fd8b349d3d8b03b13de9db37499a7c9671da4f557af309d04",
  "assets/auxtho-workflow-20261026/flow.css": "0ad88c7bf6e1d9ed11d878cf5c9dc1966815de85919752aaaa14f77e6b641c11",
  "assets/auxtho-workflow-20261026/long-term.9231ce1a38ae212b614d8e637c547add4da12fb6a672537106a2a696ff2a465d.js": "9231ce1a38ae212b614d8e637c547add4da12fb6a672537106a2a696ff2a465d",
  "assets/auxtho-workflow-20261026/long-term.css": "e87440d9ac7260469ef654f6ef2c829b8fa794a8334425273cfa3cb391c23d6d"
}
);
const CANONICAL_PUBLIC_TEXT_EXTENSIONS = new Set(['.css', '.html', '.js', '.json', '.svg', '.txt', '.vtt', '.xml']);
const PUBLIC_FILE_MANIFEST_RELATIVE = 'scripts/release/public-files.json';
const PRIVACY_MANIFEST_PATH = '/assets/proposal/evidence-manifest-20260716.json';
const REVIEWED_PRIVACY_MANIFEST_SHA256 = '9a182c662c8586f55d8ae597c168effb0ac67af6e6120ab0b045cc1c4c76250f';
const APPROVED_LEGACY_BOOTSTRAP = Object.freeze({
  source_sha: '4b2f476c741b771519745930a6ebf244cf5d6433',
  public_file_count: 52,
  public_tree_sha256: 'd90365ebda61477e60ea66a3fe17b165c9c43033ede8cf4e6a8570eaf4fc2105',
});
const APPROVED_HISTORICAL_ROLLBACK_EVIDENCE = Object.freeze({
  '784ec29c658ed08ebccfcb3a107d3c7556262d96': Object.freeze({
    manifest_sha256: 'dc5e5b15347e11b2e3da85df585c0d5b1ab414f37e63b3ce617cced98787e3ec',
    public_file_count: 28,
    public_tree_sha256: '1f87a2bfb982701bbbebb0e3d510590232a70bad552f44678cddf67362a37d9e',
    sidecar_sha256: Object.freeze({
      '/assets/proposal/app-overview-synthetic-replay-20260716.json': 'ebfaf20d13e1660cfc3435f24efce4fe9e0ffa70520700b98239abc0684df38f',
      '/assets/proposal/console-synthetic-workflow-replay-20260716.json': '97076584d54ed5a5b7e9557dd65acd960119ffbaabee44af4db4084652abb2ac',
    }),
  }),
});
const REVIEWED_PUBLIC_HTML_SHA256 = Object.freeze({
  "security/ardamire/records/index.html": "d21c55c94231b07fa3464db8599c38dc63f261e930077b923019f5bfd9ef27e9",
  "security/ardamire/cases/index.html": "d69c6cef080302f6b501c86fd4153e9f5fe2d9e912950d53be5e81a1f5075391",
  'whitecell/development-note-2026-12-11/index.html': '11e880fb2aa20e56fbf18fab8968c533440e8db83211df9782fa3dc006876c73',
  'whitecell/development-note-2026-11-30/index.html': 'fac64791d439b2ec33bc1682da25c6e964111353f227f78069f1499598b0dbdb',
  "charter/defense/index.html": "70a91727026f6192911f25d1cec8a41f68f8b96ef3c98a6436f15c05b9751b6c",
  "charter/index.html": "f9621560025518d35f0f5b68d9a19c98c23a1ceee2bd447de6a7e29870650ce3",
  "products/agent-runner/development-record-2026-10-18/index.html": "808c999b5689de22c1e6c35ce14b2ed18638c9c5b2afebeb7bf6824851b3ab63",
  '404.html': 'f6f0a0ffd811c8a26891eee8779de6459cfda3903482c749dcc9ddf76f8b4d3c',
  'evidence-notes.html': '602b017024df8311b1948f1cc7abf366e37165d6e565822592cc20b815f92640',
  'demo/singapore-source-review/index.html': 'ebd3db38bb700c6028a4ceb493594c22e76552ed888ff0240c0af60f64bf7a83',
  "index.html": "6b1433f5acab9c41fa511ac527021eab21be163bdfc73d5def7867ed14b07a12",
  "products/auxtho/index.html": "b16c35a15db97b69e08b4a3df72663934a955c320b5f4809a829220b6533e51a",
  "products/moirion/index.html": "b9fc748f5ef097f95c70b28d234a22edf4a1b687753d27ab5178973e8e491092",
  "products/agent-runner/index.html": "f4476eec22af77fb4059108936acd9f5289fac7c008a4a1b93d697578a2aa6e3",
  "products/ardamire/index.html": "31c980e181336bc1ca854d9986c78e092c25e90c257c55d175404718cb13258b",
  "whitecell/index.html": "20246b85eadfb5d531a4cefcce22502c72be036de1b80fee04f998e006ee71b3",
  "products/metdol/index.html": "a8f96a7c89be723324fa5784772b5c0431f3709c3c8f394b10c796411a44b3dd",
  'proof/workflow-overview/index.html': 'ea1e5dd636c0976f0b1b50cf3e730ec2478b9d15d6ffe3ff5a447ecdea9114e9',
  'capabilities/ai-review-exception-queue/index.html': '4139c51f029d5c1a98f3bd37d3ce1af254b03a08eee63e380192fffafb3fdc44',
  'capabilities/ardamire-defense-layer/index.html': '2a2585cbfd17f768f57d867a0d9163050b10511a5b4bc69c7a15a17a17d4c4de',
  'capabilities/decision-receipts-audit-history/index.html': '2b8c152a4026201717ec1d55deaf7adf307b4f127f493dd0304af3c508c46831',
  'capabilities/exact-source-traceability/index.html': 'fc86131015b4383b1c6adb988cb7c80fa9f12ac79ec821bc214236dadd446c7e',
  'capabilities/incident-reconstruction-recovery/index.html': 'c50e37f77299bd0036dc7d1320fa5ca2613110a71aedc13e73bbc7bfb2bed134',
  'capabilities/index.html': '00af48577af0b361e825fdc3ee1b33b1a3286b24d01252afed119b6be17cda64',
  'capabilities/regulatory-source-pack/index.html': '9d79239a749b78938b78324ce9d28a969ee1ca116307e79b948ff5aaf6c688c6',
  'lineage/isp/index.html': '56d6bba2ba5b2b45726df44ccc3cbd8695461cba0e6a9e4e97bb31a88bcf617a',
  'privacy.html': '76b9cb6b76ba8742b097ef2fa52ac21b178d9c87f5cf4088c280770d288a6e25',
  'proof/release-core/index.html': '71e17d87654ae1679011a64f58324b1c7dcb6bbc0fa4feddb45a115464ecb070',
  'proof/release-core/transcript/index.html': '0ae990de1ea22dde80e4cc7a9588659667bccf55c99e3a397efecff986692d96',
  'proof/singapore-source-review/index.html': '066df7286c6d9a961a87532b10dc4b8bb261ca87aec1bd47f21e992b527898df',
  'security/ardamire/index.html': '5484ec894dbd9707afa193d3518b4a8b102f5c13c08b7ea4576586f6d045d0f7',
  'story.html': 'a97045c8e2b1326e457c0b29a6afb70687b2e6bc1149cd0c99966c12cf815017',
  'terms.html': 'a51e7ab47056c843e40a06fdcb43aff62449558b7d3c3d515c1606a9ff65b150',
  'verify.html': '679a62d6c2e2f9ff0fdb856bc3ae932ab7ef4066d67f324205a5fcbd13edb857',
});
const REVIEWED_PNG_CHUNKS = new Set(['IHDR', 'sRGB', 'gAMA', 'pHYs', 'IDAT', 'IEND']);
const EVIDENCE_MANIFEST_KEYS = [
  'schema_version',
  'version',
  'scope',
  'attestation_class',
  'attestation_limit',
  'evidence_policy',
  'assets',
  'illustrative_elements',
];
const EVIDENCE_POLICY_KEYS = [
  'surfaces_are_independent',
  'matching_display_sequence_is_deliberate_synthetic_fixture',
  'correlated_customer_run_claimed',
  'live_telemetry_claimed',
  'operating_effectiveness_claimed',
  'production_readiness_claimed',
];
const EVIDENCE_ASSET_COMMON_KEYS = [
  'path',
  'sidecar',
  'sidecar_sha256',
  'sha256',
  'sha256_basis',
  'media_type',
  'dimensions_px',
  'public_derivative',
];
const EVIDENCE_ASSET_TRAILING_KEYS = [
  'surface',
  'captured_on',
  'source_revision',
  'source_revision_publicly_resolvable',
  'source_revision_note',
  'provenance_class',
  'fixture_class',
  'synthetic_only',
  'correlated_run_claimed',
  'fixture_relationship',
];
const EVIDENCE_SIDECAR_COMMON_KEYS = [
  'schema_version',
  'decision',
  'output_path',
  'source_revision',
  'source_revision_publicly_resolvable',
  'source_revision_note',
  'sha256',
  'dimensions_physical_px',
  'public_derivative',
];
const UTF8_DECODER = new TextDecoder('utf-8', { fatal: true });
const BYTE_ORDER_MARKS = [
  Buffer.from([0xef, 0xbb, 0xbf]),
  Buffer.from([0xff, 0xfe, 0x00, 0x00]),
  Buffer.from([0x00, 0x00, 0xfe, 0xff]),
  Buffer.from([0xff, 0xfe]),
  Buffer.from([0xfe, 0xff]),
];

function fail(message) {
  throw new Error(`HOLD: ${message}`);
}

function sha256(bytes) {
  return crypto.createHash('sha256').update(bytes).digest('hex');
}

function publicTreeSha256(root, relativePaths) {
  const rows = [...relativePaths].sort().map((relative) => (
    `${sha256(fs.readFileSync(path.join(root, ...relative.split('/'))))}  ${relative}\n`
  ));
  return sha256(Buffer.from(rows.join(''), 'utf8'));
}

function assertSha(name, value) {
  if (typeof value !== 'string' || !SHA_PATTERN.test(value)) fail(`${name} must be an exact lowercase 40-character SHA`);
  return value;
}

function parseShaList(name, document, requiredSha) {
  let parsed;
  try {
    parsed = JSON.parse(document);
  } catch {
    fail(`${name} must be valid JSON`);
  }
  if (!Array.isArray(parsed) || parsed.length < 1 || parsed.length > 2) fail(`${name} must contain one or two SHAs`);
  parsed.forEach((sha) => assertSha(`${name} entry`, sha));
  if (new Set(parsed).size !== parsed.length || !parsed.includes(requiredSha)) {
    fail(`${name} must be unique and include its site SHA`);
  }
  if (JSON.stringify(parsed) !== JSON.stringify([...parsed].sort())) fail(`${name} must use canonical SHA sort order`);
  return parsed;
}

function relativeFiles(root) {
  const files = [];
  function visit(directory) {
    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
      const fullPath = path.join(directory, entry.name);
      const relative = path.relative(root, fullPath).split(path.sep).join('/');
      if (entry.isSymbolicLink()) fail(`symbolic links are forbidden: ${relative}`);
      if (entry.isDirectory()) visit(fullPath);
      else if (entry.isFile()) files.push(relative);
      else fail(`unsupported filesystem entry: ${relative}`);
    }
  }
  visit(root);
  return files.sort();
}

function validateApprovedLegacyBootstrapSource(sourceRoot, sourceSha) {
  if (sourceSha !== APPROVED_LEGACY_BOOTSTRAP.source_sha) {
    fail('legacy bootstrap packaging is allowed only for the exact approved bootstrap source SHA');
  }
  const publicPaths = relativeFiles(sourceRoot).filter(
    (relative) => !relative.split('/').some((segment) => segment.startsWith('.')),
  );
  if (
    publicPaths.length !== APPROVED_LEGACY_BOOTSTRAP.public_file_count
    || publicTreeSha256(sourceRoot, publicPaths) !== APPROVED_LEGACY_BOOTSTRAP.public_tree_sha256
  ) {
    fail('legacy bootstrap public tree differs from the exact approved artifact bytes');
  }
}

function publicPathFromRelative(relative) {
  return `/${relative.split('/').map((segment) => encodeURIComponent(segment)).join('/')}`;
}

function normalizeManifestPath(value) {
  if (typeof value !== 'string' || !value.startsWith('/')) fail(`unsafe public path: ${String(value)}`);
  let rawDecoded;
  try {
    rawDecoded = decodeURIComponent(value);
  } catch {
    fail(`public path has invalid percent encoding: ${value}`);
  }
  const rawPath = rawDecoded.split(/[?#]/, 1)[0];
  if (rawPath.includes('\\') || rawPath.split('/').some((segment) => segment === '.' || segment === '..')) {
    fail(`public path traversal is forbidden: ${value}`);
  }
  let url;
  try {
    url = new URL(value, 'https://auxtho.invalid');
  } catch {
    fail(`invalid public URL path: ${value}`);
  }
  if (url.origin !== 'https://auxtho.invalid' || url.search || url.hash) fail(`public path must not contain an origin, query, or fragment: ${value}`);
  let decoded;
  try {
    decoded = decodeURIComponent(url.pathname);
  } catch {
    fail(`public path has invalid percent encoding: ${value}`);
  }
  if (decoded.includes('\\') || decoded.split('/').some((segment) => segment === '.' || segment === '..')) {
    fail(`public path traversal is forbidden: ${value}`);
  }
  return url.pathname;
}

function resolveReviewedEvidencePath(outputRoot, value, label) {
  const publicPath = normalizeManifestPath(value);
  if (!publicPath.startsWith('/assets/proposal/')) {
    fail(`${label} must remain inside /assets/proposal/: ${publicPath}`);
  }
  const relative = decodeURIComponent(publicPath.slice(1));
  if (publicPath !== publicPathFromRelative(relative)) {
    fail(`${label} is not a canonical public path: ${value}`);
  }
  const resolved = path.resolve(outputRoot, ...relative.split('/'));
  const relativeToRoot = path.relative(path.resolve(outputRoot), resolved);
  if (relativeToRoot.startsWith('..') || path.isAbsolute(relativeToRoot)) {
    fail(`${label} escapes the staged public artifact: ${publicPath}`);
  }
  return { publicPath, relative, resolved };
}

function jsonValuesEqual(left, right) {
  if (left === right) return true;
  if (Array.isArray(left) || Array.isArray(right)) {
    return Array.isArray(left)
      && Array.isArray(right)
      && left.length === right.length
      && left.every((value, index) => jsonValuesEqual(value, right[index]));
  }
  if (
    left
    && right
    && typeof left === 'object'
    && typeof right === 'object'
  ) {
    const leftKeys = Object.keys(left).sort();
    const rightKeys = Object.keys(right).sort();
    return jsonValuesEqual(leftKeys, rightKeys)
      && leftKeys.every((key) => jsonValuesEqual(left[key], right[key]));
  }
  return false;
}

function assertExactObjectKeys(label, value, expectedKeys) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    fail(`${label} must be an object`);
  }
  const actualKeys = Object.keys(value);
  if (!jsonValuesEqual(actualKeys, expectedKeys)) {
    fail(`${label} must use the exact reviewed schema keys`);
  }
}

function assertStringFields(label, value, fields) {
  for (const field of fields) {
    if (typeof value[field] !== 'string' || value[field].length === 0) {
      fail(`${label}.${field} must be a non-empty string`);
    }
  }
}

function assertStringArray(label, value) {
  if (!Array.isArray(value) || value.length === 0 || value.some((item) => typeof item !== 'string' || item.length === 0)) {
    fail(`${label} must be a non-empty string array`);
  }
}

function assertNumericFixture(label, value, expectedKeys) {
  assertExactObjectKeys(label, value, expectedKeys);
  if (expectedKeys.some((key) => !Number.isInteger(value[key]) || value[key] < 0)) {
    fail(`${label} must contain non-negative integer values`);
  }
}

function parseCanonicalEvidenceJson(bytes, relative, label) {
  const document = decodeCanonicalTextBytes(bytes, relative);
  let value;
  try {
    value = JSON.parse(document);
  } catch {
    fail(`${label} must be valid JSON`);
  }
  if (document !== `${JSON.stringify(value, null, 2)}\n`) {
    fail(`${label} must use canonical JSON without duplicate keys`);
  }
  return value;
}

function parseHistoricalEvidenceJson(bytes, relative, label) {
  const document = decodeCanonicalTextBytes(bytes, relative);
  let value;
  try {
    value = JSON.parse(document);
  } catch {
    fail(`${label} must be valid JSON`);
  }
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    fail(`${label} must be a JSON object`);
  }
  return value;
}

function isApprovedHistoricalRollbackEvidence(sourceSha, manifestSha256) {
  return APPROVED_HISTORICAL_ROLLBACK_EVIDENCE[sourceSha]?.manifest_sha256 === manifestSha256;
}

const PNG_CRC_TABLE = Array.from({ length: 256 }, (_, index) => {
  let crc = index;
  for (let bit = 0; bit < 8; bit += 1) {
    crc = (crc & 1) ? (0xedb88320 ^ (crc >>> 1)) : (crc >>> 1);
  }
  return crc >>> 0;
});

function pngCrc32(bytes) {
  let crc = 0xffffffff;
  for (const byte of bytes) {
    crc = PNG_CRC_TABLE[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function readPngDimensions(bytes, label) {
  const pngSignature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  if (bytes.length < 33 || !bytes.subarray(0, pngSignature.length).equals(pngSignature)) {
    fail(`${label} must be a valid reviewed PNG`);
  }
  let offset = pngSignature.length;
  let chunkIndex = 0;
  let dimensions = null;
  let sawIdat = false;
  let sawIend = false;
  while (offset < bytes.length) {
    if (offset + 12 > bytes.length) fail(`${label} has a truncated PNG chunk`);
    const length = bytes.readUInt32BE(offset);
    const typeStart = offset + 4;
    const dataStart = offset + 8;
    const dataEnd = dataStart + length;
    const crcEnd = dataEnd + 4;
    if (crcEnd > bytes.length) fail(`${label} has a truncated PNG chunk payload`);
    const type = bytes.subarray(typeStart, dataStart).toString('ascii');
    if (!/^[A-Za-z]{4}$/.test(type) || !REVIEWED_PNG_CHUNKS.has(type)) {
      fail(`${label} contains an unreviewed PNG chunk: ${type}`);
    }
    const expectedCrc = bytes.readUInt32BE(dataEnd);
    const actualCrc = pngCrc32(bytes.subarray(typeStart, dataEnd));
    if (actualCrc !== expectedCrc) fail(`${label} has an invalid PNG chunk CRC: ${type}`);
    if (chunkIndex === 0) {
      if (type !== 'IHDR' || length !== 13) fail(`${label} must begin with one valid IHDR chunk`);
      dimensions = [bytes.readUInt32BE(dataStart), bytes.readUInt32BE(dataStart + 4)];
    } else if (type === 'IHDR') {
      fail(`${label} contains more than one IHDR chunk`);
    }
    if (type === 'IDAT') sawIdat = true;
    if (type === 'IEND') {
      if (length !== 0 || sawIend) fail(`${label} has an invalid IEND chunk`);
      sawIend = true;
      offset = crcEnd;
      break;
    }
    offset = crcEnd;
    chunkIndex += 1;
  }
  if (!dimensions || !sawIdat || !sawIend || offset !== bytes.length) {
    fail(`${label} must contain image data and end exactly at IEND`);
  }
  return dimensions;
}

function isReviewedPublicSourcePath(relative) {
  const isReviewedHtml = Object.prototype.hasOwnProperty.call(REVIEWED_PUBLIC_HTML_SHA256, relative);
  const isRootStatic = ['CNAME', 'robots.txt', 'sitemap.xml'].includes(relative);
  return isReviewedHtml || isRootStatic || relative.startsWith('assets/');
}

function readPublicSourcePaths(sourceRoot) {
  const manifestPath = path.join(sourceRoot, ...PUBLIC_FILE_MANIFEST_RELATIVE.split('/'));
  if (!fs.existsSync(manifestPath)) fail(`public file manifest is absent: ${PUBLIC_FILE_MANIFEST_RELATIVE}`);
  const manifestBytes = fs.readFileSync(manifestPath);
  const document = decodeCanonicalTextBytes(manifestBytes, PUBLIC_FILE_MANIFEST_RELATIVE);
  let manifest;
  try {
    manifest = JSON.parse(document);
  } catch {
    fail('public file manifest must be valid JSON');
  }
  if (manifest.schema_version !== 1 || !Array.isArray(manifest.paths) || manifest.paths.length < 1) {
    fail('public file manifest schema is invalid');
  }
  const canonicalDocument = `${JSON.stringify({ schema_version: 1, paths: manifest.paths }, null, 2)}\n`;
  if (document !== canonicalDocument) {
    fail('public file manifest must use exact canonical JSON without duplicate or unknown keys');
  }
  if (JSON.stringify(manifest.paths) !== JSON.stringify([...manifest.paths].sort())) {
    fail('public file manifest paths must use canonical sort order');
  }
  const paths = manifest.paths.map((value) => {
    const publicPath = normalizeManifestPath(value);
    const relative = decodeURIComponent(publicPath.slice(1));
    if (value !== publicPathFromRelative(relative)) fail(`public file manifest path is not canonical: ${value}`);
    if (!isReviewedPublicSourcePath(relative)) fail(`public file path is outside reviewed namespaces: ${value}`);
    if (relative.startsWith('assets/') && !isApprovedAssetType(relative)) {
      fail(`unreviewed public asset type in manifest: ${value}`);
    }
    if (relative === 'assets/release-manifest.json') fail('generated release manifest must not be source-approved');
    return relative;
  });
  if (new Set(paths).size !== paths.length) fail('public file manifest contains duplicate paths');
  return new Set(paths);
}

function pathsWithIndexAliases(relativePaths) {
  const paths = new Set();
  for (const relative of relativePaths) {
    const publicPath = publicPathFromRelative(relative);
    paths.add(publicPath);
    if (relative.endsWith('/index.html')) paths.add(publicPath.slice(0, -'index.html'.length));
  }
  return paths;
}

function sourceCandidatePaths(root) {
  const candidates = relativeFiles(root).filter((relative) => (
    !relative.split('/').some((segment) => segment.startsWith('.'))
    && !relative.startsWith('node_modules/')
    && !relative.startsWith('_site/')
    && !relative.startsWith('_rollback_site/')
    && !relative.startsWith('site-release-provenance/')
    && !relative.startsWith('rollback-release-provenance/')
  ));
  return pathsWithIndexAliases(candidates);
}

function copyFile(sourceRoot, outputRoot, relative) {
  const source = path.join(sourceRoot, ...relative.split('/'));
  const target = path.join(outputRoot, ...relative.split('/'));
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.copyFileSync(source, target, fs.constants.COPYFILE_EXCL);
}

function decodeCanonicalTextBytes(bytes, relative) {
  if (BYTE_ORDER_MARKS.some((mark) => bytes.subarray(0, mark.length).equals(mark))) {
    fail(`public text file must not contain a byte-order mark: ${relative}`);
  }
  if (bytes.includes(0x00)) {
    fail(`public text file must not contain NUL bytes: ${relative}`);
  }
  let document;
  try {
    document = UTF8_DECODER.decode(bytes);
  } catch {
    fail(`public text file must be valid UTF-8: ${relative}`);
  }
  if (bytes.includes(0x0d)) fail(`public text file must use LF-only bytes: ${relative}`);
  return document;
}

function assertCanonicalPublicTextBytes(sourceRoot, relative) {
  const extension = path.posix.extname(relative);
  if (relative !== 'CNAME' && !CANONICAL_PUBLIC_TEXT_EXTENSIONS.has(extension)) return;
  decodeCanonicalTextBytes(fs.readFileSync(path.join(sourceRoot, ...relative.split('/'))), relative);
}

function assertReviewedPublicBinaryBytes(sourceRoot, relative) {
  if ((relative.startsWith('assets/isp-engine-vision/') && !relative.endsWith('.jpg'))
      || relative.startsWith('assets/auxtho-workflow-20261026/') || relative.startsWith('assets/auxtho-insurance-preview/')
      || relative.startsWith('assets/auxtho-overview-20261026/') || relative.startsWith('assets/product-access/draft-example/')) {
    const expected = REVIEWED_WORKFLOW_FILES_SHA256[relative];
    if (!expected || sha256(fs.readFileSync(path.join(sourceRoot, relative))) !== expected) {
      fail('homepage workflow asset differs from exact reviewed bytes: ' + relative);
    }
  }
  if (relative.startsWith('assets/publications-20261018/')) {
    const expected = REVIEWED_PUBLICATION_FILES_SHA256[relative];
    if (!expected || sha256(fs.readFileSync(path.join(sourceRoot, relative))) !== expected) {
      fail('public publication asset differs from its exact reviewed bytes: ' + relative);
    }
  }
  if (relative.startsWith('assets/portfolio-20261009/') || relative.startsWith('assets/whitecell-20261015/')) {
    const expected = REVIEWED_PORTFOLIO_FILES_SHA256[relative];
    if (!expected || sha256(fs.readFileSync(path.join(sourceRoot, relative))) !== expected) {
      fail(`public portfolio file differs from its exact reviewed bytes: ${relative}`);
    }
  }
  if (path.posix.extname(relative) === '.jpg') {
    const expectedHash = REVIEWED_PUBLIC_JPEG_SHA256[relative];
    const bytes = fs.readFileSync(path.join(sourceRoot, ...relative.split('/')));
    if (!expectedHash || sha256(bytes) !== expectedHash) {
      fail(`public JPEG differs from its exact reviewed bytes: ${relative}`);
    }
    if (bytes.length < 4 || !bytes.subarray(0, 2).equals(Buffer.from([0xff, 0xd8]))
      || !bytes.subarray(-2).equals(Buffer.from([0xff, 0xd9]))) {
      fail(`public JPEG does not have a valid JPEG signature boundary: ${relative}`);
    }
    return;
  }
  if (path.posix.extname(relative) !== '.pdf') return;
  const bytes = fs.readFileSync(path.join(sourceRoot, ...relative.split('/')));
  if (bytes.length < 8 || bytes.length > 10 * 1024 * 1024) {
    fail(`public PDF size is outside the reviewed range: ${relative}`);
  }
  if (!bytes.subarray(0, 5).equals(Buffer.from('%PDF-')) || !bytes.subarray(-1024).includes(Buffer.from('%%EOF'))) {
    fail(`public PDF does not have a valid PDF signature boundary: ${relative}`);
  }
}

function stageExplicitPublicFiles(sourceRoot, outputRoot, options = {}) {
  if (fs.existsSync(outputRoot)) fail(`artifact output already exists: ${outputRoot}`);
  fs.mkdirSync(outputRoot, { recursive: false });
  const sourceFiles = relativeFiles(sourceRoot);
  const staged = [];
  const legacyBootstrapRollback = options.mode === 'rollback' && options.legacyBootstrap === true;
  const approvedPublicFiles = legacyBootstrapRollback ? null : readPublicSourcePaths(sourceRoot);

  for (const relative of sourceFiles) {
    if (legacyBootstrapRollback) {
      if (relative.split('/').some((segment) => segment.startsWith('.'))) continue;
      copyFile(sourceRoot, outputRoot, relative);
      staged.push(relative);
      continue;
    }
    const reviewedPublicSource = isReviewedPublicSourcePath(relative);
    const isAsset = relative.startsWith('assets/');
    if (!reviewedPublicSource) {
      if (!relative.includes('/') && relative.endsWith('.html')) {
        fail(`unreviewed public source path: ${relative}`);
      }
      continue;
    }
    if (relative === 'assets/ld-org.json') fail('assets/ld-org.json remains retired while legal identity is unresolved');
    if (relative === 'assets/release-manifest.json') fail('source must not pre-populate generated release manifest');
    if (isAsset && !isApprovedAssetType(relative)) {
      fail(`unreviewed public asset type: ${relative}`);
    }
    if (!approvedPublicFiles.has(relative)) fail(`unreviewed public source path: ${relative}`);
    assertCanonicalPublicTextBytes(sourceRoot, relative);
    assertReviewedPublicBinaryBytes(sourceRoot, relative);
    copyFile(sourceRoot, outputRoot, relative);
    staged.push(relative);
  }

  for (const approved of approvedPublicFiles || []) {
    if (!staged.includes(approved)) fail(`approved public source file is absent: ${approved}`);
  }

  for (const required of ['index.html', 'privacy.html', 'terms.html', '404.html', 'CNAME', 'robots.txt', 'sitemap.xml']) {
    if (!staged.includes(required)) fail(`required public path is absent: ${required}`);
  }
  if (staged.length < 1 || staged.length > 1024) fail('staged public file count is outside the reviewed range');
  return staged.sort();
}

function findScriptSources(document) {
  const parsed = parse5.parse(document);
  const sources = [];
  function visit(node) {
    if (node.nodeName === 'script') {
      const source = (node.attrs || []).find((attribute) => attribute.name === 'src');
      if (source) sources.push(source.value);
    }
    for (const child of node.childNodes || []) visit(child);
  }
  visit(parsed);
  return sources;
}

function findStylesheetSources(document) {
  const parsed = parse5.parse(document);
  const sources = [];
  function visit(node) {
    if (node.nodeName === 'link') {
      const attributes = Object.fromEntries((node.attrs || []).map((attribute) => [attribute.name, attribute.value]));
      if (String(attributes.rel || '').split(/\s+/).includes('stylesheet') && attributes.href) {
        sources.push(attributes.href);
      }
    }
    for (const child of node.childNodes || []) visit(child);
  }
  visit(parsed);
  return sources;
}

function findImageSources(document) {
  const parsed = parse5.parse(document);
  const sources = [];
  function visit(node) {
    const attributes = Object.fromEntries((node.attrs || []).map((attribute) => [attribute.name, attribute.value]));
    if (node.nodeName === 'img' && attributes.src) sources.push(attributes.src);
    if (node.nodeName === 'video' && attributes.poster) sources.push(attributes.poster);
    if (node.nodeName === 'source' && attributes.srcset && /\.(?:png|svg)(?:\?|$)/i.test(attributes.srcset)) {
      for (const candidate of attributes.srcset.split(',')) {
        const source = candidate.trim().split(/\s+/)[0];
        if (source) sources.push(source);
      }
    }
    if (node.nodeName === 'a' && attributes.href && /^\/assets\/.+\.(?:png|svg)(?:\?|$)/i.test(attributes.href)) {
      sources.push(attributes.href);
    }
    for (const child of node.childNodes || []) visit(child);
  }
  visit(parsed);
  return sources;
}

function findMediaSources(document) {
  const parsed = parse5.parse(document);
  const sources = [];
  function visit(node) {
    const attributes = Object.fromEntries((node.attrs || []).map((attribute) => [attribute.name, attribute.value]));
    if (node.nodeName === 'track' && attributes.src) {
      sources.push(attributes.src);
    }
    if (node.nodeName === 'video' && attributes.src && /\.mp4(?:\?|$)/i.test(attributes.src)) {
      sources.push(attributes.src);
    }
    if (node.nodeName === 'source' && attributes.src && /\.mp4(?:\?|$)/i.test(attributes.src)) {
      sources.push(attributes.src);
    }
    for (const child of node.childNodes || []) visit(child);
  }
  visit(parsed);
  return sources;
}

function nodeAttributes(node) {
  return Object.fromEntries((node.attrs || []).map((attribute) => [attribute.name, attribute.value]));
}

function nodeClassList(node) {
  return String(nodeAttributes(node).class || '').split(/\s+/).filter(Boolean);
}

function nodeText(node) {
  if (node.nodeName === '#text') return node.value || '';
  return (node.childNodes || []).map(nodeText).join('');
}

function findDescendants(node, predicate) {
  const matches = [];
  function visit(current) {
    if (predicate(current)) matches.push(current);
    for (const child of current.childNodes || []) visit(child);
  }
  visit(node);
  return matches;
}

function assertReviewedPublicHtml(outputRoot, stagedPublicFiles) {
  const reviewedEntries = Object.entries(REVIEWED_PUBLIC_HTML_SHA256);
  const reviewedPaths = new Set(reviewedEntries.map(([relative]) => relative));
  const stagedHtmlPaths = [...stagedPublicFiles].filter((relative) => relative.endsWith('.html'));
  if (stagedHtmlPaths.some((relative) => !reviewedPaths.has(relative))) {
    fail('staged public HTML must be covered by the reviewed claim contract');
  }
  for (const [relative, expectedHash] of reviewedEntries) {
    if (!stagedPublicFiles.has(relative)) continue;
    const resolved = path.join(outputRoot, ...relative.split('/'));
    if (!fs.existsSync(resolved)) fail(`reviewed public HTML is absent: ${relative}`);
    if (sha256(fs.readFileSync(resolved)) !== expectedHash) {
      fail(`reviewed public HTML differs from its exact approved claim contract: ${relative}`);
    }
  }
}

function validateScriptReferences(outputRoot, mode = 'candidate', legacyBootstrap = false) {
  const references = [];
  const htmlFiles = relativeFiles(outputRoot).filter((relative) => relative.endsWith('.html'));
  for (const htmlPath of htmlFiles) {
    const document = fs.readFileSync(path.join(outputRoot, ...htmlPath.split('/')), 'utf8');
    for (const source of findScriptSources(document)) {
      const url = new URL(source, 'https://auxtho.invalid');
      if (legacyBootstrap && !url.pathname.endsWith('.js')) continue;
      if (url.origin !== 'https://auxtho.invalid' || !source.startsWith('/') || url.hash) {
        fail(`script reference must be an absolute local URL without a fragment: ${htmlPath} -> ${source}`);
      }
      const match = url.pathname.match(SCRIPT_PATH_PATTERN);
      if (mode === 'candidate' && (url.search || !match)) {
        fail(`candidate script URL must be query-free and contain its full SHA-256: ${htmlPath} -> ${source}`);
      }
      if (!/^\/assets\/[A-Za-z0-9._/-]+\.js$/.test(url.pathname)) {
        fail(`script URL path is outside the reviewed assets namespace: ${htmlPath} -> ${source}`);
      }
      const relative = decodeURIComponent(url.pathname.slice(1));
      const scriptPath = path.join(outputRoot, ...relative.split('/'));
      if (!fs.existsSync(scriptPath)) fail(`referenced script is absent: ${source}`);
      const actualHash = sha256(fs.readFileSync(scriptPath));
      const contentAddressed = Boolean(match && !url.search && actualHash === match[1]);
      if (mode === 'candidate' && !contentAddressed) fail(`script filename hash does not match exact bytes: ${source}`);
      references.push({
        html_path: publicPathFromRelative(htmlPath),
        url: source,
        path: url.pathname,
        sha256: actualHash,
        content_addressed: contentAddressed,
      });
    }
  }
  const publishedScripts = relativeFiles(outputRoot).filter((relative) => relative.endsWith('.js'));
  const referenced = new Set(references.map((entry) => decodeURIComponent(entry.path.slice(1))));
  for (const relative of publishedScripts) {
    if (!legacyBootstrap && !referenced.has(relative)) fail(`published JavaScript is not referenced by HTML: ${relative}`);
  }
  return references.sort((left, right) => (
    `${left.html_path}\0${left.url}`.localeCompare(`${right.html_path}\0${right.url}`)
  ));
}

function validateStylesheetReferences(outputRoot, mode = 'candidate') {
  const references = [];
  const htmlFiles = relativeFiles(outputRoot).filter((relative) => relative.endsWith('.html'));
  for (const htmlPath of htmlFiles) {
    const document = fs.readFileSync(path.join(outputRoot, ...htmlPath.split('/')), 'utf8');
    for (const source of findStylesheetSources(document)) {
      const url = new URL(source, 'https://auxtho.invalid');
      if (url.origin !== 'https://auxtho.invalid' || !source.startsWith('/') || url.hash) {
        fail(`stylesheet reference must be an absolute local URL without a fragment: ${htmlPath} -> ${source}`);
      }
      if (!/^\/assets\/[A-Za-z0-9._/-]+\.css$/.test(url.pathname)) {
        fail(`stylesheet URL path is outside the reviewed assets namespace: ${htmlPath} -> ${source}`);
      }
      const relative = decodeURIComponent(url.pathname.slice(1));
      const stylesheetPath = path.join(outputRoot, ...relative.split('/'));
      if (!fs.existsSync(stylesheetPath)) fail(`referenced stylesheet is absent: ${source}`);
      const actualHash = sha256(fs.readFileSync(stylesheetPath));
      const match = source.match(STYLESHEET_URL_PATTERN);
      const contentAddressed = Boolean(match && actualHash === match[2]);
      if (mode === 'candidate' && !contentAddressed) {
        fail(`candidate stylesheet URL must contain the exact SHA-256 bytes: ${htmlPath} -> ${source}`);
      }
      references.push({
        html_path: publicPathFromRelative(htmlPath),
        url: source,
        path: url.pathname,
        sha256: actualHash,
        content_addressed: contentAddressed,
      });
    }
  }
  return references.sort((left, right) => (
    `${left.html_path}\0${left.url}`.localeCompare(`${right.html_path}\0${right.url}`)
  ));
}

function validateImageReferences(outputRoot, mode = 'candidate') {
  const references = [];
  const htmlFiles = relativeFiles(outputRoot).filter((relative) => relative.endsWith('.html'));
  for (const htmlPath of htmlFiles) {
    const document = fs.readFileSync(path.join(outputRoot, ...htmlPath.split('/')), 'utf8');
    for (const source of findImageSources(document)) {
      const url = new URL(source, 'https://auxtho.invalid');
      if (url.origin !== 'https://auxtho.invalid' || !source.startsWith('/') || url.hash) {
        fail(`image reference must be an absolute local URL without a fragment: ${htmlPath} -> ${source}`);
      }
      const relative = decodeURIComponent(url.pathname.slice(1));
      const imagePath = path.join(outputRoot, ...relative.split('/'));
      if (!fs.existsSync(imagePath)) fail(`referenced image is absent: ${source}`);
      const actualHash = sha256(fs.readFileSync(imagePath));
      const match = source.match(IMAGE_URL_PATTERN);
      const contentAddressed = Boolean(match && actualHash === match[2]);
      if (mode === 'candidate' && !contentAddressed) {
        fail(`candidate image URL must contain the exact SHA-256 bytes: ${htmlPath} -> ${source}`);
      }
      references.push({
        html_path: publicPathFromRelative(htmlPath),
        url: source,
        path: url.pathname,
        sha256: actualHash,
        content_addressed: contentAddressed,
      });
    }
  }
  return references.sort((left, right) => (
    `${left.html_path}\0${left.url}`.localeCompare(`${right.html_path}\0${right.url}`)
  ));
}

function validateMediaReferences(outputRoot, mode = 'candidate') {
  const references = [];
  const htmlFiles = relativeFiles(outputRoot).filter((relative) => relative.endsWith('.html'));
  for (const htmlPath of htmlFiles) {
    const document = fs.readFileSync(path.join(outputRoot, ...htmlPath.split('/')), 'utf8');
    for (const source of findMediaSources(document)) {
      const url = new URL(source, 'https://auxtho.invalid');
      if (url.origin !== 'https://auxtho.invalid' || !source.startsWith('/') || url.hash) {
        fail(`media reference must be an absolute local URL without a fragment: ${htmlPath} -> ${source}`);
      }
      const relative = decodeURIComponent(url.pathname.slice(1));
      const mediaPath = path.join(outputRoot, ...relative.split('/'));
      if (!fs.existsSync(mediaPath)) fail(`referenced media is absent: ${source}`);
      const actualHash = sha256(fs.readFileSync(mediaPath));
      const match = source.match(MEDIA_URL_PATTERN);
      const contentAddressed = Boolean(match && actualHash === match[2]);
      if (mode === 'candidate' && !contentAddressed) {
        fail(`candidate media URL must contain the exact SHA-256 bytes: ${htmlPath} -> ${source}`);
      }
      references.push({
        html_path: publicPathFromRelative(htmlPath),
        url: source,
        path: url.pathname,
        sha256: actualHash,
        content_addressed: contentAddressed,
      });
    }
  }
  return references.sort((left, right) => (
    `${left.html_path}\0${left.url}`.localeCompare(`${right.html_path}\0${right.url}`)
  ));
}

function validateHistoricalRollbackEvidence(outputRoot, sourceSha, stagedPublicFiles) {
  const manifestPath = path.join(outputRoot, ...PRIVACY_MANIFEST_PATH.slice(1).split('/'));
  if (!fs.existsSync(manifestPath)) fail('approved historical rollback evidence manifest is absent');

  const manifestBytes = fs.readFileSync(manifestPath);
  const manifestSha256 = sha256(manifestBytes);
  if (!isApprovedHistoricalRollbackEvidence(sourceSha, manifestSha256)) {
    fail('historical rollback evidence is not bound to the exact approved source and manifest');
  }
  const approvedEvidence = APPROVED_HISTORICAL_ROLLBACK_EVIDENCE[sourceSha];
  if (
    stagedPublicFiles.size !== approvedEvidence.public_file_count
    || publicTreeSha256(outputRoot, stagedPublicFiles) !== approvedEvidence.public_tree_sha256
  ) {
    fail('historical rollback public tree differs from the exact approved artifact bytes');
  }

  const manifest = parseHistoricalEvidenceJson(
    manifestBytes,
    PRIVACY_MANIFEST_PATH.slice(1),
    'approved historical rollback evidence manifest',
  );
  if (
    manifest.attestation_class !== 'publisher_self_attestation'
    || manifest.evidence_policy?.surfaces_are_independent !== true
    || manifest.evidence_policy?.matching_display_sequence_is_deliberate_synthetic_fixture !== true
    || manifest.evidence_policy?.correlated_customer_run_claimed !== false
    || manifest.evidence_policy?.live_telemetry_claimed !== false
    || manifest.evidence_policy?.operating_effectiveness_claimed !== false
    || manifest.evidence_policy?.production_readiness_claimed !== false
    || !Array.isArray(manifest.assets)
    || manifest.assets.length !== 2
  ) {
    fail('approved historical rollback evidence weakened its recorded boundaries');
  }

  const surfaces = new Set();
  const imagePaths = new Set();
  const sidecarPaths = new Set();
  for (const asset of manifest.assets) {
    if (
      typeof asset.path !== 'string'
      || typeof asset.sidecar !== 'string'
      || !HASH_PATTERN.test(asset.sha256)
      || !HASH_PATTERN.test(asset.sidecar_sha256)
    ) {
      fail('approved historical rollback evidence contains invalid asset metadata');
    }
    if (
      !['Auxtho App', 'Auxtho Console'].includes(asset.surface)
      || surfaces.has(asset.surface)
      || imagePaths.has(asset.path)
      || sidecarPaths.has(asset.sidecar)
      || !/independent synthetic fixture/i.test(asset.fixture_relationship || '')
      || !/not correlated.*customer run/i.test(asset.fixture_relationship || '')
    ) {
      fail('approved historical rollback evidence has an invalid synthetic fixture binding');
    }
    surfaces.add(asset.surface);
    imagePaths.add(asset.path);
    sidecarPaths.add(asset.sidecar);
    const image = resolveReviewedEvidencePath(outputRoot, asset.path, 'historical rollback evidence image path');
    const sidecar = resolveReviewedEvidencePath(
      outputRoot,
      asset.sidecar,
      'historical rollback evidence sidecar path',
    );
    if (!stagedPublicFiles.has(image.relative) || !stagedPublicFiles.has(sidecar.relative)) {
      fail('approved historical rollback evidence is outside the public file manifest');
    }
    if (!fs.existsSync(image.resolved) || !fs.existsSync(sidecar.resolved)) {
      fail('approved historical rollback evidence asset is absent');
    }
    const actualSidecarSha256 = sha256(fs.readFileSync(sidecar.resolved));
    if (
      sha256(fs.readFileSync(image.resolved)) !== asset.sha256
      || approvedEvidence.sidecar_sha256[asset.sidecar] !== actualSidecarSha256
    ) {
      fail('approved historical rollback evidence asset hash mismatch');
    }
    const sidecarValue = parseHistoricalEvidenceJson(
      fs.readFileSync(sidecar.resolved),
      sidecar.relative,
      'approved historical rollback evidence sidecar',
    );
    if (
      sidecarValue.customer_data_used !== false
      || sidecarValue.output_path !== asset.path
      || sidecarValue.sha256 !== asset.sha256
      || !/independent synthetic fixture/i.test(sidecarValue.fixture_relationship || '')
      || !/not correlated.*customer run/i.test(sidecarValue.fixture_relationship || '')
    ) {
      fail('approved historical rollback evidence sidecar weakened its customer-data boundary');
    }
  }

  return {
    path: PRIVACY_MANIFEST_PATH,
    sha256: manifestSha256,
    historical_approved: true,
    reviewed_candidate_claims_present: false,
    evidence_boundaries: {
      synthetic_only: true,
      customer_data_claimed: false,
      surfaces_are_independent: true,
      correlated_customer_run_claimed: false,
      live_telemetry_claimed: false,
      operating_effectiveness_claimed: false,
      production_readiness_claimed: false,
    },
  };
}

function validatePrivacyAndClaims(
  outputRoot,
  mode,
  legacyBootstrap = false,
  stagedPublicFiles = new Set(),
  sourceSha = null,
) {
  const manifestPath = path.join(outputRoot, ...PRIVACY_MANIFEST_PATH.slice(1).split('/'));
  if (mode === 'rollback' && APPROVED_HISTORICAL_ROLLBACK_EVIDENCE[sourceSha]) {
    return validateHistoricalRollbackEvidence(outputRoot, sourceSha, stagedPublicFiles);
  }
  if (!fs.existsSync(manifestPath)) {
    if (mode === 'rollback' && legacyBootstrap) {
      return { path: null, sha256: null, legacy_absent: true };
    }
    fail('public evidence manifest is absent');
  }
  if (legacyBootstrap) fail('legacy bootstrap rollback unexpectedly contains the candidate evidence manifest');
  const manifestBytes = fs.readFileSync(manifestPath);
  const manifest = parseCanonicalEvidenceJson(
    manifestBytes,
    PRIVACY_MANIFEST_PATH.slice(1),
    'public evidence manifest',
  );
  assertExactObjectKeys('public evidence manifest', manifest, EVIDENCE_MANIFEST_KEYS);
  assertExactObjectKeys('public evidence policy', manifest.evidence_policy, EVIDENCE_POLICY_KEYS);
  assertStringFields('public evidence manifest', manifest, [
    'version',
    'scope',
    'attestation_class',
    'attestation_limit',
  ]);
  if (
    manifest.schema_version !== 1
    || manifest.attestation_class !== 'publisher_self_attestation'
    || manifest.evidence_policy?.surfaces_are_independent !== true
    || manifest.evidence_policy?.matching_display_sequence_is_deliberate_synthetic_fixture !== true
    || manifest.evidence_policy?.correlated_customer_run_claimed !== false
    || manifest.evidence_policy?.live_telemetry_claimed !== false
    || manifest.evidence_policy?.operating_effectiveness_claimed !== false
    || manifest.evidence_policy?.production_readiness_claimed !== false
  ) {
    fail('public evidence manifest weakened its privacy or evidence boundaries');
  }
  if (!Array.isArray(manifest.assets) || manifest.assets.length !== 2) {
    fail('public evidence manifest must contain the exact two reviewed homepage assets');
  }
  if (!Array.isArray(manifest.illustrative_elements) || manifest.illustrative_elements.length !== 1) {
    fail('public evidence manifest must contain the exact reviewed illustrative element');
  }
  for (const element of manifest.illustrative_elements) {
    assertExactObjectKeys('public evidence illustrative element', element, [
      'name',
      'purpose',
      'evidence_status',
      'final_state',
    ]);
    assertStringFields('public evidence illustrative element', element, [
      'name',
      'purpose',
      'evidence_status',
      'final_state',
    ]);
  }
  const declaredEvidencePaths = new Set();
  const reviewedAssets = manifest.assets.map((asset) => {
    const isApp = asset.surface === 'Auxtho App';
    const isConsole = asset.surface === 'Auxtho Console';
    if (!isApp && !isConsole) fail(`public evidence asset has an unreviewed surface: ${String(asset.surface)}`);
    const assetKeys = [
      ...EVIDENCE_ASSET_COMMON_KEYS,
      ...(isApp ? ['public_derivative_note'] : []),
      ...EVIDENCE_ASSET_TRAILING_KEYS,
      ...(isApp ? ['capture_annotation'] : []),
      'fixture_values',
      'validation',
      'does_not_establish',
    ];
    assertExactObjectKeys(`public evidence ${asset.surface} asset`, asset, assetKeys);
    for (const field of ['path', 'sidecar', 'sidecar_sha256', 'sha256', 'fixture_relationship']) {
      if (typeof asset[field] !== 'string' || asset[field].length === 0) {
        fail(`public evidence asset is missing ${field}`);
      }
    }
    assertStringFields(`public evidence ${asset.surface} asset`, asset, [
      'sha256_basis',
      'media_type',
      'surface',
      'captured_on',
      'source_revision_note',
      'provenance_class',
      'fixture_class',
    ]);
    if (isApp) {
      assertStringFields('public evidence Auxtho App asset', asset, [
        'public_derivative_note',
        'capture_annotation',
      ]);
    }
    if (
      asset.sha256_basis !== 'raw file bytes'
      || asset.media_type !== 'image/png'
      || asset.source_revision !== null
      || asset.source_revision_publicly_resolvable !== false
      || asset.provenance_class !== 'publisher_self_attestation'
      || asset.public_derivative !== isApp
    ) {
      fail(`public evidence asset metadata is outside the reviewed schema: ${asset.path}`);
    }
    const fixtureKeys = isApp
      ? ['needs_review', 'blocked', 'ready_for_release', 'released', 'in_progress', 'released_today', 'total']
      : ['review_attention', 'critical_signals', 'synthetic_customer_records', 'active_synthetic_bootstraps'];
    assertNumericFixture(`public evidence ${asset.surface} fixture_values`, asset.fixture_values, fixtureKeys);
    assertStringArray(`public evidence ${asset.surface} validation`, asset.validation);
    assertStringArray(`public evidence ${asset.surface} does_not_establish`, asset.does_not_establish);
    if (!HASH_PATTERN.test(asset.sha256) || !HASH_PATTERN.test(asset.sidecar_sha256)) {
      fail(`public evidence asset hashes must be exact lowercase SHA-256 values: ${asset.path}`);
    }
    const image = resolveReviewedEvidencePath(outputRoot, asset.path, 'public evidence image path');
    const sidecarFile = resolveReviewedEvidencePath(outputRoot, asset.sidecar, 'public evidence sidecar path');
    if (path.posix.extname(image.publicPath) !== '.png' || path.posix.extname(sidecarFile.publicPath) !== '.json') {
      fail(`public evidence assets must bind a PNG image to a JSON sidecar: ${asset.path}`);
    }
    for (const declared of [image.publicPath, sidecarFile.publicPath]) {
      if (declaredEvidencePaths.has(declared)) fail(`public evidence path is declared more than once: ${declared}`);
      declaredEvidencePaths.add(declared);
    }
    if (!stagedPublicFiles.has(image.relative) || !stagedPublicFiles.has(sidecarFile.relative)) {
      fail(`public evidence image and sidecar must be listed in the public file manifest: ${asset.path}`);
    }
    if (!fs.existsSync(image.resolved) || !fs.existsSync(sidecarFile.resolved)) {
      fail(`public evidence asset or sidecar is absent: ${asset.path}`);
    }
    const imageBytes = fs.readFileSync(image.resolved);
    const sidecarBytes = fs.readFileSync(sidecarFile.resolved);
    if (sha256(imageBytes) !== asset.sha256) fail(`public evidence image hash mismatch: ${asset.path}`);
    if (sha256(sidecarBytes) !== asset.sidecar_sha256) {
      fail(`public evidence sidecar hash mismatch: ${asset.sidecar}`);
    }
    let sidecar;
    sidecar = parseCanonicalEvidenceJson(
      sidecarBytes,
      sidecarFile.relative,
      `public evidence ${asset.surface} sidecar`,
    );
    const expectedFixtureClass = 'independent_synthetic_fixture';
    const expectedFixtureRelationship = 'Independent synthetic fixture; no correlated cross-surface or customer run is claimed.';
    if (
      sidecar.customer_data_used !== false
      || sidecar.fixture_class !== expectedFixtureClass
      || sidecar.synthetic_only !== true
      || sidecar.correlated_run_claimed !== false
      || asset.fixture_class !== expectedFixtureClass
      || asset.synthetic_only !== true
      || asset.correlated_run_claimed !== false
      || sidecar.fixture_relationship !== expectedFixtureRelationship
      || asset.fixture_relationship !== expectedFixtureRelationship
    ) {
      fail(`public evidence sidecar weakened the independent synthetic boundary: ${asset.sidecar}`);
    }
    if (
      sidecar.output_path !== image.publicPath
      || sidecar.sha256 !== asset.sha256
      || !jsonValuesEqual(sidecar.fixture_summary, asset.fixture_values)
    ) {
      fail(`public evidence sidecar is not bound to its declared image and fixture summary: ${asset.sidecar}`);
    }
    const sidecarKeys = [
      ...EVIDENCE_SIDECAR_COMMON_KEYS,
      ...(isApp ? ['public_derivative_note', 'capture_time_utc'] : []),
      'fixture_summary',
      'customer_data_used',
      'fixture_class',
      'synthetic_only',
      'correlated_run_claimed',
      ...(isApp ? ['capture_annotation'] : []),
      'fixture_relationship',
      'claim_boundary',
    ];
    assertExactObjectKeys(`public evidence ${asset.surface} sidecar`, sidecar, sidecarKeys);
    assertStringFields(`public evidence ${asset.surface} sidecar`, sidecar, [
      'decision',
      'output_path',
      'source_revision_note',
      'sha256',
      'fixture_class',
      'fixture_relationship',
      'claim_boundary',
    ]);
    if (isApp) {
      assertStringFields('public evidence Auxtho App sidecar', sidecar, [
        'public_derivative_note',
        'capture_time_utc',
        'capture_annotation',
      ]);
    }
    const expectedDecision = isApp
      ? 'PUBLIC_SYNTHETIC_APP_CAPTURE_READY'
      : 'PUBLIC_SYNTHETIC_CONSOLE_CAPTURE_READY';
    if (
      sidecar.schema_version !== 1
      || sidecar.decision !== expectedDecision
      || sidecar.source_revision !== null
      || sidecar.source_revision_publicly_resolvable !== false
      || sidecar.public_derivative !== isApp
    ) {
      fail(`public evidence sidecar metadata is outside the reviewed schema: ${asset.sidecar}`);
    }
    assertNumericFixture(`public evidence ${asset.surface} fixture_summary`, sidecar.fixture_summary, fixtureKeys);
    if (
      !Array.isArray(asset.dimensions_px)
      || asset.dimensions_px.length !== 2
      || asset.dimensions_px.some((dimension) => !Number.isInteger(dimension) || dimension < 1)
      || !jsonValuesEqual(readPngDimensions(imageBytes, asset.path), asset.dimensions_px)
      || !jsonValuesEqual(sidecar.dimensions_physical_px, asset.dimensions_px)
    ) {
      fail(`public evidence image dimensions do not match the manifest and sidecar: ${asset.path}`);
    }
    return { asset, sidecar };
  });
  const homepage = fs.readFileSync(path.join(outputRoot, 'index.html'), 'utf8');
  // The company portfolio replaces the first buyer story, not its retained evidence.
  // Keep the exact previous App/Console claim and privacy contract on its named archive route.
  const evidencePage = /data-company-portfolio/.test(homepage) ? 'proof/workflow-overview/index.html' : 'index.html';
  if (!stagedPublicFiles.has(evidencePage)) fail('reviewed workflow evidence page is absent');
  const index = fs.readFileSync(path.join(outputRoot, evidencePage), 'utf8');
  const parsedIndex = parse5.parse(index);
  const evidenceCards = findDescendants(parsedIndex, (node) => (
    node.tagName === 'article' && nodeClassList(node).includes('evidence-surface-card')
  ));
  if (evidenceCards.length !== 2) {
    fail('homepage must contain exactly two reviewed evidence surface cards');
  }
  const expectedHeadings = {
    'Auxtho App': [
      'Auxtho App - Human review workspace',
      'Governed review states rendered in the App',
      'The human review workspace',
      'Review the document and supporting evidence',
      'Review the work and make the decision',
    ],
    'Auxtho Console': [
      'Auxtho Console - Operator oversight',
      'Operator attention rendered in the Console',
      'The operator oversight surface',
      'See what needs attention',
    ],
  };
  for (const { asset } of reviewedAssets) {
    const cardsForSurface = evidenceCards.filter((card) => (
      nodeAttributes(card)['data-evidence-surface'] === asset.surface
    ));
    if (cardsForSurface.length !== 1) {
      fail(`homepage must contain exactly one evidence card for ${asset.surface}`);
    }
    const card = cardsForSurface[0];
    const headings = findDescendants(card, (node) => node.tagName === 'h3');
    const images = findDescendants(card, (node) => node.tagName === 'img');
    const mediaLinks = findDescendants(card, (node) => (
      node.tagName === 'a' && nodeClassList(node).includes('proposal-surface-media')
    ));
    const expectedReference = `${asset.path}?sha256=${asset.sha256}`;
    if (
      headings.length !== 1
      || !expectedHeadings[asset.surface].includes(nodeText(headings[0]).trim())
      || images.length !== 1
      || nodeAttributes(images[0]).src !== expectedReference
      || mediaLinks.length !== 1
      || nodeAttributes(mediaLinks[0]).href !== expectedReference
    ) {
      fail(`homepage evidence card must bind ${asset.surface} to its exact reviewed heading and image`);
    }
  }
  const homepageEvidencePaths = new Set(findImageSources(index)
    .map((source) => new URL(source, 'https://auxtho.invalid').pathname)
    .filter((publicPath) => publicPath.startsWith('/assets/proposal/') && publicPath.endsWith('.png')));
  const manifestEvidencePaths = new Set(reviewedAssets.map(({ asset }) => asset.path));
  if (
    homepageEvidencePaths.size !== manifestEvidencePaths.size
    || [...homepageEvidencePaths].some((publicPath) => !manifestEvidencePaths.has(publicPath))
  ) {
    fail('public evidence manifest image set must exactly match the homepage evidence images');
  }
  const reviewedSurfaces = new Set(reviewedAssets.map(({ asset }) => asset.surface));
  if (reviewedSurfaces.size !== 2 || !reviewedSurfaces.has('Auxtho App') || !reviewedSurfaces.has('Auxtho Console')) {
    fail('public evidence manifest must contain exactly one App asset and one Console asset');
  }
  if (mode === 'candidate') {
    if (
      !/synthetic workflow/i.test(index)
      || /not live telemetry|no customer data|not production/i.test(index)
      || /evidence-manifest-20260716\.json/i.test(index)
    ) {
      fail('homepage must label synthetic workflow media once, avoid defensive front-page copy, and keep raw fixture metadata behind the human-readable evidence page');
    }
  }
  if (sha256(manifestBytes) !== REVIEWED_PRIVACY_MANIFEST_SHA256) {
    fail('public evidence manifest differs from the exact reviewed evidence contract');
  }
  if (mode === 'candidate') assertReviewedPublicHtml(outputRoot, stagedPublicFiles);
  if (mode === 'candidate') {
    const terms = fs.readFileSync(path.join(outputRoot, 'terms.html'), 'utf8');
    if (!/Public Site Notice/.test(terms) || /agree to be bound|binding terms|Terms of Service/i.test(terms)) {
      fail('terms.html must remain a non-contractual Public Site Notice');
    }
  }
  return {
    path: PRIVACY_MANIFEST_PATH,
    sha256: sha256(manifestBytes),
    evidence_boundaries: {
      synthetic_only: reviewedAssets.every(({ asset, sidecar }) => (
        asset.fixture_class === 'independent_synthetic_fixture'
        && asset.synthetic_only === true
        && asset.correlated_run_claimed === false
        && sidecar.customer_data_used === false
        && sidecar.fixture_class === 'independent_synthetic_fixture'
        && sidecar.synthetic_only === true
        && sidecar.correlated_run_claimed === false
      )),
      customer_data_claimed: reviewedAssets.some(({ sidecar }) => sidecar.customer_data_used !== false),
      surfaces_are_independent: manifest.evidence_policy.surfaces_are_independent,
      correlated_customer_run_claimed: manifest.evidence_policy.correlated_customer_run_claimed,
      live_telemetry_claimed: manifest.evidence_policy.live_telemetry_claimed,
      operating_effectiveness_claimed: manifest.evidence_policy.operating_effectiveness_claimed,
      production_readiness_claimed: manifest.evidence_policy.production_readiness_claimed,
    },
  };
}

function readRetiredPaths(manifestPath) {
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  if (manifest.schema_version !== 1 || !Array.isArray(manifest.paths)) fail('retired path manifest schema is invalid');
  const paths = manifest.paths.map(normalizeManifestPath);
  if (new Set(paths).size !== paths.length) fail('retired path manifest contains duplicate paths');
  return paths;
}

function writeJson(filePath, value) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, `${JSON.stringify(value, null, 2)}\n`, { flag: 'wx' });
}

function writeProvenance(outputRoot, provenanceRoot, releaseManifest, metadata) {
  if (fs.existsSync(provenanceRoot)) fail(`provenance output already exists: ${provenanceRoot}`);
  fs.mkdirSync(provenanceRoot, { recursive: false });
  const publicFiles = relativeFiles(outputRoot);
  const digestLines = publicFiles.map((relative) => (
    `${sha256(fs.readFileSync(path.join(outputRoot, ...relative.split('/'))))}  ./${relative}`
  ));
  fs.writeFileSync(path.join(provenanceRoot, 'public-files-sha256.txt'), `${digestLines.join('\n')}\n`, { flag: 'wx' });
  fs.copyFileSync(
    path.join(outputRoot, 'robots.txt'),
    path.join(provenanceRoot, 'robots.txt'),
    fs.constants.COPYFILE_EXCL,
  );
  writeJson(path.join(provenanceRoot, 'release-manifest.json'), releaseManifest);
  fs.writeFileSync(
    path.join(provenanceRoot, 'must-be-absent-public-paths.txt'),
    `${releaseManifest.must_be_absent_public_paths.join('\n')}\n`,
    { flag: 'wx' },
  );
  const provenance = {
    schema_version: 2,
    publication_mode: metadata.mode,
    source_sha: metadata.sourceSha,
    previous_approved_source_sha: metadata.previousSha,
    rollback_of_source_sha: metadata.rollbackOfSha || null,
    repository: metadata.repository,
    workflow_run_id: metadata.runId,
    workflow_run_attempt: Number(metadata.runAttempt),
    artifact_name: metadata.artifactName,
    digest_algorithm: 'sha256',
    digest_manifest: 'public-files-sha256.txt',
    release_manifest_sha256: sha256(fs.readFileSync(path.join(outputRoot, 'assets', 'release-manifest.json'))),
    public_file_count: publicFiles.length,
    removed_public_path_count: releaseManifest.removed_public_paths.length,
    must_be_absent_public_path_count: releaseManifest.must_be_absent_public_paths.length,
  };
  writeJson(path.join(provenanceRoot, 'provenance.json'), provenance);
  return provenance;
}

function buildArtifact(options) {
  const sourceRoot = path.resolve(options.sourceRoot);
  const previousSourceRoot = path.resolve(options.previousSourceRoot);
  const outputRoot = path.resolve(options.outputRoot);
  const provenanceRoot = path.resolve(options.provenanceRoot);
  const sourceSha = assertSha('source SHA', options.sourceSha);
  const previousSha = assertSha('previous approved source SHA', options.previousSha);
  if (!['candidate', 'rollback'].includes(options.mode)) fail('publication mode must be candidate or rollback');
  const rollbackOfSha = options.mode === 'rollback' ? assertSha('rollback-of source SHA', options.rollbackOfSha) : null;
  const declaredSourceShas = parseShaList('declared site source SHAs', options.compatibleJson, sourceSha);
  if (options.mode === 'candidate' && JSON.stringify(declaredSourceShas) !== JSON.stringify([previousSha, sourceSha].sort())) {
    fail('candidate declaration must be the canonical sorted legacy/candidate SHA pair');
  }
  const legacyBootstrap = options.legacyBootstrap === true;
  if (legacyBootstrap && options.mode !== 'rollback') fail('legacy bootstrap packaging is allowed only for rollback');
  if (legacyBootstrap) validateApprovedLegacyBootstrapSource(sourceRoot, sourceSha);
  const staged = stageExplicitPublicFiles(sourceRoot, outputRoot, { mode: options.mode, legacyBootstrap });
  const scriptReferences = validateScriptReferences(outputRoot, options.mode, legacyBootstrap);
  const stylesheetReferences = legacyBootstrap ? [] : validateStylesheetReferences(outputRoot, options.mode);
  const imageReferences = legacyBootstrap ? [] : validateImageReferences(outputRoot, options.mode);
  const mediaReferences = legacyBootstrap ? [] : validateMediaReferences(outputRoot, options.mode);
  const privacyManifest = validatePrivacyAndClaims(
    outputRoot,
    options.mode,
    legacyBootstrap,
    new Set(staged),
    sourceSha,
  );

  const generatedPaths = new Set(['/release.json', '/assets/release-manifest.json']);
  const publishedRoutes = pathsWithIndexAliases(staged);
  for (const generated of generatedPaths) publishedRoutes.add(generated);
  const previousCandidates = sourceCandidatePaths(previousSourceRoot);
  const currentCandidates = sourceCandidatePaths(sourceRoot);
  const explicitRetired = readRetiredPaths(options.retiredManifestPath);
  const removed = new Set(explicitRetired);
  for (const candidate of previousCandidates) if (!publishedRoutes.has(candidate)) removed.add(candidate);
  const nonPublicSource = new Set();
  for (const candidate of currentCandidates) if (!publishedRoutes.has(candidate)) nonPublicSource.add(candidate);
  const mustBeAbsent = new Set([...removed, ...nonPublicSource]);
  for (const published of publishedRoutes) {
    removed.delete(published);
    nonPublicSource.delete(published);
    mustBeAbsent.delete(published);
  }

  const releaseManifest = {
    schema_version: 2,
    publication_mode: options.mode,
    source_sha: sourceSha,
    previous_approved_source_sha: previousSha,
    compatible_backend_site_shas: declaredSourceShas,
    declared_site_source_shas: declaredSourceShas,
    rollback_of_source_sha: rollbackOfSha,
    script_references: scriptReferences,
    stylesheet_references: stylesheetReferences,
    image_references: imageReferences,
    media_references: mediaReferences,
    privacy_manifest: privacyManifest,
    evidence_boundaries: {
      synthetic_only: privacyManifest.evidence_boundaries?.synthetic_only ?? false,
      customer_data_claimed: privacyManifest.evidence_boundaries?.customer_data_claimed ?? false,
      surfaces_are_independent: privacyManifest.evidence_boundaries?.surfaces_are_independent ?? false,
      correlated_customer_run_claimed: privacyManifest.evidence_boundaries?.correlated_customer_run_claimed ?? false,
      live_telemetry_claimed: privacyManifest.evidence_boundaries?.live_telemetry_claimed ?? false,
      operating_effectiveness_claimed: privacyManifest.evidence_boundaries?.operating_effectiveness_claimed ?? false,
      production_readiness_claimed: privacyManifest.evidence_boundaries?.production_readiness_claimed ?? false,
      reviewed_candidate_claims_present: (
        privacyManifest.reviewed_candidate_claims_present ?? !legacyBootstrap
      ),
    },
    planned_site_sha_transition: {
      bridge_site_sha: options.mode === 'candidate' ? previousSha : sourceSha,
      final_site_sha: sourceSha,
      rollback_site_sha: options.mode === 'candidate' ? previousSha : sourceSha,
    },
    removed_public_paths: [...removed].sort(),
    non_public_source_paths: [...nonPublicSource].sort(),
    must_be_absent_public_paths: [...mustBeAbsent].sort(),
  };
  const releaseManifestPath = path.join(outputRoot, 'assets', 'release-manifest.json');
  writeJson(releaseManifestPath, releaseManifest);
  const releaseManifestHash = sha256(fs.readFileSync(releaseManifestPath));
  const release = {
    schema_version: 2,
    publication_mode: options.mode,
    source_sha: sourceSha,
    previous_approved_source_sha: previousSha,
    compatible_backend_site_shas: declaredSourceShas,
    declared_site_source_shas: declaredSourceShas,
    planned_site_sha_transition: releaseManifest.planned_site_sha_transition,
    rollback_of_source_sha: rollbackOfSha,
    release_manifest: { path: '/assets/release-manifest.json', sha256: releaseManifestHash },
    privacy_manifest: privacyManifest,
  };
  writeJson(path.join(outputRoot, 'release.json'), release);
  const provenance = writeProvenance(outputRoot, provenanceRoot, releaseManifest, {
    mode: options.mode,
    sourceSha,
    previousSha,
    rollbackOfSha,
    repository: options.repository,
    runId: options.runId,
    runAttempt: options.runAttempt,
    artifactName: options.artifactName,
  });
  return { release, releaseManifest, provenance };
}

function parseArguments(argv) {
  if (argv[0] !== 'build') fail('first argument must be build');
  const options = {};
  for (let index = 1; index < argv.length; index += 2) {
    const key = argv[index];
    if (!key?.startsWith('--') || argv[index + 1] === undefined) fail(`invalid argument: ${String(key)}`);
    options[key.slice(2)] = argv[index + 1];
  }
  const required = [
    'source', 'previous-source', 'output', 'provenance', 'source-sha', 'previous-sha',
    'compatible-json', 'mode', 'retired-manifest', 'artifact-name',
  ];
  for (const key of required) if (!options[key]) fail(`missing --${key}`);
  return {
    sourceRoot: options.source,
    previousSourceRoot: options['previous-source'],
    outputRoot: options.output,
    provenanceRoot: options.provenance,
    sourceSha: options['source-sha'],
    previousSha: options['previous-sha'],
    compatibleJson: options['compatible-json'],
    mode: options.mode,
    rollbackOfSha: options['rollback-of-sha'],
    legacyBootstrap: options['legacy-bootstrap'] === 'true',
    retiredManifestPath: options['retired-manifest'],
    artifactName: options['artifact-name'],
    repository: process.env.GITHUB_REPOSITORY || 'local/auxtho-site',
    runId: process.env.GITHUB_RUN_ID || 'local',
    runAttempt: process.env.GITHUB_RUN_ATTEMPT || '1',
  };
}

if (require.main === module) {
  try {
    const result = buildArtifact(parseArguments(process.argv.slice(2)));
    process.stdout.write(
      `public-artifact mode=${result.release.publication_mode} source=${result.release.source_sha} files=${result.provenance.public_file_count}\n`,
    );
  } catch (error) {
    process.stderr.write(`${error.message}\n`);
    process.exitCode = 1;
  }
}

module.exports = {
  buildArtifact,
  findScriptSources,
  findStylesheetSources,
  findImageSources,
  findMediaSources,
  normalizeManifestPath,
  isApprovedHistoricalRollbackEvidence,
  sha256,
  sourceCandidatePaths,
  validateScriptReferences,
  validateStylesheetReferences,
  validateImageReferences,
  validateMediaReferences,
};
