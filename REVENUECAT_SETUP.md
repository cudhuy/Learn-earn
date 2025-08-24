# RevenueCat Integration Setup Guide

## Step 1: Create RevenueCat Account
1. Go to [RevenueCat Dashboard](https://app.revenuecat.com)
2. Sign up for a free account
3. Create a new project for your app

## Step 2: Configure Your App
1. In RevenueCat dashboard, go to "Apps"
2. Click "Add App" and configure:
   - **App Name**: LearnEarn Hub
   - **Platform**: Web (if available) or iOS/Android
   - **Bundle ID**: com.learnearn.hub

## Step 3: Create Products
1. Go to "Products" in the dashboard
2. Create the following products:

### Course Products (One-time purchases)
- **Product ID**: `course_{courseId}` (dynamic)
- **Type**: Non-consumable
- **Price**: Variable based on course

### Subscription Products
- **Product ID**: `premium_monthly`
- **Type**: Auto-renewable subscription
- **Duration**: 1 month
- **Price**: $9.99

- **Product ID**: `premium_yearly`
- **Type**: Auto-renewable subscription
- **Duration**: 1 year
- **Price**: $99.99

## Step 4: Get API Keys
1. Go to "API Keys" in the dashboard
2. Copy your **Secret API Key**
3. Add it to your `.env` file:
   ```
   VITE_REVENUECAT_API_KEY=your-secret-api-key-here
   ```

## Step 5: Configure Webhooks (Optional)
1. Go to "Integrations" → "Webhooks"
2. Add webhook URL: `https://your-domain.com/api/webhooks/revenuecat`
3. Select events to listen for:
   - `INITIAL_PURCHASE`
   - `RENEWAL`
   - `CANCELLATION`
   - `EXPIRATION`

## Step 6: Test Integration
1. Use RevenueCat's test environment first
2. Create test purchases to verify integration
3. Check that transactions appear in your dashboard

## Step 7: Client-Side Integration (Web)
For web apps, you'll need to implement:

1. **Purchase Flow**:
   ```javascript
   // Initiate purchase
   const result = await revenueCat.purchaseCourse(userId, courseId, amount);
   ```

2. **Subscription Management**:
   ```javascript
   // Upgrade subscription
   const result = await revenueCat.upgradeSubscription(userId, 'premium');
   ```

## Step 8: Mobile Integration (Future)
For mobile apps, install RevenueCat SDK:

### iOS
```bash
pod 'RevenueCat'
```

### Android
```gradle
implementation 'com.revenuecat.purchases:purchases:4.+'
```

## Important Notes

### Security
- **Never expose secret API keys** in client-side code
- Use public keys for client-side operations
- Validate purchases server-side

### Testing
- Use RevenueCat's sandbox environment for testing
- Test all purchase flows before going live
- Verify webhook delivery

### Production Checklist
- [ ] Products configured in RevenueCat
- [ ] API keys properly set
- [ ] Webhooks configured
- [ ] Purchase flows tested
- [ ] Error handling implemented
- [ ] Analytics tracking setup

## API Endpoints Used

### Get Subscriber Info
```
GET https://api.revenuecat.com/v1/subscribers/{user_id}
```

### Create Purchase
```
POST https://api.revenuecat.com/v1/receipts
```

### Update Subscriber Attributes
```
POST https://api.revenuecat.com/v1/subscribers/{user_id}/attributes
```

## Error Handling
The integration includes fallback to demo mode if:
- API key is missing
- Network requests fail
- RevenueCat service is unavailable

This ensures your app continues working during development and handles API issues gracefully.