# VisualVibez starter

This is the first mobile-friendly VisualVibez web app milestone:
- Create an account (Supabase Auth)
- Sign in
- View and update a creator profile

## Before deploying
1. Open `config.js`.
2. In Supabase Dashboard, open Project Settings > API.
3. Copy the Project URL into `supabaseUrl`.
4. Copy the publishable/anon public key into `supabaseAnonKey`.
5. Save the file.

Use only the publishable/anon key in browser code. Never use the service_role or secret key.

## Files
- `index.html` — page structure
- `style.css` — VisualVibez styling
- `config.js` — Supabase connection settings
- `app.js` — registration, login and profile logic

## Deployment
Upload these files to a GitHub repository, then connect that repository to Cloudflare Pages.
Build command: leave blank.
Build output directory: `/` (root).

This is an early development build. Before public launch, add and test:
- secure public-video playback and upload policies
- email confirmation and password reset flows
- username validation and profile editing rules
- content reporting, blocking, moderation and privacy controls
- upload limits, video processing and abuse prevention
- privacy policy, terms and community guidelines
