# ফায়ারউড সিস্টেম অটোমেশন — সম্পূর্ণ গাইডলাইন (বাংলা)

এই ডকুমেন্টটি পড়লে পুরো প্রজেক্টের প্রতিটা ফোল্ডার, প্রতিটা ফাইল কী কাজ করে এবং সবকিছু একসাথে কীভাবে চলে — তা বুঝে ফেলা যাবে। ইংরেজি ভার্সনের জন্য `README.md` দেখুন — এখানে সেটার আরও বিস্তারিত, ধাপে-ধাপে বাংলা ব্যাখ্যা দেওয়া হলো।

---

## ১. এই প্রজেক্টটা আসলে কী

এটা একটা **Playwright** দিয়ে বানানো end-to-end (E2E) টেস্ট স্যুট, যেটা Firewood System (একটা ERP-এর মতো ওয়েব অ্যাপ্লিকেশন — client/supplier ম্যানেজমেন্ট, sales, accounting) এর আসল, লাইভ ট্রায়াল সাইটের বিপরীতে ব্রাউজার অটোমেশন চালিয়ে টেস্ট করে। অর্থাৎ, টেস্টগুলো সত্যিকারের ব্রাউজার খুলে, সত্যিকারের ডেটা তৈরি করে, সত্যিকারের সাইটে গিয়ে ক্লিক-টাইপ করে যাচাই করে যে ফিচারগুলো ঠিকমতো কাজ করছে কিনা।

---

## ২. ফোল্ডার স্ট্রাকচার — কোথায় কী আছে

```
firewood-system-automation/
├── pages/              → Page Object Model (UI-এর সাথে কথা বলার লজিক)
├── tests/              → আসল টেস্ট ফাইলগুলো
├── test-data/factories/→ টেস্ট ডেটা তৈরি ও সেভ করার লজিক
├── utils/              → কমন, জেনেরিক হেল্পার (কোনো নির্দিষ্ট মডিউলের সাথে বাঁধা না)
├── fixtures/files/     → আপলোড করার জন্য ছবি (avatar/attachment টেস্টে ব্যবহৃত)
├── scripts/            → নতুন মডিউলের ডিফল্ট ফাইল বানানোর স্ক্রিপ্ট (scaffold-module.js)
├── data/               → টেস্ট চলার সময় জেনারেট হওয়া লগ (গিট-এ ট্র্যাক হয় না)
├── playwright/.auth/   → লগইন সেশন সেভ থাকে এখানে (গিট-এ ট্র্যাক হয় না)
├── .github/workflows/  → CI পাইপলাইন (GitHub Actions)
├── playwright.config.js→ Playwright-এর মূল কনফিগারেশন
├── eslint.config.js    → কোড-স্টাইল/লিন্ট রুল
└── .env / .env.example → গোপন তথ্য (ফোন/ইমেইল/পাসওয়ার্ড) — .env গিট-এ যায় না
```

নিচে প্রতিটা ফোল্ডার আলাদাভাবে ভেঙে ব্যাখ্যা করা হলো।

---

### ২.১ `pages/` — Page Object Model (POM)

এখানে থাকে UI-এর প্রতিটা স্ক্রিন/পেজের locator (বাটন, ইনপুট, টেবিল) আর সেগুলো নিয়ে কী করা যায় (ক্লিক করা, লিখা, ভেরিফাই করা) — এমন ক্লাস। টেস্ট ফাইলগুলো নিজে সরাসরি `page.click(...)` লিখে না, বরং এই page object-এর মেথড কল করে। এতে UI বদলালে একটা জায়গা ঠিক করলেই সব টেস্ট ঠিক হয়ে যায়।

```
pages/
├── base.page.js                          ← সব page object-এর "বাবা" ক্লাস
├── components/
│   ├── data-table.component.js           ← টেবিলের row খুঁজে বের করা + row-এর action মেনু (edit/delete) ক্লিক করার কমন লজিক
│   └── multiselect.component.js          ← ড্রপডাউন থেকে র‍্যান্ডম অপশন বেছে নেওয়ার কমন লজিক
└── modules/
    ├── login/login.page.js               ← লগইন পেজ (identifier → Next → password → Login)
    ├── dashboard/dashboard.page.js       ← ড্যাশবোর্ড শেল (warehouse বদলানো, logout, theme toggle)
    ├── client/client.page.js             ← ক্লায়েন্ট তৈরি/এডিট/ডিলিট/due adjust
    ├── supplier/supplier.page.js         ← সাপ্লায়ার তৈরি/এডিট
    └── sale/sale.page.js                 ← সেল তৈরি/ডিলিট, স্টক কোয়ান্টিটি পড়া
```

**`base.page.js`** — এটা সবচেয়ে গুরুত্বপূর্ণ ফাইল। এখানে আছে:
- `clickElement()`, `fillInput()` — এলিমেন্ট দৃশ্যমান হওয়া পর্যন্ত অপেক্ষা করে তারপর ক্লিক/ফিল করে, আর প্রতিটা অ্যাকশন লগ করে।
- `waitForElement()`, `isElementVisible()`, `isElementHidden()` — কোনো এলিমেন্টের অবস্থা চেক করার জন্য।
- `selectRandomDropdownOption()` — ভেতরে ভেতরে `multiselect.component.js`-কে কল করে।
- `waitWithRetry()` — কোনো কাজ ব্যর্থ হলে কয়েকবার চেষ্টা করার লজিক।

**`pages/modules/*/`-এর প্রতিটা page object** `BasePage`-কে extend করে (`extends BasePage`), তাই উপরের সব হেল্পার মেথড ওদের ভেতরেও সরাসরি ব্যবহার করা যায় (`this.clickElement(...)` — নিজে থেকে আবার লিখতে হয় না)।

**`components/` কেন আলাদা করা হয়েছে** — আগে `ClientPage`, `SupplierPage`, `SalePage`-এ একই "row খুঁজে বের করে action ক্লিক করা" আর "ড্রপডাউন থেকে র‍্যান্ডম অপশন বাছাই করা" লজিক প্রায় হুবহু কপি-পেস্ট করা ছিল ৭-৮ জায়গায়। এখন সেটা একবার লিখে সবাই শেয়ার করে।

---

### ২.২ `tests/` — আসল টেস্ট ফাইল

```
tests/
├── auth.setup.js                          ← একবার লগইন করে সেশন সেভ করে রাখে
└── modules/
    ├── login/login.spec.js                ← লগইন-সংক্রান্ত সব টেস্ট (positive/negative/security) (TC_01–TC_12)
    ├── client/
    │   ├── client-test-helpers.js         ← "clients পেজে যাও" — কমন হেল্পার ফাংশন
    │   ├── client-create.spec.js          ← ক্লায়েন্ট তৈরি করার টেস্ট (TC_01–TC_04)
    │   ├── client-edit.spec.js            ← ক্লায়েন্ট এডিট/due adjust করার টেস্ট (TC_05–TC_08)
    │   └── client-delete.spec.js          ← ক্লায়েন্ট ডিলিট করার টেস্ট (TC_09)
    ├── supplier/
    │   ├── supplier-test-helpers.js
    │   ├── supplier-create.spec.js        ← সাপ্লায়ার তৈরি করার টেস্ট (TC_01–TC_04)
    │   └── supplier-edit.spec.js          ← সাপ্লায়ার এডিট করার টেস্ট (TC_05)
    └── sale/
        ├── sale-test-helpers.js           ← warehouse বদলে sales পেজে যাওয়ার হেল্পার
        └── sale.spec.js                   ← সেল তৈরি/ডিলিট + স্টক ও জার্নাল এন্ট্রি ভেরিফাই (TC_01–TC_04)
```

**`auth.setup.js` কীভাবে কাজ করে** — এটা Playwright-এর একটা বিশেষ "setup project"। `playwright.config.js`-এ বলা আছে যে `chromium` প্রজেক্ট চলার আগে এই ফাইলটা একবার চলবে (`dependencies: ['auth setup']`)। এটা একবার লগইন করে ব্রাউজারের সেশন/কুকি `playwright/.auth/user.json`-এ সেভ করে রাখে। এরপর `client`/`supplier`/`sale`-এর সব টেস্ট এই সেভ করা সেশন (`storageState`) ব্যবহার করে সরাসরি লগইন থাকা অবস্থায় শুরু হয় — প্রতিটা টেস্টে আলাদা করে লগইন করতে হয় না। শুধু `login.spec.js` এই সেশন ব্যবহার করে না, কারণ ওটার কাজই হলো লগইন ফ্লো নিজে টেস্ট করা।

**একটা টেস্ট ফাইল কীভাবে সাজানো** (`client-create.spec.js` উদাহরণ হিসেবে):
1. `test-data/factories/client.factory.js` থেকে `generateClientData()` দিয়ে র‍্যান্ডম ক্লায়েন্ট ডেটা বানায়।
2. `client-test-helpers.js`-এর `goToClients(page)` দিয়ে ক্লায়েন্ট পেজে যায়।
3. `ClientPage`-এর মেথড (`openAddModal()`, `fillClientForm()`, `saveClient()`) কল করে ফর্ম পূরণ করে সেভ করে।
4. `expect(...)` দিয়ে সাকসেস মেসেজ/UI স্টেট ভেরিফাই করে।
5. টেস্ট পাস করলে `saveClient()` দিয়ে ডেটাটা `data/clientData.json`-এ লগ করে রাখে (পরে চোখে দেখার জন্য)।

---

### ২.২.১ টেস্ট কেসের নাম লেখার নিয়ম (নেমিং কনভেনশন)

প্রতিটা `test(...)` এর নাম সবসময় এই ফরম্যাটে লেখা হয়:

```
TC_XX - বর্ণনা @ট্যাগ১ @ট্যাগ২
```

- **`TC_XX`** — আন্ডারস্কোর দিয়ে, দুই ডিজিটে (`TC_01`, `TC_02`, ... `TC_12`)। ড্যাশ-কোলন ফরম্যাট (`TC-01:`) ব্যবহার করা হয় না — সব ফাইলে একই ফরম্যাট থাকা লাগবে।
- **` - `** — নম্বর আর বর্ণনার মাঝে স্পেস-ড্যাশ-স্পেস।
- **বর্ণনা** — সংক্ষেপে কী টেস্ট করা হচ্ছে, ছোট হাতের অক্ষরে শুরু নয়, একটা পূর্ণ বাক্যের মতো (Capital দিয়ে শুরু)।
- **ট্যাগ** — সবশেষে, অন্তত একটা priority ট্যাগ (`@smoke` বা `@regression`) + একটা মডিউল ট্যাগ (`@client`, `@supplier`, `@sale`, `@login`)।

**নম্বরিং কীভাবে চলে:**
- একই মডিউলের একাধিক ফাইল থাকলে (যেমন `client-create.spec.js`, `client-edit.spec.js`, `client-delete.spec.js`), নম্বর পুরো মডিউল জুড়ে একটানা চলে — প্রতিটা ফাইলে আবার ১ থেকে শুরু হয় না। যেমন client মডিউলে: create (TC_01–TC_04) → edit (TC_05–TC_08) → delete (TC_09)।
- একটামাত্র ফাইলের মডিউলে (যেমন `login.spec.js`, `sale.spec.js`), নম্বর সেই ফাইলের ভেতরে টেস্টগুলো যে ক্রমে লেখা আছে, ঠিক সেই ক্রমেই ১ থেকে শুরু হয় — `describe` ব্লক যেভাবে সাজানো, নম্বরও সেভাবেই সাজাতে হবে (মাঝখানে এলোমেলো নম্বর রাখা যাবে না)।

উদাহরণ: `test('TC_02 - Create client with mandatory fields only @smoke @client', ...)`

---

### ২.৩ `test-data/factories/` — টেস্ট ডেটা তৈরি ও সেভ

```
test-data/factories/
├── client.factory.js     ← generateClientData() + saveClient()
├── supplier.factory.js   ← generateSupplierData() + saveSupplier()
└── sale.factory.js       ← generateSaleData() + saveSale()
```

প্রতিটা ফাইলে দুইটা কাজ:
- **`generate*Data()`** — `@faker-js/faker` লাইব্রেরি দিয়ে র‍্যান্ডম, বাস্তবসম্মত নাম/ফোন/ইমেইল/ঠিকানা বানায় (প্রতিবার আলাদা ডেটা, যাতে একই ডেটা দিয়ে বারবার তৈরি করতে গিয়ে "already exists" এর মতো এরর না আসে)।
- **`save*()`** — টেস্ট পাস করলে সেই ডেটাটা `utils/saveData.js`-এর জেনেরিক হেল্পার দিয়ে `data/*.json` ফাইলে যোগ করে রাখে।

"generate" আর "save" একই ফাইলে কেন? — কারণ দুইটাই একই জিনিস (যেমন: ক্লায়েন্ট ডেটা) নিয়ে কাজ করে। আগে এগুলো `utils/` ফোল্ডারে আলাদা আলাদা ফাইলে ছিল, যেটা অপ্রয়োজনীয়ভাবে ছড়ানো ছিল।

---

### ২.৪ `utils/` — জেনেরিক, কমন ইউটিলিটি

```
utils/
├── config.js       ← .env থেকে সেটিংস/ক্রেডেনশিয়াল পড়ে, না থাকলে এরর দেয়
├── constants.js    ← টাইমআউট, এন্ডপয়েন্ট, অ্যালার্ট মেসেজ ইত্যাদি ধ্রুবক মান
├── logger.js       ← কনসোলে সুন্দর করে ধাপে-ধাপে লগ প্রিন্ট করার ক্লাস
└── saveData.js     ← "JSON ফাইলে ডেটা যোগ করো" — জেনেরিক লজিক (কোনো নির্দিষ্ট এন্টিটির সাথে বাঁধা না)
```

এই ফোল্ডারে শুধু সেই জিনিসগুলোই থাকে যেগুলো **client/supplier/sale-নির্দিষ্ট না**, পুরো প্রজেক্ট জুড়ে ব্যবহার হয়।

**`config.js` কীভাবে কাজ করে** — `VALID_PHONE`, `VALID_EMAIL`, `VALID_PASSWORD` — এই তিনটা `.env`-এ না থাকলে প্রোগ্রাম সাথে সাথে এরর দিয়ে থেমে যায় (silently ভুল ক্রেডেনশিয়াল ব্যবহার করে না)। বাকি (wrong/invalid ভ্যালুগুলো, যেগুলো ইচ্ছাকৃতভাবে ভুল টেস্ট করার জন্য) না থাকলে একটা ডিফল্ট মান ব্যবহার করে।

---

### ২.৫ `fixtures/files/` — আপলোড ফাইল

`joel.jpg`, `lion.jpg`, `paris.jpg`, `rdr.jpg`, `uncharted.jpg` — এই ছবিগুলো ক্লায়েন্ট/সাপ্লায়ারের avatar আর attachment আপলোড টেস্ট করার সময় ব্যবহার হয় (`clientPage.uploadAvatar('joel.jpg')` এভাবে)।

---

### ২.৬ `data/` — জেনারেটেড লগ (গিট-এ যায় না)

`clientData.json`, `supplierData.json`, `saleData.json` — প্রতিবার টেস্ট রান করলে এখানে নতুন এন্ট্রি যোগ হতে থাকে। এগুলো সোর্স কোড না, তাই `.gitignore`-এ রাখা আছে — গিট-এ কমিট হয় না।

---

### ২.৭ `scripts/` — নতুন মডিউল স্ক্যাফোল্ড করা

নতুন একটা মডিউল (যেমন `warehouse`) যোগ করতে গেলে একসাথে `pages/`, `tests/`, আর `test-data/factories/` — এই তিন জায়গায় ফাইল বানাতে হয়, প্রতিটার নিজস্ব ডিফল্ট বয়লারপ্লেট আছে। এই পুরো কাজটা একটা কমান্ড দিয়ে করা যায়:

```bash
npm run scaffold:module -- <module-name>
# অথবা নাম না দিয়ে চালালে, স্ক্রিপ্টই জিজ্ঞেস করবে
npm run scaffold:module
```

স্ক্রিপ্টটা যেসব তথ্য কোড থেকে বের করা সম্ভব না (plural ফর্ম, sidebar-এর test-id), শুধু সেগুলোই ইন্টারঅ্যাক্টিভভাবে জিজ্ঞেস করে, তারপর বানায়:

- `pages/modules/<name>/<name>.page.js` — `BasePage` extend করা, navigation/table/modal locator রেডি, আসল ফর্ম ফিল্ডের জায়গায় `TODO` কমেন্ট
- `tests/modules/<name>/<name>-test-helpers.js` — `goTo<Name>s()` হেল্পার
- `tests/modules/<name>/<name>-create.spec.js` — শুরু করার মতো `TC_01`/`TC_02` (ট্যাগ + auto-save লজিক সহ)
- `test-data/factories/<name>.factory.js` — `generate<Name>Data()` / `save<Name>()`
- `.gitignore`-এ `data/<name>Data.json` এন্ট্রি যোগ করে দেয়

এটা কখনো আগে থেকে থাকা ফাইল ওভাররাইট করে না — কোনো মডিউলের জন্য আবার চালালে শুধু যা মিসিং সেটাই বানাবে। চালানোর পর আসল test-id/ফর্ম ফিল্ড বসিয়ে, `tests/modules/peoples/client/`-এর মতো এডিট/ডিলিট টেস্ট যোগ করে সম্পূর্ণ করতে হবে।

---

### ২.৮ কনফিগারেশন ফাইলগুলো

- **`playwright.config.js`** — সব টেস্টের বেস কনফিগ। লক্ষণীয়: `CI` এনভায়রনমেন্ট ভ্যারিয়েবল থাকলে (GitHub Actions-এ) ব্রাউজার হেডলেস (invisible) চলে, লোকালে ডিফল্টভাবে ভিজিবল/স্লো-মোশনে চলে যাতে চোখে দেখা যায়। `workers: 1` মানে টেস্টগুলো একটার পর একটা চলে, প্যারালালি না — কারণ সবগুলো একটাই শেয়ার্ড লাইভ ট্রায়াল অ্যাকাউন্টের ডেটা বদলায়।
- **`eslint.config.js`** — কোড-স্টাইল যাচাই করে (`npm run lint`), Playwright-নির্দিষ্ট রুলও আছে (যেমন hardcoded wait ব্যবহার করলে ধরিয়ে দেয়)।
- **`.env` / `.env.example`** — `.env.example`-এ শুধু নমুনা/ভুয়া মান থাকে (গিট-এ থাকে), আসল ক্রেডেনশিয়াল থাকে `.env`-এ (গিট-এ যায় না)।
- **`.github/workflows/playwright.yml`** — GitHub-এ কোড পুশ/PR দিলে স্বয়ংক্রিয়ভাবে lint চালায়, তারপর `@smoke` ট্যাগের টেস্টগুলো চালায়।

---

## ৩. সবকিছু একসাথে কীভাবে চলে (একটা টেস্ট রান হওয়ার পুরো ফ্লো)

ধরা যাক আপনি চালালেন: `npx playwright test tests/modules/peoples/client/client-create.spec.js`

1. Playwright প্রথমে **`auth setup`** প্রজেক্ট চালায় (`tests/auth.setup.js`) — এটা `LoginPage` ব্যবহার করে লগইন করে, সেশন সেভ করে `playwright/.auth/user.json`-এ।
2. এরপর **`chromium`** প্রজেক্ট চালু হয়, যেটা ধাপ ১-এর সেভ করা সেশন লোড করে নেয় (`storageState`) — তাই এখন থেকে ব্রাউজার আগে থেকেই লগইন থাকা অবস্থায় শুরু হয়।
3. `client-create.spec.js` ফাইলটা রান হয়:
   - `client-test-helpers.js` থেকে `goToClients(page)` কল হয় → ড্যাশবোর্ডে গিয়ে সাইডবার থেকে Clients পেজে যায়।
   - `client.factory.js` থেকে `generateClientData()` কল হয়ে র‍্যান্ডম ডেটা তৈরি হয়।
   - `ClientPage`-এর মেথডগুলো (যেগুলো ভেতরে `BasePage`-এর `clickElement`/`fillInput` ব্যবহার করে, আর ড্রপডাউনের জন্য `multiselect.component.js` ব্যবহার করে) দিয়ে ফর্ম পূরণ ও সাবমিট হয়।
   - `expect(...)` দিয়ে "Successfully Saved" মেসেজ ভেরিফাই হয়।
   - টেস্ট পাস করলে `saveClient()` কল হয়ে ডেটাটা `data/clientData.json`-এ লগ হয়।
4. পুরো রান শেষে `playwright-report/`-এ একটা HTML রিপোর্ট তৈরি হয় (`npm run test:report` দিয়ে দেখা যায়)।

**`sale.spec.js`-এ একটু আলাদা** — সেল তৈরি করার আগে ও পরে `SalePage.readStockQty()` দিয়ে স্টকের বর্তমান পরিমাণ পড়ে নেয় (আগে এটা হার্ডকোড করা সংখ্যা দিয়ে চেক করা হতো, যেটা শেয়ার্ড লাইভ অ্যাকাউন্টে ভুল হয়ে যেতে পারতো — এখন যেটাই থাকুক না কেন, সেটা থেকে ঠিক `qty` পরিমাণ কমেছে/বেড়েছে কিনা সেটাই চেক করে)।

---

## ৪. কীভাবে রান করবেন

```bash
# সব টেস্ট
npx playwright test

# একটা মডিউলের সব টেস্ট (ফোল্ডার)
npx playwright test tests/modules/peoples/client

# একটা নির্দিষ্ট ফাইল
npx playwright test tests/modules/peoples/client/client-edit.spec.js

# ফাইলের ভেতর একটা নির্দিষ্ট টেস্ট (নাম দিয়ে)
npx playwright test tests/modules/peoples/client/client-edit.spec.js -g "TC_05"

# ট্যাগ দিয়ে (@smoke বা @regression বা @client ইত্যাদি)
npm run test:smoke
npm run test:regression
npx playwright test --grep @client

# ব্রাউজার চোখে দেখতে চাইলে (--headed যোগ করুন)
npx playwright test --headed
npx playwright test tests/modules/sale --headed
```

লগইন সেশন নতুন করে বানাতে চাইলে (যদি পুরনোটা এক্সপায়ার হয়ে যায়):
```bash
npx playwright test --project="auth setup"
```

নতুন একটা মডিউল শুরু করতে চাইলে (দেখুন §২.৭):
```bash
npm run scaffold:module -- <module-name>
```

---

## ৫. মনে রাখার মতো গুরুত্বপূর্ণ নিয়ম

1. নতুন পেজ বানালে সবসময় `BasePage` extend করুন — নিজে থেকে ক্লিক/ফিল লজিক আবার লিখবেন না।
2. ড্রপডাউন বা টেবিল-row নিয়ে কাজ করলে আগে `pages/components/`-এ দেখুন — হয়তো হেল্পার আগে থেকেই আছে।
3. নতুন টেস্টে অবশ্যই একটা ট্যাগ দিন (`@smoke` অথবা `@regression`) + একটা মডিউল ট্যাগ (`@client` ইত্যাদি) — নাহলে `test:smoke`/`test:regression` স্ক্রিপ্ট সেটা ধরবে না।
3.১. টেস্ট কেসের নাম সবসময় `TC_XX - বর্ণনা @ট্যাগ` ফরম্যাটে লিখুন (দেখুন §২.২.১) — `TC-XX:` এর মতো অন্য কোনো ফরম্যাট মেশানো যাবে না।
4. কোনো ক্রেডেনশিয়াল বা গোপন তথ্য কখনো সরাসরি কোড/JSON ফাইলে লিখবেন না — সবসময় `.env` + `utils/config.js` ব্যবহার করুন।
5. `page.waitForTimeout(...)` (নির্দিষ্ট সময় ধরে বসে থাকা) এড়িয়ে চলুন — এর বদলে `expect(...).toBeVisible()` বা `waitForLoadState()` ব্যবহার করুন, যেটা আসল অবস্থার জন্য অপেক্ষা করে।
6. পুশ করার আগে `npm run lint` আর `npm run format:check` চালিয়ে নিন — CI-ও এগুলো চেক করবে।
7. নতুন মডিউল হাতে করে অন্য মডিউল কপি-পেস্ট করে বানানোর বদলে `npm run scaffold:module -- <name>` দিয়ে শুরু করুন (দেখুন §২.৭) — এতে `pages/`, `tests/`, `test-data/factories/`-এর নামকরণ ও গঠন সব মডিউল জুড়ে একই রকম থাকে।

---

**সবশেষ আপডেট:** ৬ জুলাই, ২০২৬
