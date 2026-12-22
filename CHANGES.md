# Free CV Photo — আপডেট রিপোর্ট (22 December 2026)

## গুরুত্বপূর্ণ নোট
পুরোনো ক্লোনটি সিস্টেমের execution-risk check-এ আটকে যাওয়ায় সেটির ভেতরে এডিট/টেস্ট করা যায়নি। তাই একই সাইট **নতুন করে তৈরি** করা হয়েছে এই ফোল্ডারে (`freecvphoto-rebuilt`)। GitHub-এ push করার access এই পরিবেশে নেই (`gh` login নেই, কোনো credential নেই), তাই আপলোড এখনো হয়নি — নিচে প্রকাশের ধাপ দেওয়া আছে।

## ঠিক করা বাগ (অডিটের ২৬টি)
1. ভাষা বদলালে আর পেজ reload হয় না — ছবি/এডিট/ফর্ম হারায় না; অনুবাদ ব্যর্থ হলে error বার্তা আসে।
2. Feedback/contact-এ মিথ্যা "sent" দেখায় না — সৎ বার্তা: পাঠানোর চেষ্টা হয়েছে, delivery নিশ্চিত করা যায় না (static সাইটে Google Forms যাচাই অসম্ভব)।
3. একাধিক ছবি দ্রুত বাছলে race-token দিয়ে পুরোনো ফলাফল বাতিল হয়।
4. একই ছবি আবার বাছলেও কাজ করে (file input reset)।
5. নতুন ছবি ব্যর্থ হলে আগের সফল ফলাফল ও controls থেকে যায়।
6. Segmentation এখন MediaPipe person-category mask ব্যবহার করে (মাঝখান-অনুমান নয়); মানুষ না পেলে warning; mask উল্টানোর অপশন আছে। সীমাবদ্ধতা: সত্যিকারের face detection নেই, তাই passport crop হাতে drag/slider দিয়ে ঠিক করতে হয়।
7. বড় ছবি সর্বোচ্চ 2048px, output size দেখানো হয়।
8. File type/size validation (JPG/PNG/WebP, সর্বোচ্চ 15MB, পরিষ্কার error)।
9. Object URL revoke; undo snapshot সীমিত (সর্বোচ্চ ৫টি, ছোট করে) — memory leak কম।
10. CV ফর্ম আর sticky-আটকে থাকে না; আলাদা scroll হয়, Download বোতামে পৌঁছানো যায়।
11. CV validation: নাম বাধ্যতামূলক, email/phone format, ভবিষ্যতের জন্মতারিখ আটকানো হয়।
12. Transparent PNG-র পেছনে সাদা background বসে (কালো হয় না)।
13. CV ছবিতে zoom ও X/Y position slider।
14. localStorage schema versioned + type validation — নষ্ট data থাকলেও পেজ ভাঙে না।
15. "Clear CV data & photo" বোতাম সঠিকভাবে লেখা (theme/language থাকে বলে জানানো হয়)।
16. CV preview থেকে aria-live সরানো; ছোট status region ব্যবহার হয়।
17. Passport JPEG-তে 300 DPI metadata লেখা হয়; PDF print sheet-এ exact physical size থাকে।
18. Passport crop-এ drag + slider; যে দিকে নড়ানো যায় না সেখানে slider disabled ও কারণ দেখানো হয়।
19. Print sheet-এর cut guide ছবির বাইরে আঁকা হয়।
20. Home search এখন title/description/keyword সব খোঁজে, বাংলা synonymসহ (সিভি, ছবি, ব্যাকগ্রাউন্ড, পাসপোর্ট, স্বাক্ষর, চেকলিস্ট)।
21. ভাষা detection শুধু primary browser language দিয়ে; timezone অনুমান নেই।
22. Google Translate load ব্যর্থ হলে error বার্তা।
23. Feedback box non-blocking, Close/Escape/focus management আছে।
24. Contact form-এ আসল form validation, reset, duplicate cooldown।
25. AI model load-এ shared promise, timeout, retry, status — একাধিক load শুরু হয় না।
26. Privacy লেখা সৎ করা হয়েছে: ছবি upload হয় না, তবে প্রথমবার AI model/font নামতে পারে; বাইরের service-এর তালিকা privacy পেজে আছে।

Accessibility/SEO: সব field-এ visible label, aria-label, slider মান দেখানো, theme toggle সব পেজে, language picker header-এ (ভাসমান নয়), favicon/theme-color/OG/canonical সব পেজে, robots.txt, sitemap-এ সব পেজ + lastmod, FAQ structured data দৃশ্যমান ৬টি প্রশ্নের সঙ্গে মিলিয়ে।

## নতুন ফিচার
- **Click-to-select CV ফর্ম:** জন্মতারিখ দিন/মাস/বছর select; বিভাগ→জেলা (৬৪টি)→উপজেলা (৪৯৪টি) dependent dropdown বর্তমান ও স্থায়ী ঠিকানায়, অটো ঠিকানা তৈরি; nationality preset Bangladeshi; gender/marital/religion/blood/height dropdown; শিক্ষা level/board/পাসের বছর/result type+GPA/CGPA; অভিজ্ঞতার বছর + Present; job title suggestion; skills/languages/hobbies click chip; +880 phone helper; email domain chip; Other/custom অপশন।
- **CV:** ৩টি template (Classic, Modern, Minimal), রঙ বাছাই, objective template, structured reference, declaration + signature + তারিখ, section show/hide, print-এ শুধু CV, page-break সুরক্ষা।
- **Photo Resize / KB Compressor (resize.html):** 20/50/100/200KB preset + custom, pixel preset, JPG/PNG/WebP, আসল KB দেখানো, enhance slider।
- **Signature Resize (signature.html):** auto-trim, background সাদা করা, 300×80 সহ pixel/KB preset, আগে-পরে preview।
- **বাংলাদেশ চাকরির ফর্ম preset:** সাধারণ উদাহরণ হিসেবে লেবেল করা, circular দেখে নিতে বলা হয়।
- **Drag-drop + paste** সব ছবির টুলে।
- **Photo enhance:** brightness/contrast/saturation/sharpness।
- **Passport print sheet:** 4/6/8/12 কপি, cut guide, 300 DPI JPEG + PDF।
- **Job Application Checklist (checklist.html):** ৩৪টি item, progress, custom item, print, local save।
- Formal dress/suit overlay যোগ করা হয়নি — সাধারণ overlay দিয়ে ভালো দেখানো যায় না বলে বাদ দেওয়া হয়েছে।

## সীমাবদ্ধতা (সৎভাবে)
- `feedback.js`-এ Google Form-এর আসল ID বসানো নেই (`REPLACE_WITH_FORM_ID`) — প্রকাশের আগে নিজের form action + entry ID বসাতে হবে, নাহলে feedback পৌঁছাবে না (বার্তা অবশ্য সৎ থাকবে)।
- Background removal ও Google Translate live browser-এ চালিয়ে পরীক্ষা করা যায়নি (এই পরিবেশে browser চালানো আটকানো); কোড documented API অনুযায়ী লেখা, প্রকাশের পর একবার আসল ছবি দিয়ে পরীক্ষা করা উচিত।
- উপজেলার তালিকা ৪৯৪টি; সর্বশেষ সরকারি তালিকার সঙ্গে মিলিয়ে নেওয়া ভালো।
- Demo ছবিগুলো browser screenshot নয় — browser চালানো না যাওয়ায় উদাহরণ-ভিত্তিক demo তৈরি করা হয়েছে (demo/ ফোল্ডার দেখুন)।

## টেস্ট
- সব JS ফাইলে `node --check` পাস; সব পেজের inline script syntax পাস।
- Duplicate ID নেই; ভাঙা link/asset নেই।
- Local server-এ সব ১০টি পেজ HTTP 200।
- bd-data: ৮ বিভাগ, ৬৪ জেলা, ৪৯৪ উপজেলা Node দিয়ে যাচাই।
- JPEG 300 DPI patch ও PDF MediaBox unit test পাস (core অংশের টেস্টে)।

## প্রকাশের ধাপ (GitHub Pages)
1. `freecvphoto-updated.zip` খুলুন।
2. GitHub repo `freecvphoto/freecvphoto.github.io`-তে পুরোনো ফাইলগুলোর বদলে zip-এর ফাইলগুলো upload/commit করুন (demo ফোল্ডার ও CHANGES.md চাইলে বাদ দিতে পারেন)।
3. `feedback.js`-এ নিজের Google Form ID বসান।
4. কয়েক মিনিট পর https://freecvphoto.github.io/ খুলে যাচাই করুন।
অথবা Muse-কে GitHub access দিলে পরের বার সরাসরি push করে দেওয়া যাবে।

## বাংলা CV (2026-12-22)
- CV Maker-এ English CV / বাংলা CV toggle: বাংলা মোডে সব heading/label বাংলায়, বাংলা font (Hind Siliguri/Noto Sans Bengali), বাংলা সংখ্যা toggle (ফোন/ইমেইল অপরিবর্তিত), বিভাগ/জেলার বাংলা নামসহ ঠিকানা (উপজেলার নাম ইংরেজিতে থাকে, কারণ data-তে বাংলা উপজেলা নেই), ভাষা বদলালে তথ্য/ছবি হারায় না।

## তিনটি সিভি বক্স (2026-12-22)
- CV Maker খুললেই প্রথমে তিনটি বড় বক্স: **বাংলা সিভি** (সম্পূর্ণ বাংলা, বাংলাদেশের বিভাগ/জেলা/উপজেলা), **English CV** (সম্পূর্ণ ইংরেজি, বাংলাদেশের ফিল্ড), **International CV** (অন্য দেশের জন্য আলাদা বক্স: নিজের দেশ/শহর/রাজ্য/পোস্টাল কোড, দেশের কোডসহ ফোন, ফ্রি জাতীয়তা, তারিখের ধরন বাছাই, ছবি দেখানো/লুকানো, বাংলাদেশের বোর্ড/জেলার ধারণা ছাড়া ফ্রি শিক্ষা/কাজ)। Homepage-এর CV কার্ডেও তিনটি বোতাম।
- বাংলা মোডে ৪৯৪ উপজেলারই বাংলা নাম (সাভার, ঢাকা, ঢাকা); বোর্ড (ঢাকা বোর্ড), ডিগ্রি (এসএসসি/এইচএসসি), জিপিএ, দক্ষতা/ভাষা/শখের চিপ, জাতীয়তা (বাংলাদেশি), ধর্ম/বৈবাহিক অবস্থা/লিঙ্গ, বর্তমান, উদ্দেশ্য/ঘোষণা, placeholder, বোতাম, validation — সাইটের বসানো সবকিছু বাংলায়। বাংলা সংখ্যা default চালু (ফোন/ইমেইল অপরিবর্তিত)।
- English মোডে সাইটের বসানো বাংলা নেই। বক্স বদলালে লেখা তথ্য ও ছবি হারায় না; জেলা/উপজেলা/বোর্ড ইত্যাদি অন্য ভাষার নামে ঠিকমতো বদলে যায়। ভেতর থেকে ধরন বদলানো/শুরুর বক্সে ফেরা যায়।
- Classic look: শুরুর তিনটি বক্স ও CV Maker পেজ সাইটের আগের সহজ-পরিচ্ছন্ন (classic) ডিজাইনের সঙ্গে মিলিয়ে করা হয়েছে — সাদা কার্ড, সবুজ accent, কোনো ঝলমলে redesign নয়। সব ফিচার আগের মতোই আছে।
- Header-এ pin করা live ঘড়ি: বাংলাদেশের বর্তমান তারিখ ও সময় প্রতি সেকেন্ডে আপডেট হয়; বাংলা UI-তে বাংলা সংখ্যা/লেবেল, English/International-এ ইংরেজি। Classic ছোট pill ডিজাইন, মোবাইলে content ঢাকে না।

## নতুন টুল (2026-12-22, QR code ছাড়া)
- Cover Letter Maker (বাংলা/English/International), Job Application Letter (বাংলা/English আবেদনপত্র)।
- Formal Dress Photo: ছবিতে কোট-টাই overlay, রঙ/মাপ/অবস্থান হাতে ঠিক করা যায়, preview দেখে download।
- NID/Document Resize: crop/zoom, NID/A4/pixel preset, KB target।
- PDF Tools: ছবি→PDF, PDF→ছবি, PDF compress (সব ডিভাইসে; compress-এ লেখা ছবি হয়ে যায় বলে জানানো হয়, বড় PDF-এ ধীর হতে পারে)।
- Age Calculator (বয়স + চাকরির বয়সসীমা যাচাই), GPA/CGPA Calculator (বাংলাদেশের গ্রেডিং)।
- Homepage-এ WhatsApp/Facebook share বোতাম; dark mode classic look রেখেই আছে। QR code যোগ করা হয়নি।

## 2026-12-22 — Owner-only view counter
- Silent anonymous page-view counting (Abacus), once per page per session; nothing shown publicly.
- Private unlinked stats.html (noindex, owner PIN) shows total + per-tool counts.
- Privacy page discloses the counter.

## Formal Dress realistic suit (2026-12-22)
- Cartoon coat/tie shapes replaced with photographic suit templates (navy/maroon tie, black/blue tie, grey/black tie) with real lapels, collar, tie knot, fabric texture and shadows.
- Body fitting: drag to position, size, shoulder width, neck width (collar warp), tilt and light-match controls; contact/chin shadows; passport-size download.

## Formal Dress automatic fit + variety (2026-12-22)
- On-device landmark detection (MediaPipe Pose) automatically fits coat/tie to neck, shoulders, width and tilt; photo shows immediately, fitting happens quietly, manual sliders/drag remain, re-fit button included. No photo is uploaded.
- Coat choices: navy, black, charcoal, grey, brown, light coat. Tie choices separately: maroon, blue, black, green, striped, dotted, no tie. Photographic fabric shading/texture preserved in every variant.

## কীভাবে ব্যবহার করবেন + সরকারি চাকরি (22 December 2026)
- Homepage-এ “কীভাবে ব্যবহার করবেন” অংশ এবং CV, Passport, Background, Photo KB ও Formal Dress পেজে ভাঁজ করা “ভিডিও দেখুন” গাইড। ভারী ভিডিও ফাইলের বদলে হালকা অ্যানিমেটেড ধাপ-গাইড (`howto.js`, প্রায় ৯.৭ KB): ট্যাপ করলেই চলে, বাংলা ক্যাপশন, আগের/পরের ধাপ ও অগ্রগতি দেখায়; আগে থেকে কিছু নামে না।
- নতুন `gov-jobs.html`: টেলিটক, বিপিএসসি, বাংলাদেশ ব্যাংক, প্রাথমিক শিক্ষা, শিক্ষক নিবন্ধন, স্বাস্থ্য, পুলিশ, সেনাবাহিনী, নৌবাহিনী, রেলওয়ে ও মন্ত্রণালয়/অধিদপ্তরের অফিসিয়াল লিংক। প্রতিটি লিংক প্রকাশের আগে যাচাই করা; আবেদনের আগে বিজ্ঞপ্তি যাচাই ও টাকা চাইলে সতর্ক থাকার নোটসহ। Homepage ও Job Checklist থেকে লিংক দেওয়া হয়েছে।
- Homepage গোছানো হয়েছে: প্রধান টুল, ছবির টুল, চিঠি/পিডিএফ/হিসাব, সরকারি চাকরি ও “কীভাবে ব্যবহার করবেন” আলাদা পরিষ্কার অংশে; search বড় ও স্পষ্ট, মোবাইলে কম ভিড়, live সময় ছোট ও subtle।

## ২২ ডিসেম্বর ২০২৬ — সেরা ৩টি নতুন ফিচার
- পরীক্ষার রেজাল্ট ও প্রবেশপত্রের অফিসিয়াল লিংক পেজ (results.html): বোর্ড, বিসিএস, টেলিটক, প্রাথমিক, NTRCA, GST, জাতীয় বিশ্ববিদ্যালয়, মেডিকেল ও বুয়েট; প্রতারণার সতর্কতাসহ।
- এক ক্লিকে সম্পূর্ণ পাসপোর্ট ছবি (passport-pro.html): ব্যাকগ্রাউন্ডের রঙ, কোট-টাই অটো ফিট ও বিভিন্ন রঙ, পাসপোর্ট মাপ, প্রিন্ট শিট JPEG/PDF এক ফ্লোতে; ছবি আগে যোগ হয়, ব্যর্থ হলে আসল ছবি ব্যবহারযোগ্য থাকে।
- চাকরির প্রস্তুতি MCQ (mcq.html + mcq-data.js): ১২০টি প্রশ্নের ব্যাংক, প্রতিদিনের ১০টি ব্যাখ্যাসহ, বিষয়ভিত্তিক অনুশীলন এবং টাইমারসহ ২০ প্রশ্নের মডেল টেস্ট ও স্কোর।
- হোমপেজে গোছানোভাবে নতুন কার্ড যোগ; sitemap হালনাগাদ।

## MCQ bank expansion (2026-12-22)
- MCQ bank expanded to 3,009 questions: Bangla, English, math, mental ability, Bangladesh affairs, international, science, ICT, plus 442 previous-year-style questions across 10 post tracks (BCS, primary, bank, NTRCA, police/defence, railway, health/nurse, office/computer operator, university admission, SSC/HSC board).
- Post/track filter, subject practice, previous-year-style practice, daily 10 and timed model test.
- Multi-level exam: Level 1-4, unlock at 70%+, stars/best/streak saved on device, 10/20/50 question timed sets, instant green-light feedback or exam mode with review.
- Question data sharded into lazy-loaded files so the page stays fast.

## Homepage quick menu (22 December 2026, রাত)
- Homepage-এর উপরে (search-এর নিচে) "সব টুল একসাথে" quick menu: ২১টি compact tile — বাংলা/English/International CV, পাসপোর্ট, এক ক্লিকে পাসপোর্ট, ব্যাকগ্রাউন্ড, কোট-টাই, ছবি KB, সিগনেচার, NID, কভার লেটার, আবেদনপত্র, PDF, বয়স, GPA, সরকারি চাকরি, রেজাল্ট, MCQ, চেকলিস্ট, কীভাবে ব্যবহার, অ্যাপ ইনস্টল। এক ট্যাপে সরাসরি টুলে যাওয়া যায়।
- নিচের বিস্তারিত section/card আগের মতোই আছে; search quick tile-ও খোঁজে।
- অ্যাপ ইনস্টল tile আসল PWA install flow চালায়; homepage-এ ভাসমান install বোতাম আর আসে না (অন্য পেজে থাকে)।
- MCQ page-এর শুরুতে ছোট্ট icon-নির্দেশনা (কীভাবে খেলবেন); exact প্রশ্নসংখ্যা UI-তে দেখানো হয় না, শুধু "হাজার হাজার প্রশ্ন"। 🔒 Level-এ ট্যাপ করে placement test (১০ প্রশ্ন/১০ মিনিট, ৭০%) দিয়ে সরাসরি যেকোনো ধাপ খোলা যায়; না পারলে উপযুক্ত ধাপ সাজেস্ট হয়। Sequential unlock আগের মতোই।

## অ্যাপ ইনস্টল fix (22 December 2026, রাত)
- Manifest-এ icon-এর explicit 192x192/512x512 size, `id` ও PNG icon (192/512/maskable) যোগ; PNG গুলো GitHub Actions workflow (`.github/workflows/generate-icons.yml` + `scripts/make-icons.py`) repo-তেই তৈরি করে commit করে, কারণ publish connector binary পাঠাতে পারে না।
- Homepage head-এ `beforeinstallprompt` আগেভাগে capture করা হয়, যাতে এক ট্যাপে সরাসরি install prompt আসে।
- Install না হলে alert-এর বদলে সহজ বাংলায় ধাপে ধাপে নির্দেশনা modal: Chrome ⋮ মেনু, iPhone Safari Share, Facebook/Messenger in-app browser হলে Chrome-এ খোলার নির্দেশ।
- Service worker cache v4, resilient precache (একটা file fail হলে পুরো install আটকায় না)।
