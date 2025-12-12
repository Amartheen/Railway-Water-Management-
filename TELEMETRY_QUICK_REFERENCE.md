# ESP32 Telemetry - Quick Reference

## 📡 API Endpoint
```
POST /functions/v1/telemetry
```

## 📋 Request Fields
| Field | Type | Required | Notes |
|-------|------|----------|-------|
| `coachId` | string | ✓ | Coach identifier |
| `trainId` | string | ✓ | Train identifier |
| `waterLevel` | number | ✓ | 0-100 (%) |
| `distanceDelta` | number | - | km since last update |
| `speed` | number | - | Current km/h |
| `avgSpeed` | number | - | Average km/h |
| `timeOnTrack` | number | - | Minutes on track |
| `fuelStatus` | string | - | 'normal', 'low', 'critical' |
| `timestamp` | string | - | ISO 8601 format |

## 🎯 Alert Thresholds
- **CRITICAL_ALERT**: waterLevel ≤ coach.critical_threshold (default: 10%)
- **LOW_ALERT**: waterLevel ≤ coach.low_threshold (default: 20%)

## 📧 Template Placeholders
- `{{coachId}}` — Coach number
- `{{trainId}}` — Train ID
- `{{waterLevel}}` — Water % (0-100)
- `{{distance}}` — Distance delta (km)
- `{{speed}}` — Current speed (km/h)
- `{{avgSpeed}}` — Average speed (km/h)
- `{{timeOnTrack}}` — Time on track (min)
- `{{fuelStatus}}` — Status (normal/low/critical)
- `{{timestamp}}` — ISO 8601 timestamp

## 📱 SMS Configuration
```env
SMS_PROVIDER=twilio           # or fast2sms
SMS_API_KEY=your_api_key
SMS_SENDER_ID=RailTrack       # or phone for Twilio
TWILIO_ACCOUNT_SID=sid        # Twilio only
```

## 🧪 Quick Test
```bash
# Windows PowerShell
.\scripts\test-telemetry.ps1 -SupabaseUrl "https://your-project.supabase.co" -AnonKey "your-key"

# Bash/Linux
chmod +x scripts/test-telemetry.sh
./scripts/test-telemetry.sh
```

## 📊 Database Tables
- **telemetry** — Raw telemetry records
- **alerts** — Alert events triggered by thresholds
- **notifications** — Pending/sent notifications
- **message_templates** — Alert message templates

## 🔍 Example Payload
```json
{
  "coachId": "coach-01",
  "trainId": "train-12345",
  "waterLevel": 15,
  "distanceDelta": 5.2,
  "speed": 85,
  "avgSpeed": 78,
  "timeOnTrack": 120,
  "fuelStatus": "normal",
  "timestamp": "2025-12-12T10:30:00Z"
}
```

## ✅ What Happens on Alert
1. Record saved to `telemetry` table
2. Coach water level updated
3. Alert record created in `alerts` table
4. Notification record created in `notifications` table
5. SMS sent to coach.phone (if configured)
6. Message rendered using template placeholders

## 🚫 No Alert If
- Coach not found
- `coach.mute_alerts = true`
- Water level above both thresholds
- Message template not found (uses default)

## 📝 Template Example
Input template:
```
Water critical: Coach {{coachId}} at {{waterLevel}}%. Time: {{timestamp}}
```

With data:
```json
{
  "coachId": "C-01",
  "waterLevel": 8,
  "timestamp": "2025-12-12T10:30:00Z"
}
```

Output:
```
Water critical: Coach C-01 at 8%. Time: 2025-12-12T10:30:00Z
```

## 🔧 Debugging Checklist
- [ ] SUPABASE_SERVICE_ROLE_KEY set in function env
- [ ] `telemetry` table exists with proper schema
- [ ] Coach record exists with low_threshold and critical_threshold
- [ ] Coach has phone number if SMS needed
- [ ] SMS_PROVIDER and SMS_API_KEY set (if sending SMS)
- [ ] Message templates exist in `message_templates` table
- [ ] Supabase logs show successful inserts

## 📚 Full Documentation
See [TELEMETRY_GUIDE.md](TELEMETRY_GUIDE.md) for complete guide
