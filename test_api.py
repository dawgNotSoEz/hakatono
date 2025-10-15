#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
API Test Script for ML Prediction Endpoint
Tests the backend API integration with various scenarios
"""

import requests
import json
import time
import sys
from typing import Dict, Any

# Configuration
API_BASE_URL = "https://ian-preplacental-hermila.ngrok-free.dev"
HEADERS = {
    "Content-Type": "application/json",
    "ngrok-skip-browser-warning": "true"
}

def test_endpoint(endpoint: str, method: str = "GET", data: Dict[Any, Any] = None) -> Dict[Any, Any]:
    """Test a specific endpoint"""
    url = f"{API_BASE_URL}{endpoint}"
    
    try:
        if method.upper() == "GET":
            response = requests.get(url, headers=HEADERS, timeout=30)
        elif method.upper() == "POST":
            response = requests.post(url, headers=HEADERS, json=data, timeout=30)
        else:
            raise ValueError(f"Unsupported method: {method}")
        
        print(f"Testing {method} {endpoint}")
        print(f"   Status Code: {response.status_code}")
        
        if response.status_code == 200:
            result = response.json()
            print(f"   SUCCESS: {json.dumps(result, indent=2)}")
            return {"success": True, "data": result}
        else:
            print(f"   ERROR: {response.text}")
            return {"success": False, "error": response.text}
            
    except requests.exceptions.Timeout:
        print(f"   TIMEOUT: Request took too long")
        return {"success": False, "error": "Timeout"}
    except requests.exceptions.ConnectionError:
        print(f"   CONNECTION ERROR: Unable to connect to server")
        return {"success": False, "error": "Connection Error"}
    except Exception as e:
        print(f"   EXCEPTION: {str(e)}")
        return {"success": False, "error": str(e)}

def test_status_endpoint():
    """Test the status endpoint"""
    print("\n" + "="*60)
    print("Testing Status Endpoint")
    print("="*60)
    return test_endpoint("/status", "GET")

def test_verify_endpoint():
    """Test the verify endpoint"""
    print("\n" + "="*60)
    print("Testing Verify Endpoint")
    print("="*60)
    return test_endpoint("/verify", "GET")

def test_predict_endpoint():
    """Test the ML prediction endpoint with sample data"""
    print("\n" + "="*60)
    print("Testing ML Prediction Endpoint")
    print("="*60)
    
    # Sample test data - Low risk scenario
    low_risk_data = {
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
    }
    
    print("Testing with Low Risk Data:")
    result1 = test_endpoint("/predict", "POST", low_risk_data)
    
    # Sample test data - High risk scenario
    high_risk_data = {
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
    }
    
    print("\nTesting with High Risk Data:")
    result2 = test_endpoint("/predict", "POST", high_risk_data)
    
    # Sample test data - Invalid data
    invalid_data = {
        "fullName": "",
        "email": "invalid-email",
        "loanAmount": -1000
    }
    
    print("\nTesting with Invalid Data:")
    result3 = test_endpoint("/predict", "POST", invalid_data)
    
    return {"low_risk": result1, "high_risk": result2, "invalid": result3}

def test_edge_cases():
    """Test edge cases and error handling"""
    print("\n" + "="*60)
    print("Testing Edge Cases")
    print("="*60)
    
    # Test with empty data
    print("Testing with Empty Data:")
    result1 = test_endpoint("/predict", "POST", {})
    
    # Test with missing required fields
    print("\nTesting with Missing Fields:")
    result2 = test_endpoint("/predict", "POST", {"fullName": "Test"})
    
    # Test with invalid JSON (this will be handled by requests)
    print("\nTesting with Malformed Data:")
    malformed_data = {
        "fullName": "Test",
        "loanAmount": "not_a_number"
    }
    result3 = test_endpoint("/predict", "POST", malformed_data)
    
    return {"empty": result1, "missing_fields": result2, "malformed": result3}

def run_all_tests():
    """Run all API tests"""
    print("Starting API Integration Tests")
    print(f"Testing API at: {API_BASE_URL}")
    print(f"Test started at: {time.strftime('%Y-%m-%d %H:%M:%S')}")
    
    results = {}
    
    # Test basic endpoints
    results["status"] = test_status_endpoint()
    results["verify"] = test_verify_endpoint()
    
    # Test ML prediction endpoint
    results["predict"] = test_predict_endpoint()
    
    # Test edge cases
    results["edge_cases"] = test_edge_cases()
    
    # Summary
    print("\n" + "="*60)
    print("TEST SUMMARY")
    print("="*60)
    
    total_tests = 0
    passed_tests = 0
    
    for category, category_results in results.items():
        if isinstance(category_results, dict) and "success" in category_results:
            total_tests += 1
            if category_results["success"]:
                passed_tests += 1
                print(f"PASSED: {category}")
            else:
                print(f"FAILED: {category} - {category_results.get('error', 'Unknown error')}")
        elif isinstance(category_results, dict):
            for sub_test, sub_result in category_results.items():
                total_tests += 1
                if sub_result.get("success", False):
                    passed_tests += 1
                    print(f"PASSED: {category}.{sub_test}")
                else:
                    print(f"FAILED: {category}.{sub_test} - {sub_result.get('error', 'Unknown error')}")
    
    print(f"\nResults: {passed_tests}/{total_tests} tests passed")
    
    if passed_tests == total_tests:
        print("All tests passed! API integration is working correctly.")
        return True
    else:
        print("Some tests failed. Please check the API implementation.")
        return False

if __name__ == "__main__":
    success = run_all_tests()
    sys.exit(0 if success else 1)
