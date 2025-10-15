#!/bin/bash

# API Test Script using cURL
# Tests the backend API integration

API_BASE_URL="https://ian-preplacental-hermila.ngrok-free.dev"

echo "🚀 Starting API Integration Tests with cURL"
echo "🌐 Testing API at: $API_BASE_URL"
echo "⏰ Test started at: $(date)"
echo ""

# Function to test endpoint
test_endpoint() {
    local method=$1
    local endpoint=$2
    local data=$3
    local description=$4
    
    echo "🔍 Testing $description"
    echo "   $method $endpoint"
    
    if [ "$method" = "GET" ]; then
        response=$(curl -s -w "\n%{http_code}" -H "ngrok-skip-browser-warning: true" "$API_BASE_URL$endpoint")
    elif [ "$method" = "POST" ]; then
        response=$(curl -s -w "\n%{http_code}" -H "Content-Type: application/json" -H "ngrok-skip-browser-warning: true" -d "$data" "$API_BASE_URL$endpoint")
    fi
    
    http_code=$(echo "$response" | tail -n1)
    body=$(echo "$response" | head -n -1)
    
    if [ "$http_code" = "200" ]; then
        echo "   ✅ Success (HTTP $http_code)"
        echo "   Response: $body"
    else
        echo "   ❌ Failed (HTTP $http_code)"
        echo "   Response: $body"
    fi
    echo ""
}

# Test status endpoint
echo "============================================================"
echo "📊 Testing Status Endpoint"
echo "============================================================"
test_endpoint "GET" "/status" "" "Status Check"

# Test verify endpoint
echo "============================================================"
echo "🔐 Testing Verify Endpoint"
echo "============================================================"
test_endpoint "GET" "/verify" "" "Human Verification"

# Test ML prediction endpoint with low risk data
echo "============================================================"
echo "🤖 Testing ML Prediction Endpoint"
echo "============================================================"

low_risk_data='{
  "fullName": "John Doe",
  "email": "john.doe@example.com",
  "collegeName": "MIT",
  "course": "Engineering",
  "loanAmount": 500000,
  "panNumber": "ABCDE1234F",
  "typingSpeed": 45,
  "typingSpeedQuartile": 2,
  "keystrokeDensity": 3.2,
  "hesitationTime": 150,
  "hesitationPattern": "natural",
  "copyPasteCount": 0,
  "copyPasteRatio": 0,
  "scrollBehavior": 85,
  "mouseMovements": 25,
  "formCompletionTime": 120,
  "speedCategory": "average",
  "botLikelihood": 15
}'

echo "📝 Testing with Low Risk Data:"
test_endpoint "POST" "/predict" "$low_risk_data" "Low Risk Prediction"

# Test ML prediction endpoint with high risk data
high_risk_data='{
  "fullName": "Bot User",
  "email": "bot@fake.com",
  "collegeName": "Fake University",
  "course": "Engineering",
  "loanAmount": 1500000,
  "panNumber": "FAKE1234X",
  "typingSpeed": 200,
  "typingSpeedQuartile": 4,
  "keystrokeDensity": 15.5,
  "hesitationTime": 50,
  "hesitationPattern": "bot-like",
  "copyPasteCount": 10,
  "copyPasteRatio": 45,
  "scrollBehavior": 5,
  "mouseMovements": 2,
  "formCompletionTime": 3,
  "speedCategory": "ultra-fast",
  "botLikelihood": 85
}'

echo "📝 Testing with High Risk Data:"
test_endpoint "POST" "/predict" "$high_risk_data" "High Risk Prediction"

# Test with empty data
echo "📝 Testing with Empty Data:"
test_endpoint "POST" "/predict" "{}" "Empty Data Test"

echo "============================================================"
echo "📋 Test Summary"
echo "============================================================"
echo "✅ All cURL tests completed!"
echo "⏰ Test finished at: $(date)"
echo ""
echo "💡 Next Steps:"
echo "   1. Start your backend server: cd face-backend && python server.py"
echo "   2. Start your frontend: npm run dev"
echo "   3. Test the integration in the browser"
echo "   4. Check browser console for API calls"


