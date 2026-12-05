# Livance setup — Simple Hindi guide

1. **Supabase project** banao. `SQL Editor` mein pehle `sql/001_schema.sql` run karo.
2. Supabase `Authentication > Users > Add user` mein apna real admin email + **naya strong private password** add karo.
3. `sql/002_make_admin.sql` run karo. Isme admin email check karo. Query ka result `admin` hona chahiye.
4. `sql/003_live_bridge.sql` run karo — ye exact UI se connected live data, leads, requests aur email logs ki tables banata hai.
5. Project ki `.env.example` ki copy `.env.local` (ya `.env`) naam se banao, aur Supabase Project Settings se exact URL + publishable/anon keys paste karo.
6. Real email ke liye **Resend** account par apna sending domain verify karke `RESEND_API_KEY`, `EMAIL_FROM` aur `NOTIFY_EMAIL` bhi `.env` mein bharo.
7. Terminal mein:

```powershell
npm install
npm run check
npm run dev
```

Customer website `http://localhost:5173/` aur admin `http://localhost:5173/admin` par khulega. API status `http://localhost:<PORT>/api/v2/health` pe check karo (`PORT` na diya ho to `3001`). Agar `EADDRINUSE` aaye, us port par pehle se chal raha server band karke ek hi `npm run dev` instance rakho. PowerShell `npm.ps1` block kare to `npm.cmd run dev` use karo.

**Important:** Supabase/Resend keys na hone par sirf UI preview chalega. Real email bhejne ke liye provider verification necessary hai. Real payment aur Zoho Books abhi connected **nahin** hain; payment screen booking request save karti hai, charge nahin. Full technical limitations `README.md` mein hain.

**Live deploy:** Vercel par repo upload karo, framework Vite select karo. `.env` wale variables Vercel `Project Settings > Environment Variables` mein add karo, `CLIENT_ORIGIN` aur `PUBLIC_SITE_URL` ko Vercel domain rakho. Supabase Auth URL Configuration mein Vercel domain allow karo. Har test khud live check karo before publicly opening.

## Naye Supabase project se live admin login

1. Supabase Dashboard mein **naya project** kholo. Project Settings > API se Project URL aur publishable/anon key lo. `.env.local` mein `VITE_SUPABASE_URL` aur `SUPABASE_URL` dono mein **same naye project ka URL** rakho; `VITE_SUPABASE_ANON_KEY` aur `SUPABASE_ANON_KEY` dono mein **usi project ki publishable/anon key** rakho. `service_role` ya secret key kabhi `VITE_` variable mein mat rakho. `.env.local` Git mein commit mat karo.
2. Usi project ke SQL Editor mein `sql/001_schema.sql` run karo. Phir Authentication > Users > Add user mein `shwetaansh@livance.co.in`, `kunalvishwakarma2903@gmail.com`, aur `labs@seoinformatica.com` accounts banao. Passwords Supabase Auth Users mein set karo; SQL ya repo mein mat rakho. Agar account pehle se bana hai, use dobara create mat karo; us project ke Auth Users mein verify karo.
3. SQL Editor mein pehle ye check karo (3 rows milni chahiye):

   ```sql
   select email, id from auth.users
   where lower(email) in ('shwetaansh@livance.co.in', 'kunalvishwakarma2903@gmail.com', 'labs@seoinformatica.com');
   ```

   Phir `sql/002_make_admin.sql` run karo. Iski final query mein teeno ka role `admin` aana chahiye. `Create ... in Authentication > Users first` error ka matlab usi Supabase project ke Auth Users mein email missing hai; SQL ne password/account create nahi kiya.
4. `sql/003_live_bridge.sql` run karo. Website ka live content, leads aur booking requests isi script ki tables use karti hain. Purane project ka data aur Auth users naye project mein automatically transfer nahi hote.
5. Vercel project `livance-gamma` > Settings > Environment Variables mein **Production** ke liye ye values set/update karo: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `SUPABASE_URL`, `SUPABASE_ANON_KEY` (sab usi naye Supabase project se), `CLIENT_ORIGIN=https://livance-gamma.vercel.app`, `PUBLIC_SITE_URL=https://livance-gamma.vercel.app`. Email notifications ke liye existing `RESEND_API_KEY`, verified `EMAIL_FROM`, aur `NOTIFY_EMAIL` bhi sahi rakho. Variables badalne ke baad Vercel par **redeploy** karo; `.env.local` badalne se live site update nahi hoti.
6. Supabase Authentication > URL Configuration mein Site URL `https://livance-gamma.vercel.app` aur Redirect URLs mein `https://livance-gamma.vercel.app/**` add karo. Local email confirmation test karni ho to `http://localhost:5173/**` bhi add karo. Existing email/password sign-in ko custom callback route ki zaroorat nahi; Site URL confirmation/invite links ke liye hai. Agar future mein OAuth, magic link ya custom reset-password page add karo, tab us flow ka callback/redirect path alag configure karna hoga.
7. Redeploy ke baad `/api/v2/health` check karo, phir `https://livance-gamma.vercel.app/admin` par teeno accounts alag-alag sign in karke dekho. Browser ka purana session/sign-out clear karo, warna naye project ke saath purana token error de sakta hai. Agar live data unavailable dikhe to 003 script aur Vercel ke Supabase URL/key ka project match check karo.

**Future admin:** Aur email add karna ho to naye Supabase project ke Authentication > Users mein banao, phir allowlist ko `sql/001_schema.sql`, `sql/002_make_admin.sql`, `server/live.js`, aur `server/index.js` mein update karo. Existing database mein updated `002_make_admin.sql` run karo aur app redeploy karo; existing database mein `001_schema.sql` dobara run mat karo. Sirf Auth user banana admin permission dene ke liye kaafi nahi hai.
