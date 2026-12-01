# সেটআপ ও লাইভ করার গাইড (বাংলা)

> v2: ম্যাপ এখন MapLibre দিয়ে চলে। প্রথমবার `npm install` চালাতেই হবে (নতুন প্যাকেজ আছে), আর ম্যাপের পেছনের ছবি আসার জন্য ইন্টারনেট লাগবে।

## ১. যা লাগবে
- Node.js 20 বা তার নতুন ভার্সন (nodejs.org থেকে LTS নামান)
- একটা GitHub অ্যাকাউন্ট
- একটা Vercel অ্যাকাউন্ট (vercel.com, GitHub দিয়ে সাইন আপ করুন, ফ্রি)

## ২. নিজের কম্পিউটারে চালানো
```bash
cd bangladesh-civ-map
npm install
npm run dev
```
ব্রাউজারে http://localhost:3000 খুলুন।

লাইভ করার আগে একবার বিল্ড টেস্ট করে নিন:
```bash
npm run build
```
কোনো এরর না এলে লাইভ করার জন্য প্রস্তুত।

## ৩. GitHub-এ তোলা
```bash
git init
git add .
git commit -m "Bangladesh hex map: first version"
git branch -M main
git remote add origin https://github.com/<আপনার-ইউজারনেম>/bangladesh-civ-map.git
git push -u origin main
```
(আগে GitHub-এ `bangladesh-civ-map` নামে একটা খালি **Public** রিপো বানিয়ে নিন। ক্লায়েন্টরা কোড দেখতে পারবে, তাই Public রাখাই ভালো।)

## ৪. Vercel-এ লাইভ করা
1. vercel.com → **Add New → Project**
2. GitHub রিপোটা **Import** করুন
3. Framework হিসেবে Next.js নিজেই ধরে নেবে, কিছু বদলাতে হবে না
4. **Deploy** চাপুন। ১-২ মিনিটে `https://bangladesh-civ-map.vercel.app` ধরনের লিংক পেয়ে যাবেন
5. Project → Settings → **Environment Variables**-এ যোগ করুন:
   `NEXT_PUBLIC_SITE_URL` = আপনার লাইভ লিংক। তারপর **Redeploy** করুন (লিংকডইনে শেয়ার করলে প্রিভিউ ছবি ঠিকমতো দেখানোর জন্য এটা লাগে)

এরপর থেকে GitHub-এ push করলেই সাইট নিজে থেকে আপডেট হবে।

## ৫. শেয়ার করার আগে
- README.md-তে লাইভ লিংক বসান
- সাইটের একটা স্ক্রিনশট নিয়ে `public/preview.png` নামে রাখুন (README-তে দেখাবে)
- লিংকডইন প্রিভিউ চেক করুন: linkedin.com/post-inspector-এ আপনার লিংক দিন
- মোবাইলে খুলে দেখুন, কারণ অনেকে লিংকডইন ফোনেই দেখে

## ৬. ডেটা বদলানো বা বাড়ানো
সব ডেটা `lib/districts.ts` ফাইলে। প্রতিটি লাইন একটা জেলা:
নাম, বাংলা নাম, বিভাগ, জনসংখ্যা, আয়তন, ভূপ্রকৃতি, পরিচিতি (ইংরেজি ও বাংলা), হেক্স পজিশন (q, r), আর ঐচ্ছিক "Wonder"।
নতুন লেয়ার যোগ করতে চাইলে `lib/game.ts`-এর `layers` তালিকায় একটা এন্ট্রি দিন।
