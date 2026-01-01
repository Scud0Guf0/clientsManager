import requests
import sys
import json
from datetime import datetime, timedelta

class ClientTimelineAPITester:
    def __init__(self, base_url="https://client-timeline.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.tests_run = 0
        self.tests_passed = 0
        self.created_client_id = None

    def run_test(self, name, method, endpoint, expected_status, data=None, params=None):
        """Run a single API test"""
        url = f"{self.api_url}/{endpoint}" if endpoint else self.api_url
        headers = {'Content-Type': 'application/json'}

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, params=params)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=headers)
            elif method == 'DELETE':
                response = requests.delete(url, headers=headers)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    response_data = response.json()
                    print(f"   Response: {json.dumps(response_data, indent=2)[:200]}...")
                    return True, response_data
                except:
                    return True, {}
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                try:
                    error_data = response.json()
                    print(f"   Error: {error_data}")
                except:
                    print(f"   Error: {response.text}")
                return False, {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            return False, {}

    def test_api_root(self):
        """Test API root endpoint"""
        return self.run_test("API Root", "GET", "", 200)

    def test_get_colors(self):
        """Test get available colors"""
        success, response = self.run_test("Get Colors", "GET", "colors", 200)
        if success and isinstance(response, list) and len(response) > 0:
            print(f"   Found {len(response)} colors")
            return True
        return False

    def test_create_client(self):
        """Test client creation"""
        client_data = {
            "name": f"Test Client {datetime.now().strftime('%H%M%S')}",
            "email": "test@example.com",
            "phone": "+39 123 456 7890",
            "color": "#06b6d4"
        }
        success, response = self.run_test("Create Client", "POST", "clients", 200, client_data)
        if success and 'id' in response:
            self.created_client_id = response['id']
            print(f"   Created client with ID: {self.created_client_id}")
            return True
        return False

    def test_get_clients(self):
        """Test get all clients"""
        success, response = self.run_test("Get All Clients", "GET", "clients", 200)
        if success and isinstance(response, list):
            print(f"   Found {len(response)} clients")
            return True
        return False

    def test_get_single_client(self):
        """Test get single client"""
        if not self.created_client_id:
            print("❌ No client ID available for testing")
            return False
        
        return self.run_test(
            "Get Single Client", 
            "GET", 
            f"clients/{self.created_client_id}", 
            200
        )[0]

    def test_update_client(self):
        """Test client update"""
        if not self.created_client_id:
            print("❌ No client ID available for testing")
            return False
        
        update_data = {
            "name": f"Updated Client {datetime.now().strftime('%H%M%S')}",
            "color": "#ec4899"
        }
        return self.run_test(
            "Update Client", 
            "PUT", 
            f"clients/{self.created_client_id}", 
            200, 
            update_data
        )[0]

    def test_create_deadline(self):
        """Test deadline creation"""
        if not self.created_client_id:
            print("❌ No client ID available for testing")
            return False
        
        deadline_data = {
            "title": "Test Deadline",
            "date": (datetime.now() + timedelta(days=7)).strftime("%Y-%m-%d")
        }
        success, response = self.run_test(
            "Create Deadline", 
            "POST", 
            f"clients/{self.created_client_id}/deadlines", 
            200, 
            deadline_data
        )
        if success and 'id' in response:
            self.created_deadline_id = response['id']
            print(f"   Created deadline with ID: {self.created_deadline_id}")
            return True
        return False

    def test_delete_deadline(self):
        """Test deadline deletion"""
        if not self.created_client_id or not hasattr(self, 'created_deadline_id'):
            print("❌ No deadline ID available for testing")
            return False
        
        return self.run_test(
            "Delete Deadline", 
            "DELETE", 
            f"clients/{self.created_client_id}/deadlines/{self.created_deadline_id}", 
            200
        )[0]

    def test_delete_client(self):
        """Test client deletion"""
        if not self.created_client_id:
            print("❌ No client ID available for testing")
            return False
        
        return self.run_test(
            "Delete Client", 
            "DELETE", 
            f"clients/{self.created_client_id}", 
            200
        )[0]

    def test_404_endpoints(self):
        """Test 404 responses for non-existent resources"""
        fake_id = "non-existent-id"
        
        # Test non-existent client
        success1 = not self.run_test(
            "Get Non-existent Client", 
            "GET", 
            f"clients/{fake_id}", 
            404
        )[0]
        
        # Test non-existent deadline deletion
        success2 = not self.run_test(
            "Delete Non-existent Deadline", 
            "DELETE", 
            f"clients/{fake_id}/deadlines/{fake_id}", 
            404
        )[0]
        
        return success1 and success2

def main():
    print("🚀 Starting Client Timeline API Tests")
    print("=" * 50)
    
    tester = ClientTimelineAPITester()
    
    # Test sequence
    tests = [
        ("API Root", tester.test_api_root),
        ("Get Colors", tester.test_get_colors),
        ("Create Client", tester.test_create_client),
        ("Get All Clients", tester.test_get_clients),
        ("Get Single Client", tester.test_get_single_client),
        ("Update Client", tester.test_update_client),
        ("Create Deadline", tester.test_create_deadline),
        ("Delete Deadline", tester.test_delete_deadline),
        ("Delete Client", tester.test_delete_client),
        ("404 Endpoints", tester.test_404_endpoints),
    ]
    
    failed_tests = []
    
    for test_name, test_func in tests:
        try:
            if not test_func():
                failed_tests.append(test_name)
        except Exception as e:
            print(f"❌ {test_name} failed with exception: {str(e)}")
            failed_tests.append(test_name)
    
    # Print results
    print("\n" + "=" * 50)
    print(f"📊 Test Results: {tester.tests_passed}/{tester.tests_run} passed")
    
    if failed_tests:
        print(f"❌ Failed tests: {', '.join(failed_tests)}")
        return 1
    else:
        print("✅ All tests passed!")
        return 0

if __name__ == "__main__":
    sys.exit(main())