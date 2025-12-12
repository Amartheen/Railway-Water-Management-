# Water-Level Alert System Guide

## Overview

The RailTrack Connect water-level alert system monitors coach water levels in real-time and triggers alerts when thresholds are breached. This guide covers the complete implementation, including database schema, alert logic, UI components, and testing.

## Database Schema

### Coaches Table
Stores water level data and alert settings per coach:

```sql
coaches (
  id UUID PRIMARY KEY,
  train_id UUID NOT NULL (FK),
  coach_number VARCHAR(50),
  water_level FLOAT,                      -- Current water level 0-100%
  low_threshold FLOAT DEFAULT 20,         -- Threshold for LOW_ALERT
  critical_threshold FLOAT DEFAULT 10,    -- Threshold for CRITICAL_ALERT
  mute_alerts BOOLEAN DEFAULT FALSE,      -- User can mute alerts per coach
  last_updated TIMESTAMP,
  phone VARCHAR(20),                      -- For SMS notifications (optional)
  created_at TIMESTAMP
)
```

### Alerts Table
Creates a record each time a threshold is breached:

```sql
alerts (
  id UUID PRIMARY KEY,
  train_id UUID (FK),
  coach_id UUID (FK),
  alert_type VARCHAR(50),                 -- 'LOW_ALERT' | 'CRITICAL_ALERT'
  water_level FLOAT,                      -- Water level at time of alert
  message TEXT,                           -- Rendered template message
  is_acknowledged BOOLEAN DEFAULT FALSE,  -- User can acknowledge
  created_at TIMESTAMP
)
```

### Notifications Table
Stores sent notifications (SMS + in-app):

```sql
notifications (
  id UUID PRIMARY KEY,
  type VARCHAR(50),                       -- 'sms' | 'in_app' | 'both'
  recipient VARCHAR(255),                 -- Phone/email/system
  message TEXT,                           -- Alert message
  template_used VARCHAR(100),             -- 'low_water_alert' | 'critical_water_alert'
  status VARCHAR(50),                     -- 'pending' | 'sent' | 'failed'
  error_message TEXT,
  sent_at TIMESTAMP,
  created_at TIMESTAMP
)
```

### Message Templates Table
Define alert message templates with placeholders:

```sql
message_templates (
  id UUID PRIMARY KEY,
  name VARCHAR(100),                      -- 'low_water_alert' | 'critical_water_alert'
  template TEXT,                          -- Message with {{placeholder}}
  description TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP
)
```

## Alert Logic

### Threshold Triggers

Water level is checked on each telemetry input:

```
if waterLevel <= critical_threshold (default 10%)
  → Create CRITICAL_ALERT
  → Send SMS immediately
  → Show prominent red banner in UI

else if waterLevel <= low_threshold (default 20%)
  → Create LOW_ALERT
  → Send SMS immediately
  → Show yellow warning badge in UI

else
  → No alert (water level OK)
```

### Mute Alerts

Users can mute alerts per coach via the `coaches.mute_alerts` toggle:
- When muted: alert thresholds are NOT checked, no SMS sent, no in-app notification
- Per-coach toggle (can mute Coach A but not Coach B)
- Toggle available in both LocoPilotDashboard and CoachesPage

## Frontend Components

### 1. CoachWaterCard (`src/components/dashboard/CoachWaterCard.tsx`)

Displays individual coach water status:

**Features:**
- Water level percentage with animated gauge bar
- Status badge: "OK" (green), "LOW" (yellow), "CRITICAL" (red)
- Threshold lines (low_threshold, critical_threshold)
- Last updated timestamp with relative time
- Mute alerts toggle button
- Critical alert banner with pulsing icon
- Decline rate calculation (for projection)

**Props:**
```typescript
{
  coachId: string;
  coachNumber: string;
  waterLevel: number;                    // 0-100%
  lowThreshold: number;                  // e.g., 20
  criticalThreshold: number;             // e.g., 10
  muteAlerts: boolean;
  lastUpdated: string;                   // ISO timestamp
  declineRate?: number;                  // Optional: % decline per minute
  onToggleMute?: () => void;
}
```

### 2. CoachesPage (`src/pages/dashboard/CoachesPage.tsx`)

Full-page view for coach water monitoring:

**Features:**
- Real-time coach data polling (5s interval)
- Active alerts display at top with acknowledge button
- Status overview cards: OK count, LOW count, CRITICAL count
- Search by coach number
- Filter by status: All, OK, Low, Critical
- Grid of CoachWaterCard components
- Mute/unmute per coach

**Routes:**
- `/dashboard/coaches` - Accessible from both LocoPilotDashboard and AdminDashboard

### 3. LocoPilotDashboard Updates

Embedded coach water cards for assigned train:

**New Sections:**
- Stats: Active Coaches, Water Status, Low Alerts, Critical count
- Coach Water Monitoring section with first 3 coaches displayed
- "View All Coaches" button links to CoachesPage

**Features:**
- Real-time data fetching for assigned train coaches
- Mute/unmute per coach

### 4. AdminDashboard Updates

Centralized water monitoring:

**New Sections:**
- Updated stats: Total Trains, Active Trains, Critical Coaches, Low Water Level coaches
- Active Alerts banner (shows top 3 unacknowledged alerts)
- Water Level Status section (displays top 3 critical coaches)
- "View All Coaches" button links to CoachesPage

**Features:**
- Automatic polling (5s) for critical coaches
- Auto-refresh on water level changes
- Global alert acknowledgment

## Backend: Telemetry Function

### Endpoint
`POST /functions/v1/telemetry`

### Request Payload
```json
{
  "coachId": "coach-uuid",
  "trainId": "train-uuid",
  "waterLevel": 12,
  "distanceDelta": 5.2,
  "speed": 82,
  "avgSpeed": 78,
  "timeOnTrack": 240,
  "fuelStatus": "normal",
  "timestamp": "2025-12-12T10:30:00Z"
}
```

### Processing Steps

1. **Insert Telemetry** → Log to `telemetry` table
2. **Update Coach** → Set `water_level`, `last_updated`
3. **Check Thresholds** → Determine alert type
4. **Render Template** → Replace {{placeholders}} with actual values
5. **Create Alert** → Insert into `alerts` table
6. **Create Notification** → Insert into `notifications` table
7. **Send SMS** → If phone configured and SMS provider enabled
8. **Return Success** → HTTP 200 with success flag

### Template Placeholder System

Available placeholders for message templates:

```
{{coachId}}      — Coach number
{{trainId}}      — Train ID
{{waterLevel}}   — Current water level %
{{distance}}     — Distance delta
{{speed}}        — Current speed
{{avgSpeed}}     — Average speed
{{timeOnTrack}}  — Time on track
{{fuelStatus}}   — Fuel status
{{timestamp}}    — Telemetry timestamp
```

Example templates:

```
Low Water Alert:
"Water level on Coach {{coachId}} is {{waterLevel}}%. 
Refill required. Train {{trainId}}"

Critical Alert:
"⚠️ CRITICAL: Coach {{coachId}} water level is {{waterLevel}}%! 
Immediate action needed. Current speed: {{speed}} km/h"
```

### SMS Provider Configuration

**Environment Variables:**
```
SMS_PROVIDER        — 'twilio' or 'fast2sms'
SMS_API_KEY         — API key for provider
SMS_SENDER_ID       — Sender ID (e.g., company name)
TWILIO_ACCOUNT_SID  — For Twilio only
```

**Graceful Fallback:**
If SMS not configured, system logs message instead of failing:
```
"SMS not configured — rendered message: {to, message}"
```

## User Workflows

### For Loco Pilots

1. **View Assigned Train Coaches**
   - Log in → Dashboard shows coaches for assigned train
   - See water status cards with real-time levels
   - Mute alerts per coach if needed

2. **Monitor Critical Alerts**
   - CoachWaterCard shows red banner if critical
   - Receive SMS alerts (if configured)
   - Can toggle mute to suppress further notifications

3. **View All Coaches**
   - Click "View All Coaches" → CoachesPage
   - Search/filter by coach number or status
   - Acknowledge active alerts

### For Admins

1. **Monitor Fleet**
   - Dashboard shows critical/low coach counts
   - Top 3 water status cards displayed
   - Active alerts banner at top

2. **Global Management**
   - CoachesPage shows all coaches fleet-wide
   - Filter by status (Critical, Low, OK)
   - Acknowledge and clear alerts

3. **Configure Alerts**
   - Edit `coaches.low_threshold`, `critical_threshold` per coach
   - Set `coaches.phone` for SMS delivery
   - Mute problematic coaches if needed

## Testing

### Manual Test Cases

#### Test 1: Low Alert Trigger
```bash
# Water level = 15% (between critical:10 and low:20)
POST /functions/v1/telemetry
{
  "coachId": "coach-id",
  "trainId": "train-id",
  "waterLevel": 15
}

Expected:
✓ Alert created with type LOW_ALERT
✓ Message template rendered
✓ SMS sent (if provider configured)
✓ CoachWaterCard shows yellow badge
✓ Notification displayed
```

#### Test 2: Critical Alert Trigger
```bash
# Water level = 8% (below critical:10)
POST /functions/v1/telemetry
{
  "coachId": "coach-id",
  "trainId": "train-id",
  "waterLevel": 8
}

Expected:
✓ Alert created with type CRITICAL_ALERT
✓ Red banner displayed with pulsing icon
✓ SMS sent immediately
✓ Acknowledge button visible in UI
```

#### Test 3: Mute Alerts
```bash
# Update coach with mute_alerts = true
PATCH /coaches/coach-id
{ "mute_alerts": true }

# Send telemetry at critical level
POST /functions/v1/telemetry
{
  "coachId": "coach-id",
  "waterLevel": 8
}

Expected:
✓ Alert NOT created
✓ SMS NOT sent
✓ No notification displayed
✓ Mute toggle shows "Muted" status
```

#### Test 4: Level Recovery
```bash
# Water level drops to critical
POST /functions/v1/telemetry
{
  "coachId": "coach-id",
  "waterLevel": 8
}

# Then recovers above low threshold
POST /functions/v1/telemetry
{
  "coachId": "coach-id",
  "waterLevel": 25
}

Expected:
✓ First telemetry creates CRITICAL_ALERT
✓ Second telemetry does NOT create new alert
✓ CoachWaterCard status updates to "OK" (green)
✓ Alert remains in table with is_acknowledged = false
```

### Using Test Scripts

**PowerShell (Windows):**
```powershell
.\scripts\test-telemetry.ps1 `
  -SupabaseUrl "https://your-project.supabase.co" `
  -AnonKey "your-anon-key"
```

**Bash (Unix/Mac):**
```bash
./scripts/test-telemetry.sh \
  --supabase-url "https://your-project.supabase.co" \
  --anon-key "your-anon-key"
```

Both scripts run 4 scenarios:
1. Normal water level (no alert)
2. Low water level (LOW_ALERT)
3. Critical water level (CRITICAL_ALERT)
4. Multiple coaches (batch test)

## Debugging Checklist

- [ ] Coach record exists in `coaches` table with valid `train_id`
- [ ] `coaches.low_threshold` and `critical_threshold` are set (defaults: 20, 10)
- [ ] `coaches.mute_alerts` is false (or true if intentionally muting)
- [ ] Message template exists: `low_water_alert`, `critical_water_alert`
- [ ] Template placeholders match available data fields
- [ ] SMS provider env vars set (SMS_PROVIDER, SMS_API_KEY)
- [ ] Coach has phone number if SMS expected
- [ ] Supabase Edge Function deployed and accessible
- [ ] Check function logs: Supabase → Edge Functions → Logs
- [ ] Test telemetry endpoint with valid coachId and trainId
- [ ] Verify alerts appear in Supabase → alerts table
- [ ] Check UI updates reflect new alerts within 5s polling interval

## Performance Considerations

- **Polling Interval:** 5 seconds (CoachesPage and AdminDashboard alerts)
- **Database Indexes:** Create index on `coaches(train_id)` for faster queries
- **Alert Deduplication:** Only one alert per coach per threshold boundary (not per telemetry)
- **Archive Old Alerts:** Keep alerts table lean by archiving acknowledged alerts monthly

## Future Enhancements

1. **Alert Escalation:** Automatic escalation if not acknowledged within N minutes
2. **Threshold Customization:** User-defined thresholds per coach/train
3. **Predictive Alerts:** Alert before critical based on decline rate
4. **Integration:** Slack/Teams notifications for admins
5. **Dashboard Widgets:** Embed coach cards on home dashboard
6. **Historical Reports:** Water consumption trends by coach/route
7. **Automated Actions:** Auto-trigger maintenance tickets at critical level
