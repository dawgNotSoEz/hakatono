#!/usr/bin/env python3
# -*- coding: utf-8 -*-

import requests
import json

def test_local_backend():
    """Test the local backend endpoints"""
    
    base_url = "http://localhost:5000"
    
    print("Testing Local Backend Endpoints")
    print("=" * 40)
    
    # Test 1: Status endpoint
    print("\n1. Testing /status endpoint...")
    try:
        response = requests.get(f"{base_url}/status")
        if response.status_code == 200:
            print("SUCCESS: /status endpoint working")
            print(f"Response: {response.json()}")
        else:
            print(f"ERROR: Status {response.status_code}")
    except Exception as e:
        print(f"ERROR: {e}")
    
    # Test 2: Verify endpoint
    print("\n2. Testing /verify endpoint...")
    try:
        response = requests.get(f"{base_url}/verify")
        if response.status_code == 200:
            print("SUCCESS: /verify endpoint working")
            print(f"Response: {response.json()}")
        else:
            print(f"ERROR: Status {response.status_code}")
    except Exception as e:
        print(f"ERROR: {e}")
    
    # Test 3: Verify-document endpoint (no file)
    print("\n3. Testing /verify-document endpoint...")
    try:
        response = requests.post(f"{base_url}/verify-document")
        if response.status_code == 400:
            result = response.json()
            if result.get('error') == 'file_required':
                print("SUCCESS: /verify-document endpoint working")
                print(f"Response: {result}")
            else:
                print(f"ERROR: Unexpected response: {result}")
        else:
            print(f"ERROR: Expected 400, got {response.status_code}")
    except Exception as e:
        print(f"ERROR: {e}")
    
    # Test 4: Predict endpoint
    print("\n4. Testing /predict endpoint...")
    try:
        response = requests.post(f"{base_url}/predict", json={})
        if response.status_code == 400:
            result = response.json()
            if result.get('error') == 'No data provided':
                print("SUCCESS: /predict endpoint working")
                print(f"Response: {result}")
            else:
                print(f"ERROR: Unexpected response: {result}")
        else:
            print(f"ERROR: Expected 400, got {response.status_code}")
    except Exception as e:
        print(f"ERROR: {e}")
    
    print("\n" + "=" * 40)
    print("Local Backend Test Complete")

if __name__ == "__main__":
    test_local_backend()


