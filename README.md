# THREADLINE — WhatsApp-Powered Clothing Catalog

A production-ready fashion catalog that lets you manage your entire product inventory via WhatsApp messages. No admin dashboard needed — just send a message.

```
#new Name: Black Hoodie Price: 1499 Stock: 12 Sizes: M,L,XL Category: Hoodies Description: Premium oversized hoodie
```
→ Product appears on your website within seconds.

---

## Stack

| Layer | Technology |
|-------|------------|
| Frontend | Next.js 15 App Router + TypeScript |
| Styling | TailwindCSS + custom design system |
| Database | Supabase (PostgreSQL) |
| Images | Cloudinary |
| WhatsApp | Twilio |
| Deployment | Vercel |

---

## Project Structure

```
threadline/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── webhooks/twilio/route.ts   # WhatsApp webhook handler
│   │   │   ├── products/route.ts          # Products REST API
│   │   │   └── revalidate/route.ts        # ISR revalidation trigger
│   │   ├── catalog/page.tsx               # Catalog with filters + search
│   │   ├── product/[slug]/page.tsx        # Product detail page
│   │   ├── layout.tsx                     # Root layout + metadata
│   │   ├── page.tsx                       # Home page
│   │   └── globals.css                    # Design tokens + base styles
│   ├── components/
│   │   ├── catalog/
│   │   │   ├── CatalogFilters.tsx         # Search + category filter
│   │   │   ├── ProductCard.tsx            # Product card with hover effects
│   │   │   ├── ProductGrid.tsx            # Responsive product grid
│   │   │   ├── ProductGridSkeleton.tsx    # Loading state
│   │   │   ├── ProductImageGallery.tsx    # Image carousel + thumbnails
│   │   │   ├── SizeSelector.tsx           # Interactive size picker
│   │   │   └── WhatsAppButton.tsx         # WhatsApp CTA button
│   │   └── layout/
│   │       ├── Header.tsx                 # Sticky header + mobile nav
│   │       └── Footer.tsx                 # Footer with links
│   └── lib/
│       ├── services/
│       │   ├── cloudinary.ts              # Image upload service
│       │   ├── parser.ts                  # WhatsApp message parser
│       │   ├── products.ts                # Product repository (DB queries)
│       │   ├── revalidation.ts            # ISR revalidation service
│       │   └── twilio.ts                  # Webhook signature validation
│       ├── supabase/
│       │   ├── client.ts                  # Browser + server Supabase clients
│       │   └── database.types.ts          # Generated DB types
│       ├── types/index.ts                 # Core TypeScript types
│       └── utils/index.ts                 # Utility functions
├── supabase/
│   └── migrations/001_initial_schema.sql  # Complete DB schema
├── .env.example                           # Environment variables template
├── next.config.ts
├── tailwind.config.ts
└── vercel.json
```

---

## Quick Start

### 1. Clone & Install

```bash
git clone https://github.com/yourusername/threadline.git
cd threadline
npm install
```

### 2. Configure Environment

```bash
cp .env.example .env.local
# Fill in all values (see individual setup guides below)
```

---

## Supabase Setup

1. **Create project** at [supabase.com](https://supabase.com)

2. **Run migration** in the SQL Editor:
   - Go to **SQL Editor** in your Supabase dashboard
   - Paste the contents of `supabase/migrations/001_initial_schema.sql`
   - Click **Run**

3. **Get credentials** from **Settings → API**:
   ```
   NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
   SUPABASE_SERVICE_ROLE_KEY=eyJ...   ← Keep secret!
   ```

4. **Verify RLS** is enabled (migration handles this automatically):
   - Anonymous users can read `active` and `out_of_stock` products
   - Service role (server-side only) has full access

---

## Cloudinary Setup

1. **Create account** at [cloudinary.com](https://cloudinary.com) (free tier = 25GB storage)

2. **Find credentials** in your dashboard:
   ```
   CLOUDINARY_CLOUD_NAME=your-cloud-name
   CLOUDINARY_API_KEY=685413838767634
   CLOUDINARY_API_SECRET=qRus4CvGGS845oALhEvZjujbeIU
   ```

3. **Optional — create upload preset** for additional transformations:
   - Go to **Settings → Upload → Upload Presets**
   - Create preset named `threadline_products`

Images are automatically optimized to max 1200×1500px at quality `auto:good`.

---

## Twilio WhatsApp Setup

### Sandbox (Development)

1. Go to [console.twilio.com](https://console.twilio.com)
2. Navigate to **Messaging → Try it out → Send a WhatsApp message**
3. Follow sandbox join instructions (text "join \<keyword\>" to the sandbox number)
4. Get credentials:
   ```
   TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxx
   TWILIO_AUTH_TOKEN=xxxxxxxxxxxxxxx
   TWILIO_WHATSAPP_NUMBER=whatsapp:+14155238886
   ```

### Webhook Configuration

Once deployed, configure the webhook in Twilio:

1. Go to **Messaging → Services** or **Active Numbers**
2. Set **Webhook URL** to:
   ```
   https://your-domain.vercel.app/api/webhooks/twilio
   ```
3. Method: **HTTP POST**

### Authorized Senders

Only whitelisted numbers can manage products:
```
AUTHORIZED_WHATSAPP_NUMBERS=+919876543210,+12025551234
```

### Production WhatsApp (Optional)

For a branded WhatsApp number, apply for the **WhatsApp Business API** through Twilio. This requires business verification and typically takes 1-2 weeks.

---

## WhatsApp Commands Reference

### Add a product
```
#new Name: Black Hoodie Price: 1499 Stock: 12 Sizes: M,L,XL Category: Hoodies Description: Premium oversized hoodie in 400GSM cotton
```
- Attach up to 10 images to the message
- All fields except Name and Price are optional
- Stock defaults to 0 if omitted

### Update a product
```
#update Name: Black Hoodie Stock: 5
#update Name: Black Hoodie Price: 1299 Stock: 15
#update Name: Black Hoodie Description: Updated description here
```
- Match by name (case-insensitive)
- Only specified fields are updated
- Attaching images ADDS them to existing images

### Delete (archive) a product
```
#delete Name: Black Hoodie
```
- Products are soft-deleted (archived), not permanently removed
- Archived products are hidden from the catalog

---

## Sample Webhook Payloads

### Text-only message
```json
{
  "MessageSid": "SMxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx",
  "AccountSid": "ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx",
  "From": "whatsapp:+919876543210",
  "To": "whatsapp:+14155238886",
  "Body": "#new Name: White Linen Shirt Price: 999 Stock: 20 Sizes: S,M,L,XL Category: Tops Description: Breathable summer linen",
  "NumMedia": "0"
}
```

### Message with images
```json
{
  "MessageSid": "SMxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx",
  "AccountSid": "ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx",
  "From": "whatsapp:+919876543210",
  "To": "whatsapp:+14155238886",
  "Body": "#new Name: Black Hoodie Price: 1499 Stock: 12 Sizes: M,L,XL Category: Hoodies",
  "NumMedia": "2",
  "MediaUrl0": "https://api.twilio.com/2010-04-01/Accounts/AC.../Messages/MM.../Media/ME...",
  "MediaContentType0": "image/jpeg",
  "MediaUrl1": "https://api.twilio.com/2010-04-01/Accounts/AC.../Messages/MM.../Media/ME...",
  "MediaContentType1": "image/jpeg"
}
```

### Update stock
```json
{
  "From": "whatsapp:+919876543210",
  "Body": "#update Name: Black Hoodie Stock: 3",
  "NumMedia": "0"
}
```

---

## Deployment to Vercel

### 1. Push to GitHub
```bash
git add .
git commit -m "Initial commit"
git push origin main
```

### 2. Connect to Vercel
1. Go to [vercel.com](https://vercel.com) → **New Project**
2. Import your GitHub repository
3. Framework: **Next.js** (auto-detected)
4. Add all environment variables from `.env.example`

### 3. Generate secrets
```bash
# Revalidation secret
openssl rand -hex 32
```

### 4. Update webhook URL
After deployment, update Twilio webhook to your Vercel URL:
```
https://threadline-yourname.vercel.app/api/webhooks/twilio
```

### 5. Set NEXT_PUBLIC_APP_URL
```
NEXT_PUBLIC_APP_URL=https://threadline-yourname.vercel.app
```

---

## Production Best Practices

### Security
- ✅ Twilio signature validation on every webhook (prevents spoofing)
- ✅ Authorized sender whitelist (only your numbers can add products)
- ✅ Service role key only used server-side, never exposed to browser
- ✅ Constant-time comparison for signature validation (prevents timing attacks)
- ✅ ISR revalidation requires secret token

### Performance
- ✅ Static generation with ISR (5-minute revalidation)
- ✅ On-demand revalidation triggered after product changes
- ✅ Next.js Image with automatic optimization
- ✅ Cloudinary image transforms at upload time
- ✅ Parallel image uploads with concurrency limiting

### Reliability
- ✅ Soft deletes (archive) instead of hard deletes
- ✅ Stock-status auto-sync via database triggers
- ✅ Graceful error handling with user-friendly WhatsApp responses
- ✅ Webhook responds quickly (revalidation is fire-and-forget)

### SEO
- ✅ Full metadata on all pages
- ✅ JSON-LD structured data on product pages
- ✅ `generateStaticParams` for static product page generation
- ✅ Proper canonical URLs
- ✅ Open Graph tags for social sharing

---

## Environment Variables Reference

| Variable | Required | Description |
|----------|----------|-------------|
| `NEXT_PUBLIC_SUPABASE_URL` | ✅ | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | ✅ | Supabase anon key (public) |
| `SUPABASE_SERVICE_ROLE_KEY` | ✅ | Supabase service role key (secret) |
| `CLOUDINARY_CLOUD_NAME` | ✅ | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | ✅ | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | ✅ | Cloudinary API secret |
| `TWILIO_ACCOUNT_SID` | ✅ | Twilio Account SID |
| `TWILIO_AUTH_TOKEN` | ✅ | Twilio Auth Token |
| `TWILIO_WHATSAPP_NUMBER` | ✅ | Your Twilio WhatsApp number |
| `AUTHORIZED_WHATSAPP_NUMBERS` | ✅ | Comma-separated authorized senders |
| `NEXT_PUBLIC_APP_URL` | ✅ | Your deployed app URL |
| `REVALIDATION_SECRET` | ✅ | Secret for ISR revalidation |
| `NEXT_PUBLIC_WHATSAPP_DISPLAY_NUMBER` | ⚠️ | WhatsApp number shown to customers |

---

## Local Development

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Type check
npm run type-check

# Test webhook locally with ngrok
ngrok http 3000
# Set Twilio webhook to https://xxxx.ngrok.io/api/webhooks/twilio
```

### Testing the webhook locally

```bash
# Simulate a Twilio webhook (without signature validation in dev)
curl -X POST http://localhost:3000/api/webhooks/twilio \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "From=whatsapp%3A%2B919876543210&Body=%23new+Name%3A+Test+Tee+Price%3A+599+Stock%3A+10+Category%3A+Tops&NumMedia=0"
```

---

## License

MIT — build something great.
