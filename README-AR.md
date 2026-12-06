# LADY STORE
متجر عربي بسيط متوافق مع الهاتف، مع لوحة إدارة منفصلة.

## الملفات
- `index.html`: واجهة العملاء.
- `admin.html`: لوحة الإدارة.
- `app.js` و`admin.js`: وظائف المتجر والإدارة.
- `styles.css`: التصميم.
- `supabase-schema.sql`: جداول قاعدة البيانات وسياسات الحماية.
- `supabase-config.js`: إعدادات الربط (تُملأ محليًا).

## التشغيل المحلي
افتح `index.html` عبر خادم ملفات محلي. المنتجات التجريبية للعرض فقط، ولا تُحفظ الطلبات حتى ربط Supabase.

## ربط Supabase المجاني
1. أنشئ مشروعًا على https://supabase.com/dashboard (الخطة المجانية لها حدود استخدام).
2. افتح SQL Editor والصق محتوى `supabase-schema.sql` وشغّله.
3. من Project Settings > API انسخ Project URL و anon/public key إلى `supabase-config.js`. لا تستخدم service_role key في المتصفح.
4. من Authentication أنشئ حساب الإدارة.
5. من Table Editor أو SQL Editor اعرف UUID لحساب الإدارة من auth.users، ثم نفّذ:
   `insert into public.profiles(id,role) values('UUID','admin') on conflict(id) do update set role='admin';`
6. افتح `admin.html` وسجّل الدخول.

## النشر المجاني على GitHub Pages
من المستودع افتح Settings > Pages، اختر Deploy from a branch ثم main و root واحفظ. سيظهر رابط Pages بعد اكتمال النشر. أو استخدم workflow الموجود في .github/workflows/pages.yml.

## تنبيهات
- لا يوجد OTP أو دفع إلكتروني. يتم التواصل لتأكيد الشحن وتكلفته.
- مفاتيح Supabase العامة فقط في الواجهة؛ لا تضع service_role key.
- سياسات RLS تسمح بإنشاء طلبات عامة وتمنع قراءة الطلبات إلا للإدارة. اختبر الإعدادات قبل استقبال طلبات حقيقية.
- GitHub Pages وSupabase يقدمان خططًا مجانية بحدود وشروط قد تتغير؛ لا يوجد ضمان تشغيل غير محدود.
- رقم الهاتف يُستخدم للتواصل مع العميل، ولا يتم إرسال SMS تلقائيًا.