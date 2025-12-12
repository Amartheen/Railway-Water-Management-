#!/bin/bash

# Telemetry System Test Script
# This script sends sample telemetry payloads to the Supabase Edge Function

# Configuration - Update these with your values
SUPABASE_URL="https://your-project.supabase.co"
ANON_KEY="your-anon-key"
FUNCTION_URL="$SUPABASE_URL/functions/v1/telemetry"

# Color codes for output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${YELLOW}=== Railtrack Telemetry Test Suite ===${NC}\n"

# Test 1: Normal water level (no alert)
test_normal() {
  echo -e "${YELLOW}Test 1: Normal Water Level (no alert)${NC}"
  PAYLOAD=$(cat <<EOF
{
  "coachId": "coach-01",
  "trainId": "train-12345",
  "waterLevel": 45,
  "distanceDelta": 5.2,
  "speed": 85,
  "avgSpeed": 78,
  "timeOnTrack": 120,
  "fuelStatus": "normal",
  "timestamp": "$(date -u +%Y-%m-%dT%H:%M:%SZ)"
}
EOF
)
  
  RESPONSE=$(curl -s -X POST "$FUNCTION_URL" \
    -H "Authorization: Bearer $ANON_KEY" \
    -H "Content-Type: application/json" \
    -d "$PAYLOAD")
  
  if echo "$RESPONSE" | grep -q "success"; then
    echo -e "${GREEN}✓ PASS${NC}\n"
  else
    echo -e "${RED}✗ FAIL${NC}\nResponse: $RESPONSE\n"
  fi
}

# Test 2: Low water level alert
test_low_alert() {
  echo -e "${YELLOW}Test 2: Low Water Level (should trigger LOW_ALERT)${NC}"
  PAYLOAD=$(cat <<EOF
{
  "coachId": "coach-01",
  "trainId": "train-12345",
  "waterLevel": 18,
  "distanceDelta": 3.2,
  "speed": 75,
  "avgSpeed": 70,
  "timeOnTrack": 90,
  "fuelStatus": "low",
  "timestamp": "$(date -u +%Y-%m-%dT%H:%M:%SZ)"
}
EOF
)
  
  RESPONSE=$(curl -s -X POST "$FUNCTION_URL" \
    -H "Authorization: Bearer $ANON_KEY" \
    -H "Content-Type: application/json" \
    -d "$PAYLOAD")
  
  if echo "$RESPONSE" | grep -q "success"; then
    echo -e "${GREEN}✓ PASS${NC}\n"
  else
    echo -e "${RED}✗ FAIL${NC}\nResponse: $RESPONSE\n"
  fi
}

# Test 3: Critical water level alert
test_critical_alert() {
  echo -e "${YELLOW}Test 3: Critical Water Level (should trigger CRITICAL_ALERT)${NC}"
  PAYLOAD=$(cat <<EOF
{
  "coachId": "coach-01",
  "trainId": "train-12345",
  "waterLevel": 8,
  "distanceDelta": 1.5,
  "speed": 45,
  "avgSpeed": 50,
  "timeOnTrack": 60,
  "fuelStatus": "critical",
  "timestamp": "$(date -u +%Y-%m-%dT%H:%M:%SZ)"
}
EOF
)
  
  RESPONSE=$(curl -s -X POST "$FUNCTION_URL" \
    -H "Authorization: Bearer $ANON_KEY" \
    -H "Content-Type: application/json" \
    -d "$PAYLOAD")
  
  if echo "$RESPONSE" | grep -q "success"; then
    echo -e "${GREEN}✓ PASS${NC}\n"
  else
    echo -e "${RED}✗ FAIL${NC}\nResponse: $RESPONSE\n"
  fi
}

# Test 4: Multiple coaches
test_multiple_coaches() {
  echo -e "${YELLOW}Test 4: Multiple Coaches${NC}"
  for i in {1..3}; do
    WATER=$((20 + (i * 10)))
    PAYLOAD=$(cat <<EOF
{
  "coachId": "coach-0$i",
  "trainId": "train-12345",
  "waterLevel": $WATER,
  "distanceDelta": $((i * 2)).5,
  "speed": $((80 + (i * 5))),
  "avgSpeed": $((70 + (i * 5))),
  "timeOnTrack": $((100 + (i * 20))),
  "fuelStatus": "normal",
  "timestamp": "$(date -u +%Y-%m-%dT%H:%M:%SZ)"
}
EOF
)
    
    RESPONSE=$(curl -s -X POST "$FUNCTION_URL" \
      -H "Authorization: Bearer $ANON_KEY" \
      -H "Content-Type: application/json" \
      -d "$PAYLOAD")
    
    if echo "$RESPONSE" | grep -q "success"; then
      echo -e "  Coach $i: ${GREEN}✓${NC}"
    else
      echo -e "  Coach $i: ${RED}✗${NC}"
    fi
  done
  echo ""
}

# Run tests
main() {
  if [ "$ANON_KEY" = "your-anon-key" ] || [ "$SUPABASE_URL" = "https://your-project.supabase.co" ]; then
    echo -e "${RED}ERROR: Please update SUPABASE_URL and ANON_KEY in the script${NC}"
    exit 1
  fi
  
  test_normal
  test_low_alert
  test_critical_alert
  test_multiple_coaches
  
  echo -e "${YELLOW}=== Test Suite Complete ===${NC}"
}

main
