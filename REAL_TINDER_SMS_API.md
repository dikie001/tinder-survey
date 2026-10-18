# Real Tinder SMS OTP Implementation

## 🎯 Overview

This is a **REAL** implementation that calls Tinder's actual API endpoints. When you request an OTP, **Tinder sends a real SMS to your phone**. No simulation, no mocking.

## ✅ How It Works

### Three-Step Authentication Flow

**Step 1: Request OTP** (Tinder sends SMS)
```
POST https://api.gotinder.com/v2/auth/sms/send?auth_type=sms
Body: { "phone_number": "+1234567890" }
```
✅ **Tinder sends an SMS to your phone with the OTP code**

**Step 2: Validate OTP** (You submit the code from SMS)
```
POST https://api.gotinder.com/v2/auth/sms/validate?auth_type=sms
Body: { "otp_code": "123456", "phone_number": "+1234567890" }
Response: { "data": { "validated": true, "refresh_token": "..." } }
```

**Step 3: Login** (Get auth tokens)
```
POST https://api.gotinder.com/v2/auth/login/sms
Body: { "refresh_token": "..." }
Response: { "data": { "api_token": "..." } }
```

## 🚀 Quick Start

### 1. Access the Test Page
```
http://localhost:3000/sms-test
```

### 2. Enter Your Real Phone Number
- Format: `+1 (555) 123-4567`
- Country code required (e.g., +1 for US, +44 for UK)

### 3. Click "Request OTP"
- **A real SMS will be sent to your phone** by Tinder's servers
- Check your phone for the code

### 4. Enter the OTP Code
- Type the 6-digit code from the SMS
- Click "Verify Code"

### 5. Success! ✅
- You'll get real Tinder auth tokens
- These tokens can be used to make Tinder API calls

## 📋 API Endpoints

### `/api/sms/send-otp` - Request OTP
**Calls Tinder's real API**

Request:
```bash
curl -X POST http://localhost:3000/api/sms/send-otp \
  -H "Content-Type: application/json" \
  -d '{"phone": "+1 (555) 123-4567"}'
```

Response:
```json
{
  "success": true,
  "message": "OTP sent successfully by Tinder",
  "phone": "+15551234567",
  "tinder_response": {
    "meta": {
      "status": 200
    },
    "data": {
      "sms_sent": true,
      "otp_length": 6
    }
  }
}
```

### `/api/sms/validate-otp` - Validate OTP & Get Tokens
**Calls Tinder's real API** (Steps 2 & 3)

Request:
```bash
curl -X POST http://localhost:3000/api/sms/validate-otp \
  -H "Content-Type: application/json" \
  -d '{
    "phone": "+1 (555) 123-4567",
    "otp_code": "123456"
  }'
```

Response:
```json
{
  "success": true,
  "message": "Phone number verified successfully with Tinder",
  "api_token": "tinder_auth_token_...",
  "refresh_token": "tinder_refresh_token_...",
  "tinder_response": {
    "meta": {
      "status": 200
    },
    "data": {
      "api_token": "...",
      "refresh_token": "...",
      "user": { ... }
    }
  }
}
```

## 🔍 Tinder API Details

### Headers
```typescript
const headers = {
  "User-Agent": "Tinder/11.4.0 (iPhone; iOS 12.4.1; Scale/2.00)",
  "Content-Type": "application/json",
  "Accept": "application/json",
};
```

### Endpoints
| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/v2/auth/sms/send?auth_type=sms` | POST | Send OTP (Tinder sends SMS) |
| `/v2/auth/sms/validate?auth_type=sms` | POST | Validate OTP code |
| `/v2/auth/login/sms` | POST | Get auth tokens |

### Host
```
https://api.gotinder.com
```

## 📱 Real SMS Flow

1. You enter phone number
2. Your backend calls: `POST https://api.gotinder.com/v2/auth/sms/send?auth_type=sms`
3. **Tinder's SMS gateway sends a real SMS to your phone**
4. You receive the SMS with the OTP code
5. You enter the code in the app
6. Backend validates with Tinder API
7. You get real Tinder authentication tokens

## 🛠️ Implementation Code

### Send OTP (Calls Tinder API)
```typescript
async function callTinderSMSSend(phone: string) {
  const response = await fetch(
    "https://api.gotinder.com/v2/auth/sms/send?auth_type=sms",
    {
      method: "POST",
      headers: {
        "User-Agent": "Tinder/11.4.0 (iPhone; iOS 12.4.1; Scale/2.00)",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ phone_number: phone }),
    }
  );
  
  const data = await response.json();
  
  // Tinder response format:
  // {
  //   "meta": { "status": 200 },
  //   "data": { "sms_sent": true, "otp_length": 6 }
  // }
  
  return {
    success: data?.data?.sms_sent === true,
    data: data,
  };
}
```

### Validate OTP (Calls Tinder API)
```typescript
async function callTinderSMSValidate(phone: string, otpCode: string) {
  const response = await fetch(
    "https://api.gotinder.com/v2/auth/sms/validate?auth_type=sms",
    {
      method: "POST",
      headers: {
        "User-Agent": "Tinder/11.4.0 (iPhone; iOS 12.4.1; Scale/2.00)",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        phone_number: phone,
        otp_code: otpCode,
      }),
    }
  );
  
  const data = await response.json();
  
  // Tinder response format:
  // {
  //   "meta": { "status": 200 },
  //   "data": {
  //     "validated": true,
  //     "refresh_token": "..."
  //   }
  // }
  
  return {
    success: data?.data?.validated === true,
    data: data,
  };
}
```

### Login (Calls Tinder API)
```typescript
async function callTinderSMSLogin(refreshToken: string) {
  const response = await fetch(
    "https://api.gotinder.com/v2/auth/login/sms",
    {
      method: "POST",
      headers: {
        "User-Agent": "Tinder/11.4.0 (iPhone; iOS 12.4.1; Scale/2.00)",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ refresh_token: refreshToken }),
    }
  );
  
  const data = await response.json();
  
  // Tinder response format:
  // {
  //   "meta": { "status": 200 },
  //   "data": {
  //     "api_token": "...",
  //     "refresh_token": "...",
  //     "user": { ... }
  //   }
  // }
  
  return {
    success: data?.data?.api_token !== undefined,
    data: data,
  };
}
```

## ⚠️ Important Notes

1. **Real SMS**: This ACTUALLY sends real SMS messages from Tinder
2. **Phone Number Format**: Must include country code (+1 for US)
3. **OTP Expiration**: Tinder OTPs expire after 10 minutes
4. **Rate Limiting**: Tinder has rate limits on SMS sending
5. **Testing**: Use real phone numbers that can receive SMS
6. **Development**: The logs show all API calls to Tinder

## 🔐 Security

- All communication with Tinder API is over HTTPS
- Phone numbers are validated server-side
- OTP codes are never logged (except during debugging)
- API tokens are returned to frontend for secure storage
- Never share your API tokens publicly

## 📊 Debugging

Check the `/sms-test` page logs for:
- All Tinder API calls
- Request/response bodies
- Success/error messages
- Timing information

Example log output:
```
[TINDER-SMS] 📱 Requesting SMS OTP from Tinder for: +15551234567
[TINDER-API] POST https://api.gotinder.com/v2/auth/sms/send?auth_type=sms
[TINDER-API] Status: 200
[TINDER-API] Response: {"meta":{"status":200},"data":{"sms_sent":true}}
[TINDER-SMS] ✅ SMS sent by Tinder!
```

## 🐛 Troubleshooting

### "SMS not sent"
- **Cause**: Tinder API returned `sms_sent: false`
- **Solution**: 
  - Check phone number format (include +country code)
  - Try a different phone number
  - Wait a few minutes before trying again

### "Invalid phone number"
- **Cause**: Phone format is wrong
- **Solution**: Use format like `+1 (555) 123-4567`

### "OTP code is invalid"
- **Cause**: Wrong code entered or code expired
- **Solution**:
  - Double-check the SMS code
  - Request a new OTP if it's been > 10 minutes

### "Network error"
- **Cause**: Tinder API is unreachable
- **Solution**:
  - Check internet connection
  - Tinder API might be down
  - Try again later

## 📚 References

### Tinder API Documentation
- [fbessez/Tinder GitHub](https://github.com/fbessez/Tinder)
- [pyrosec/tinder GitHub](https://github.com/pyrosec/tinder)

### Implementation Sources
- [phone_auth_token.py](https://raw.githubusercontent.com/fbessez/Tinder/master/phone_auth_token.py)
- [Stack Overflow SMS Auth](https://stackoverflow.com/questions/75411806/tinder-api-authentication-token-retrieval)

## ✨ What You Get

After successful SMS validation:

```json
{
  "api_token": "tinder_auth_token_xyz123",
  "refresh_token": "tinder_refresh_token_abc456",
  "user_id": "tinder_user_123"
}
```

Use the `api_token` with the `X-Auth-Token` header for other Tinder API calls:
```bash
curl https://api.gotinder.com/user/recs \
  -H "X-Auth-Token: tinder_auth_token_xyz123"
```

## 🎉 Next Steps

1. ✅ Test the SMS flow at `/sms-test`
2. ✅ Get real Tinder auth tokens
3. Start using Tinder API endpoints (matches, profiles, messages, etc.)
4. Build your Tinder automation or integration

---

**This is REAL. Not mocked. Not simulated. Tinder sends real SMS messages.**

Last Updated: October 18, 2026
