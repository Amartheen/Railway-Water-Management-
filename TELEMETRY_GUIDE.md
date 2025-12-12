# ESP32 Telemetry Integration Guide

## Overview

This document describes the ESP32 telemetry integration for the Railtrack Connect system. The system captures real-time coach and train metrics from ESP32 devices and triggers alerts based on water level thresholds.

## API Endpoint

**POST** `/functions/v1/telemetry` (Supabase Edge Function)

### Request Payload

```json
{
  "coachId": "coach-123",
  "trainId": "train-456",
  "waterLevel": 15,
  "distanceDelta": 5.2,
  "speed": 85,
  "avgSpeed": 78,
  "timeOnTrack": 120,
  "fuelStatus": "normal",
  "timestamp": "2025-12-12T10:30:00Z"
}
```

### Response

**Success (200):**
```json
{
  "success": true
}
```

**Error (500):**
```json
{
  "error": "error message"
}
```

## Database Schema

### telemetry Table
- `id` (UUID, PK)
- `coach_id` (TEXT) — Coach identifier
- `train_id` (TEXT) — Train identifier
- `water_level` (INT) — Water level percentage (0-100)
- `distance` (NUMERIC) — Distance delta since last update
- `speed` (INT) — Current speed in km/h
- `avg_speed` (INT) — Average speed in km/h
- `time_on_track` (INT) — Time on track in minutes
- `fuel_status` (TEXT) — Status: 'normal', 'low', 'critical'
- `timestamp` (TIMESTAMP) — Event timestamp
- `created_at` (TIMESTAMP) — Record creation time

## Alert Triggers

Alerts are triggered based on coach-level `low_threshold` and `critical_threshold` settings:

### Water Level Alerts
- **CRITICAL_ALERT**: When `waterLevel <= coach.critical_threshold` (default: 10%)
- **LOW_ALERT**: When `waterLevel <= coach.low_threshold` (default: 20%)

When an alert is triggered:
1. Record inserted into `alerts` table
2. Record inserted into `notifications` table (marked as pending)
3. SMS sent to `coach.phone` if configured
4. Message rendered using template from `message_templates` table

## Template System

### Available Placeholders

Use these placeholders in message templates:
- `{{coachId}}` — Coach number
- `{{trainId}}` — Train identifier
- `{{waterLevel}}` — Current water level (%)
- `{{distance}}` — Distance since last update (km)
- `{{speed}}` — Current speed (km/h)
- `{{avgSpeed}}` — Average speed (km/h)
- `{{timeOnTrack}}` — Time on track (minutes)
- `{{fuelStatus}}` — Fuel/tank status
- `{{timestamp}}` — Event timestamp

### Example Templates

**Critical Water Alert:**
```
CRITICAL: Coach {{coachId}} water level at {{waterLevel}}%. Immediate action required. Train {{trainId}} at {{speed}} km/h. Time: {{timestamp}}
```

**Low Water Alert:**
```
Water low on Coach {{coachId}} ({{waterLevel}}%). Check at next station. Distance: {{distance}} km. Avg speed: {{avgSpeed}} km/h.
```

## SMS Configuration

The system supports two SMS providers: **Twilio** and **Fast2SMS**.

### Environment Variables

```env
SMS_PROVIDER=twilio              # or fast2sms
SMS_API_KEY=your_api_key
SMS_SENDER_ID=RailTrack          # or sender phone for Twilio
TWILIO_ACCOUNT_SID=your_sid      # (Twilio only)
```

### Twilio Setup

1. Get your Account SID and Auth Token from twilio.com
2. Set environment variables:
   ```
   SMS_PROVIDER=twilio
   SMS_API_KEY=your_auth_token
   TWILIO_ACCOUNT_SID=your_account_sid
   SMS_SENDER_ID=+1234567890     # Your Twilio phone number
   ```

### Fast2SMS Setup

1. Get API key from fast2sms.com
2. Set environment variables:
   ```
   SMS_PROVIDER=fast2sms
   SMS_API_KEY=your_fast2sms_key
   SMS_SENDER_ID=RailTrack
   ```

### Graceful Fallback

If SMS provider is not configured:
- System logs the rendered message to console
- No SMS is sent, but the alert is still created and stored
- Process continues without failure

## Testing

### 1. Test via cURL

```bash
# Test with low water level (should trigger CRITICAL_ALERT)
curl -X POST https://your-project.supabase.co/functions/v1/telemetry \
  -H "Authorization: Bearer YOUR_ANON_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "coachId": "coach-01",
    "trainId": "train-12345",
    "waterLevel": 8,
    "distanceDelta": 2.5,
    "speed": 90,
    "avgSpeed": 75,
    "timeOnTrack": 90,
    "fuelStatus": "normal",
    "timestamp": "2025-12-12T10:30:00Z"
  }'
```

### 2. Test with Different Water Levels

```bash
# Test LOW_ALERT (waterLevel <= 20)
"waterLevel": 18

# Test OK (no alert, waterLevel > 20)
"waterLevel": 45

# Test CRITICAL_ALERT (waterLevel <= 10)
"waterLevel": 5
```

### 3. Manual Test Scenario

1. **Setup:**
   - Create a coach with `low_threshold=20, critical_threshold=10`
   - Add coach phone: `+91-XXXXXXXXXX`
   - Create message templates in `message_templates` table:
     - name: `low_water_alert`, template: `Water low on Coach {{coachId}} ({{waterLevel}}%)`
     - name: `critical_water_alert`, template: `CRITICAL: Coach {{coachId}} at {{waterLevel}}%!`

2. **Send Telemetry:**
   ```bash
   curl -X POST https://your-project.supabase.co/functions/v1/telemetry \
     -H "Authorization: Bearer YOUR_ANON_KEY" \
     -H "Content-Type: application/json" \
     -d '{
       "coachId": "coach-01",
       "trainId": "train-12345",
       "waterLevel": 8,
       "distanceDelta": 2.5,
       "speed": 90,
       "avgSpeed": 75,
       "timeOnTrack": 90,
       "fuelStatus": "normal"
     }'
   ```

3. **Verify:**
   - Check Supabase `telemetry` table for new record
   - Check Supabase `alerts` table for alert record
   - Check logs for SMS result (SMS logs or console if not configured)
   - Check `notifications` table for pending notification

### 4. Client-Side Template Testing

```typescript
import { renderTemplate, validateTemplate } from '@/lib/templateRenderer';

// Test rendering
const data = {
  coachId: 'Coach-01',
  trainId: 'Train-12345',
  waterLevel: 15,
  distance: 2.5,
  speed: 85,
  avgSpeed: 78,
  timeOnTrack: 120,
  fuelStatus: 'normal',
  timestamp: new Date().toISOString(),
};

const template = 'Water low on Coach {{coachId}} at {{waterLevel}}%. Distance: {{distance}} km.';
const rendered = renderTemplate(template, data);
// Result: "Water low on Coach Coach-01 at 15%. Distance: 2.5 km."

// Test validation
const isValid = validateTemplate(template);
// Result: { valid: true, invalidPlaceholders: [] }

// Invalid placeholder test
const invalid = validateTemplate('Coach {{coachId}} {{badPlaceholder}}');
// Result: { valid: false, invalidPlaceholders: ['{{badPlaceholder}}'] }
```

## Debugging

### Check Logs

View Supabase Edge Function logs:
```bash
supabase functions logs telemetry
```

### Common Issues

1. **Telemetry not being stored:**
   - Check if `SUPABASE_SERVICE_ROLE_KEY` is set in function environment
   - Verify `telemetry` table exists and RLS policies allow writes

2. **SMS not sending:**
   - Check if `SMS_PROVIDER`, `SMS_API_KEY` are set
   - View logs to see if provider credentials are missing
   - If not configured, system will log the message instead

3. **Alerts not triggering:**
   - Verify coach exists in `coaches` table with proper thresholds
   - Check that `coach.mute_alerts` is false
   - Verify message template exists in `message_templates` table

4. **Template rendering issues:**
   - Ensure placeholder names match exactly (case-sensitive)
   - Valid: `{{coachId}}`, `{{trainId}}`, `{{waterLevel}}`, etc.
   - Invalid: `{{coach_id}}`, `{{CoachId}}`, `{{ coachId }}`

## Integration with ESP32 Firmware

Example Arduino/ESP32 code to send telemetry:

```cpp
#include <WiFi.h>
#include <HTTPClient.h>
#include <ArduinoJson.h>

const char* supabaseUrl = "https://your-project.supabase.co";
const char* functionKey = "your-anon-key";

void sendTelemetry(String coachId, String trainId, int waterLevel, 
                   float distanceDelta, int speed, int avgSpeed, 
                   int timeOnTrack, String fuelStatus) {
  HTTPClient http;
  
  String url = String(supabaseUrl) + "/functions/v1/telemetry";
  http.begin(url);
  http.addHeader("Authorization", "Bearer " + String(functionKey));
  http.addHeader("Content-Type", "application/json");
  
  DynamicJsonDocument doc(256);
  doc["coachId"] = coachId;
  doc["trainId"] = trainId;
  doc["waterLevel"] = waterLevel;
  doc["distanceDelta"] = distanceDelta;
  doc["speed"] = speed;
  doc["avgSpeed"] = avgSpeed;
  doc["timeOnTrack"] = timeOnTrack;
  doc["fuelStatus"] = fuelStatus;
  doc["timestamp"] = getCurrentTimestamp(); // ISO 8601 format
  
  String payload;
  serializeJson(doc, payload);
  
  int httpCode = http.POST(payload);
  if (httpCode == 200) {
    Serial.println("Telemetry sent successfully");
  } else {
    Serial.print("Error: ");
    Serial.println(httpCode);
  }
  
  http.end();
}

// Call periodically (e.g., every 30 seconds)
void loop() {
  sendTelemetry("coach-01", "train-12345", 25, 5.2, 85, 78, 120, "normal");
  delay(30000); // 30 seconds
}
```

## Acceptance Criteria - ✅ Met

- ✅ Template variables replaced correctly (supports all 9 placeholders)
- ✅ Server-side parsing of telemetry JSON payload
- ✅ Storage to `telemetry` table with proper field mapping
- ✅ `renderTemplate(template, data)` function implemented
- ✅ `sendSms(phone, message)` function with provider abstraction
- ✅ Support for Twilio and Fast2SMS providers
- ✅ Graceful fallback when SMS not configured (logs instead)
- ✅ SMS sent only when alert conditions occur
- ✅ Alert creation and notification on low/critical water levels
