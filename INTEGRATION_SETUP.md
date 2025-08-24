# Complete API Integration Setup Guide

## 1. RevenueCat (Payment Processing)

### Step 1: Create RevenueCat Account
1. Go to [RevenueCat Dashboard](https://app.revenuecat.com)
2. Sign up for a free account
3. Create a new project: "LearnEarn Hub"

### Step 2: Get API Key
1. In RevenueCat dashboard, go to **"API Keys"**
2. Copy your **Secret API Key**
3. Add to `.env`:
```env
VITE_REVENUECAT_API_KEY=your_secret_api_key_here
```

### Step 3: Configure Products (Optional for Demo)
- The app works in demo mode without products
- For production, create subscription products in RevenueCat

---

## 2. Reddit Integration (Meme Quiz Sharing)

### Step 1: Create Reddit App
1. Go to [Reddit App Preferences](https://www.reddit.com/prefs/apps)
2. Click **"Create App"** or **"Create Another App"**
3. Fill out the form:
   - **Name**: LearnEarn Hub
   - **App type**: Web app
   - **Description**: Learning platform with meme quizzes
   - **About URL**: https://your-domain.com
   - **Redirect URI**: https://your-domain.com/auth/reddit

### Step 2: Get Credentials
1. After creating, note down:
   - **Client ID** (under the app name)
   - **Client Secret** (click "edit" to see it)

2. Add to `.env`:
```env
VITE_REDDIT_CLIENT_ID=your_reddit_client_id_here
VITE_REDDIT_CLIENT_SECRET=your_reddit_client_secret_here
```

---

## 3. UploadThing (File Uploads)

### Step 1: Create UploadThing Account
1. Go to [UploadThing](https://uploadthing.com)
2. Sign up with GitHub or email
3. Create a new project

### Step 2: Get API Key
1. In your UploadThing dashboard
2. Go to **"API Keys"**
3. Copy your **Secret Key**
4. Add to `.env`:
```env
VITE_UPLOADTHING_API_KEY=your_uploadthing_secret_key_here
```

### Step 3: Configure File Types (Optional)
- Image uploads: PNG, JPG, JPEG, GIF, WEBP
- Video uploads: MP4, MOV, AVI, MKV
- Max file size: 10MB (configurable)

---

## 4. Resend (Email Service)

### Step 1: Create Resend Account
1. Go to [Resend](https://resend.com)
2. Sign up for a free account
3. Verify your email

### Step 2: Get API Key
1. In Resend dashboard, go to **"API Keys"**
2. Click **"Create API Key"**
3. Name it "LearnEarn Hub"
4. Copy the generated key
5. Add to `.env`:
```env
VITE_RESEND_API_KEY=your_resend_api_key_here
```

### Step 3: Verify Domain (Optional)
- For production, verify your sending domain
- For development, you can use the default domain

---

## 5. Complete .env File

Your final `.env` file should look like this:

```env
# Supabase Configuration
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-actual-anon-key-here

# RevenueCat Configuration
VITE_REVENUECAT_API_KEY=your_revenuecat_secret_key_here

# Tavus AI Video Generation
VITE_TAVUS_API_KEY=your_tavus_api_key_here

# ElevenLabs Voice AI
VITE_ELEVENLABS_API_KEY=your_elevenlabs_api_key_here

# Algorand Blockchain
VITE_ALGORAND_NETWORK=testnet
VITE_ALGORAND_CREATOR_MNEMONIC=your-25-word-algorand-mnemonic-here

# Email Service (Resend)
VITE_RESEND_API_KEY=your_resend_api_key_here

# File Upload (UploadThing)
VITE_UPLOADTHING_API_KEY=your_uploadthing_secret_key_here

# Reddit Integration
VITE_REDDIT_CLIENT_ID=your_reddit_client_id_here
VITE_REDDIT_CLIENT_SECRET=your_reddit_client_secret_here
```

---

## 6. Testing Each Integration

### RevenueCat
- Try upgrading to premium in Profile → Subscription
- Should work in demo mode even without real API key

### Reddit
- Go to Meme Quiz page
- Complete a quiz and try sharing to Reddit

### UploadThing
- Create a course and try uploading a thumbnail
- Upload video content for lessons

### Resend
- Sign up for a new account
- Check if welcome email is sent

---

## 7. Demo Mode Fallbacks

**Good News**: All integrations have demo mode fallbacks!

- **RevenueCat**: Works with mock data if API key is missing
- **Reddit**: Simulates sharing if credentials are missing  
- **UploadThing**: Uses placeholder URLs if API key is missing
- **Resend**: Logs email content to console if API key is missing

This means your app will work even if you don't set up all integrations immediately.

---

## 8. Priority Setup Order

For the best experience, set up in this order:

1. **Supabase** (Database) - Required for core functionality
2. **RevenueCat** (Payments) - For subscription features
3. **Resend** (Email) - For user communications
4. **UploadThing** (File uploads) - For course content
5. **Reddit** (Social sharing) - For meme quiz features
6. **Tavus & ElevenLabs** (AI features) - For advanced course creation

---

## 9. Security Notes

- Never commit your `.env` file to version control
- Use different API keys for development and production
- Regularly rotate your API keys
- Monitor usage in each service's dashboard

---

## 10. Getting Help

If you encounter issues:

- **RevenueCat**: Check their [documentation](https://docs.revenuecat.com)
- **Reddit**: See [Reddit API docs](https://www.reddit.com/dev/api/)
- **UploadThing**: Visit [UploadThing docs](https://docs.uploadthing.com)
- **Resend**: Check [Resend documentation](https://resend.com/docs)

Each service also has support channels and community forums for help.