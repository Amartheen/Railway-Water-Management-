# Water-Level Alert System - Visual Reference Card

## Alert Threshold Diagram

```
100% ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    │                                           
    │     ✅ OK STATUS                         
    │     Green Badge, No Alert                
    │                                           
 20% ├─────────────────────────────────────────  ← LOW_THRESHOLD
    │                                           
    │     ⚠️  LOW_ALERT STATUS                 
    │     Yellow Badge, SMS Sent               
    │                                           
 10% ├─────────────────────────────────────────  ← CRITICAL_THRESHOLD
    │                                           
    │     🚨 CRITICAL_ALERT STATUS             
    │     Red Badge, Red Banner, SMS Sent      
    │     (Pulsing Animation)                  
    │                                           
  0% ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

## Component Hierarchy

```
DashboardLayout
├─ LocoPilotDashboard
│  ├─ Stats (Active Coaches, Water Status, etc.)
│  ├─ Coach Water Monitoring Section
│  │  └─ CoachWaterCard[] (first 3)
│  └─ Link: "View All Coaches" → /dashboard/coaches
│
├─ AdminDashboard
│  ├─ Stats (Critical Coaches, Low Water, etc.)
│  ├─ Active Alerts Banner
│  │  └─ Acknowledge buttons
│  ├─ Water Level Status Section
│  │  └─ CoachWaterCard[] (top 3 critical)
│  └─ Link: "View All Coaches" → /dashboard/coaches
│
└─ CoachesPage (/dashboard/coaches)
   ├─ Active Alerts Banner
   ├─ Status Overview Cards (OK, LOW, CRITICAL counts)
   ├─ Search Bar + Filter Tabs
   └─ CoachWaterCard[] Grid (all coaches)
      └─ Per-card:
         ├─ Water gauge
         ├─ Status badge
         ├─ Critical banner (if critical)
         ├─ Last updated time
         └─ Mute toggle button
```

## CoachWaterCard Anatomy

```
┌──────────────────────────────────────────┐
│ 🚨 CRITICAL WATER LEVEL      (only if CRITICAL)
│ ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ 
│ Coach A07              [CRITICAL] ← Badge
│ ID: 12f4e8a2                        
│ 
│ 💧 Water Level          35%         ← Colored %
│ ████████░░░░░░░░░░░░░░░░░░░░░░░░ ← Gauge
│ Critical: 10% | Low: 20%          ← Thresholds
│
│ 📊 Decline Rate: 2.3% / min       ← Optional
│
│ 🕐 2 mins ago          [🔔 Active] ← Updated + Mute
└──────────────────────────────────────────┘
```

## Data Flow: ESP32 → Database → UI

```
ESP32 Sensor
    │
    │ Water Level = 15%
    ↓
POST /functions/v1/telemetry
    ├─ coachId
    ├─ trainId
    ├─ waterLevel: 15
    └─ timestamp
    │
    ↓
Telemetry Function
    ├─ Update coaches.water_level = 15
    ├─ Check 15 ≤ 20? YES → LOW_ALERT
    ├─ Get coach.mute_alerts? NO → Continue
    ├─ Render template "Water low..."
    ├─ Insert alerts table
    ├─ Insert notifications table
    └─ Send SMS (if phone + provider)
    │
    ↓
React Query Polling (5s)
    ├─ Fetch /coaches?train_id=xxx
    ├─ Invalidate cache on mute/update
    └─ Re-render CoachWaterCard
    │
    ↓
CoachWaterCard Component
    ├─ Render water_level = 15%
    ├─ Show waterLevel ≤ 20? → "LOW" badge (yellow)
    ├─ Show last_updated timestamp
    ├─ Show mute_alerts button
    └─ Display gauge: ████░░░░░░ 15%
```

## Status Badge Colors

```
┌─────────────────────────────────────────┐
│                                         │
│  🟢 OK              🟡 LOW              │
│  waterLevel > 20%   waterLevel ≤ 20%   │
│  Green Badge        Yellow Badge       │
│  No Alert           LOW_ALERT          │
│                                         │
│           🔴 CRITICAL                  │
│           waterLevel ≤ 10%             │
│           Red Badge + Pulsing Banner   │
│           CRITICAL_ALERT               │
│                                         │
└─────────────────────────────────────────┘
```

## Mute Alerts State Machine

```
ALERTS ACTIVE (Button: 🔔 Active)
    ↓ User clicks "Mute"
    ↓ coaches.mute_alerts = true
    ↓
ALERTS MUTED (Button: 🔕 Muted)
    │ Threshold checks: SKIPPED
    │ SMS sending: DISABLED
    │ Alert creation: DISABLED
    │ Water level updates: CONTINUE
    ↓ User clicks "Unmute"
    ↓ coaches.mute_alerts = false
    ↓
ALERTS ACTIVE (Button: 🔔 Active)
    │ Threshold checks: RESUME
    │ SMS sending: RESUME
    │ Alert creation: RESUME
```

## Alert Lifecycle

```
THRESHOLD CROSSED
waterLevel = 8% (below critical_threshold 10%)
    │
    ↓
ALERT CREATED
alerts.alert_type = 'CRITICAL_ALERT'
alerts.is_acknowledged = false
    │
    ├─→ SMS SENT (if configured)
    ├─→ NOTIFICATION RECORD CREATED
    │
    ↓
DASHBOARD DISPLAYS
Red banner in CoachWaterCard
Active alerts banner in CoachesPage
Critical count in stats
    │
    ├─→ User acknowledges alert
    │    alerts.is_acknowledged = true
    │    Removed from "Active Alerts"
    │    Stays in alerts table (history)
    │
    ↓
WATER LEVEL RECOVERS
waterLevel = 25% (above low_threshold 20%)
    │
    ├─→ No NEW alert created
    │    (already have active alert)
    │
    ↓
BADGE UPDATES
CoachWaterCard badge changes: RED → GREEN
Status shows: "CRITICAL" → "OK"
But alert remains in database until acknowledged
```

## Message Template Variables

```
Available in {{placeholder}} syntax:

{{coachId}}          Coach number/identifier
{{trainId}}          Train ID/number
{{waterLevel}}       Current water level %
{{distance}}         Distance traveled
{{speed}}            Current speed
{{avgSpeed}}         Average speed
{{timeOnTrack}}      Time on track
{{fuelStatus}}       Fuel status
{{timestamp}}        Measurement timestamp

Example:
Template: "Water low on Coach {{coachId}}: {{waterLevel}}%"
Data: { coachId: "A07", waterLevel: 15 }
Result: "Water low on Coach A07: 15%"
```

## Quick Actions Reference

| Action | Where | How |
|--------|-------|-----|
| View All Coaches | LocoPilotDashboard | Click "View All Coaches" button |
| View All Coaches | AdminDashboard | Click "View All Coaches" button |
| Mute Coach | CoachWaterCard | Click 🔔 button → 🔕 shows |
| Unmute Coach | CoachWaterCard | Click 🔕 button → 🔔 shows |
| Search Coaches | CoachesPage | Type in search box |
| Filter by Status | CoachesPage | Click tab: All, OK, Low, Critical |
| Acknowledge Alert | CoachesPage | Click "Acknowledge" in alert banner |

## Response Times

```
Telemetry Input
    ↓
~50ms   Water level recorded in coaches table
~100ms  Alert created in alerts table
~1s     SMS sent (async)
~5s     Dashboard polls and detects new alert
~100ms  UI re-renders with new status
        ════════════════════════════════════
Total:  5.25s from telemetry to visual update
```

## Database Queries

```sql
-- Get coaches for a train (LocoPilotDashboard)
SELECT * FROM coaches WHERE train_id = $1;

-- Get all coaches with water status (CoachesPage)
SELECT * FROM coaches ORDER BY water_level ASC;

-- Get active alerts (Admin)
SELECT * FROM alerts WHERE is_acknowledged = false;

-- Get critical coaches (AdminDashboard)
SELECT * FROM coaches 
WHERE water_level <= critical_threshold
ORDER BY water_level ASC
LIMIT 3;

-- Update mute status (Per-coach)
UPDATE coaches SET mute_alerts = $1 WHERE id = $2;

-- Create alert
INSERT INTO alerts (coach_id, train_id, alert_type, water_level, message)
VALUES ($1, $2, $3, $4, $5);

-- Acknowledge alert
UPDATE alerts SET is_acknowledged = true WHERE id = $1;
```

## Configuration Values

```
Default Thresholds (per coach):
├─ low_threshold: 20%
└─ critical_threshold: 10%

SMS Provider (in Supabase env):
├─ SMS_PROVIDER: 'twilio' | 'fast2sms'
├─ SMS_API_KEY: <your-api-key>
└─ SMS_SENDER_ID: <sender-name>

Polling Interval:
├─ CoachesPage: 5 seconds
├─ AdminDashboard: 5 seconds
└─ LocoPilotDashboard: on-demand (not polling)
```

## File Locations Quick Ref

```
Frontend Components:
├─ src/components/dashboard/CoachWaterCard.tsx
├─ src/pages/dashboard/CoachesPage.tsx (NEW)
├─ src/pages/dashboard/LocoPilotDashboard.tsx
├─ src/pages/dashboard/AdminDashboard.tsx
└─ src/App.tsx (routes)

Backend:
└─ supabase/functions/telemetry/index.ts

Documentation:
├─ WATER_ALERT_QUICKSTART.md
├─ WATER_ALERT_GUIDE.md
├─ WATER_ALERT_IMPLEMENTATION.md
└─ WATER_ALERT_COMPLETE.md
```

---

**Remember:** Save `water_level`, `low_threshold`, `critical_threshold`, and `mute_alerts` in coaches table!
