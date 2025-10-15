#!/usr/bin/env python3
# -*- coding: utf-8 -*-

import requests
import io

def create_test_pdf():
    """Create a simple test PDF with PAN card content"""
    from reportlab.pdfgen import canvas
    from reportlab.lib.pagesizes import letter
    
    buffer = io.BytesIO()
    p = canvas.Canvas(buffer, pagesize=letter)
    
    # Add PAN card content
    p.drawString(100, 750, "PERMANENT ACCOUNT NUMBER")
    p.drawString(100, 700, "INCOME TAX DEPARTMENT")
    p.drawString(100, 650, "GOVERNMENT OF INDIA")
    p.drawString(100, 600, "PAN: ABCDE1234F")
    p.drawString(100, 550, "Name: Test User")
    p.drawString(100, 500, "Father's Name: Test Father")
    p.drawString(100, 450, "Date of Birth: 01/01/1990")
    p.drawString(100, 400, "Signature")
    
    p.showPage()
    p.save()
    
    buffer.seek(0)
    return buffer.getvalue()

def test_document_verification():
    """Test document verification with a real PDF"""
    
    print("Testing Document Verification with PDF")
    print("=" * 40)
    
    try:
        # Create test PDF
        pdf_content = create_test_pdf()
        print(f"Created test PDF: {len(pdf_content)} bytes")
        
        # Test the endpoint
        files = {'file': ('test_pan.pdf', pdf_content, 'application/pdf')}
        
        response = requests.post('http://localhost:5000/verify-document', files=files)
        
        print(f"Response Status: {response.status_code}")
        print(f"Response Content: {response.text}")
        
        if response.status_code == 200:
            result = response.json()
            print("SUCCESS: Document verification working!")
            print(f"Verification Result: {result}")
        else:
            print(f"ERROR: Unexpected status {response.status_code}")
            
    except Exception as e:
        print(f"ERROR: {e}")

if __name__ == "__main__":
    test_document_verification()


