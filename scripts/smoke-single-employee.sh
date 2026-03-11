#!/usr/bin/env bash
set -euo pipefail

API_BASE_URL="${API_BASE_URL:-http://localhost:3001}"

echo "[1/6] Accept invite"
AUTH_RESP=$(curl -sS -X POST "$API_BASE_URL/auth/invite/accept" \
  -H 'Content-Type: application/json' \
  -d '{"token":"invite-demo-2026","email":"founder@example.com","displayName":"Founder"}')

USER_ID=$(echo "$AUTH_RESP" | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{const j=JSON.parse(s);process.stdout.write(j.user.id)})')

echo "User ID: $USER_ID"

echo "[2/6] Create company"
COMPANY_RESP=$(curl -sS -X POST "$API_BASE_URL/companies" \
  -H 'Content-Type: application/json' \
  -d "{\"name\":\"Demo One-Person Company\",\"ownerUserId\":\"$USER_ID\"}")

COMPANY_ID=$(echo "$COMPANY_RESP" | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{const j=JSON.parse(s);process.stdout.write(j.id)})')
echo "Company ID: $COMPANY_ID"

echo "[3/6] Pick first employee"
EMPLOYEE_ID=$(curl -sS "$API_BASE_URL/employees" | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{const j=JSON.parse(s);process.stdout.write(j[0].id)})')
echo "Employee ID: $EMPLOYEE_ID"

echo "[4/6] Hire employee"
curl -sS -X POST "$API_BASE_URL/companies/$COMPANY_ID/hire" \
  -H 'Content-Type: application/json' \
  -d "{\"employeeId\":\"$EMPLOYEE_ID\"}" >/dev/null

echo "[5/6] Create task"
TASK_RESP=$(curl -sS -X POST "$API_BASE_URL/tasks" \
  -H 'Content-Type: application/json' \
  -d "{\"companyId\":\"$COMPANY_ID\",\"employeeId\":\"$EMPLOYEE_ID\",\"goal\":\"Generate a weekly marketing content plan\",\"input\":{\"channels\":[\"LinkedIn\",\"X\"],\"targetAudience\":\"B2B founders\"}}")

TASK_ID=$(echo "$TASK_RESP" | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{const j=JSON.parse(s);process.stdout.write(j.id)})')
TASK_STATUS=$(echo "$TASK_RESP" | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{const j=JSON.parse(s);process.stdout.write(j.status)})')

echo "Task ID: $TASK_ID"
echo "Task Status: $TASK_STATUS"

echo "[6/6] Fetch task details"
curl -sS "$API_BASE_URL/tasks/$TASK_ID" | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{const j=JSON.parse(s);console.log(JSON.stringify({id:j.id,status:j.status,traces:j.traces.length,result:j.result},null,2))})'

echo "Smoke flow finished"
