import requests
import sys
import json
from datetime import datetime

class RoadmapAPITester:
    def __init__(self, base_url="https://project-vista-6.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.token = None
        self.admin_user = None
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []

    def log_test(self, name, success, details=""):
        """Log test result"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
            print(f"✅ {name}")
        else:
            print(f"❌ {name} - {details}")
        
        self.test_results.append({
            "test": name,
            "success": success,
            "details": details
        })

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None):
        """Run a single API test"""
        url = f"{self.api_url}/{endpoint}"
        test_headers = {'Content-Type': 'application/json'}
        
        if self.token:
            test_headers['Authorization'] = f'Bearer {self.token}'
        
        if headers:
            test_headers.update(headers)

        try:
            if method == 'GET':
                response = requests.get(url, headers=test_headers, timeout=10)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=test_headers, timeout=10)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=test_headers, timeout=10)
            elif method == 'DELETE':
                response = requests.delete(url, headers=test_headers, timeout=10)

            success = response.status_code == expected_status
            details = f"Status: {response.status_code}"
            
            if not success:
                details += f", Expected: {expected_status}"
                try:
                    error_data = response.json()
                    details += f", Error: {error_data.get('detail', 'Unknown error')}"
                except:
                    details += f", Response: {response.text[:100]}"

            self.log_test(name, success, details)
            
            if success:
                try:
                    return response.json()
                except:
                    return {}
            return None

        except Exception as e:
            self.log_test(name, False, f"Exception: {str(e)}")
            return None

    def test_system_initialization(self):
        """Test system initialization"""
        print("\n🔧 Testing System Initialization...")
        result = self.run_test(
            "System Init",
            "POST",
            "init",
            200
        )
        return result is not None

    def test_authentication(self):
        """Test authentication endpoints"""
        print("\n🔐 Testing Authentication...")
        
        # Test login with admin credentials
        login_data = {
            "email": "admin@roadmap.com",
            "password": "admin123"
        }
        
        result = self.run_test(
            "Admin Login",
            "POST",
            "auth/login",
            200,
            data=login_data
        )
        
        if result and 'access_token' in result:
            self.token = result['access_token']
            self.admin_user = result['user']
            
            # Test get current user
            me_result = self.run_test(
                "Get Current User",
                "GET",
                "auth/me",
                200
            )
            
            return me_result is not None
        
        return False

    def test_project_crud(self):
        """Test project CRUD operations"""
        print("\n📋 Testing Project CRUD...")
        
        if not self.token:
            self.log_test("Project CRUD", False, "No authentication token")
            return False

        # Test get projects
        projects = self.run_test(
            "Get Projects",
            "GET",
            "projects",
            200
        )
        
        if projects is None:
            return False

        initial_count = len(projects)
        print(f"   Found {initial_count} existing projects")

        # Test create project
        test_project = {
            "title": "Test Project API",
            "assigned_to": "Test User",
            "state": "New",
            "start_date": "01/01/2024",
            "target_date": "31/12/2024",
            "site": "Test Site",
            "type": "Owner"
        }
        
        created_project = self.run_test(
            "Create Project",
            "POST",
            "projects",
            200,
            data=test_project
        )
        
        if not created_project:
            return False

        project_id = created_project['id']
        
        # Test update project
        update_data = {
            "title": "Updated Test Project",
            "state": "In Progress"
        }
        
        updated_project = self.run_test(
            "Update Project",
            "PUT",
            f"projects/{project_id}",
            200,
            data=update_data
        )
        
        if not updated_project:
            return False

        # Verify update
        if updated_project['title'] != "Updated Test Project":
            self.log_test("Project Update Verification", False, "Title not updated correctly")
            return False
        else:
            self.log_test("Project Update Verification", True)

        # Test delete project
        delete_result = self.run_test(
            "Delete Project",
            "DELETE",
            f"projects/{project_id}",
            200
        )
        
        return delete_result is not None

    def test_user_management(self):
        """Test user management endpoints"""
        print("\n👥 Testing User Management...")
        
        if not self.token:
            self.log_test("User Management", False, "No authentication token")
            return False

        # Test get users
        users = self.run_test(
            "Get Users",
            "GET",
            "users",
            200
        )
        
        if users is None:
            return False

        initial_user_count = len(users)
        print(f"   Found {initial_user_count} existing users")

        # Test create user
        test_user = {
            "email": f"testuser_{datetime.now().strftime('%H%M%S')}@test.com",
            "name": "Test User",
            "password": "testpass123",
            "role": "viewer"
        }
        
        created_user = self.run_test(
            "Create User",
            "POST",
            "auth/register",
            200,
            data=test_user
        )
        
        if not created_user:
            return False

        user_id = created_user['id']
        
        # Test delete user
        delete_result = self.run_test(
            "Delete User",
            "DELETE",
            f"users/{user_id}",
            200
        )
        
        return delete_result is not None

    def test_site_colors(self):
        """Test site colors endpoint"""
        print("\n🎨 Testing Site Colors...")
        
        if not self.token:
            self.log_test("Site Colors", False, "No authentication token")
            return False

        colors = self.run_test(
            "Get Site Colors",
            "GET",
            "sites/colors",
            200
        )
        
        return colors is not None

    def test_file_upload_simulation(self):
        """Test file upload endpoint (without actual file)"""
        print("\n📁 Testing File Upload Endpoint...")
        
        if not self.token:
            self.log_test("File Upload", False, "No authentication token")
            return False

        # Test upload endpoint without file (should fail gracefully)
        try:
            url = f"{self.api_url}/projects/upload"
            headers = {'Authorization': f'Bearer {self.token}'}
            
            # This should return 422 (validation error) since no file is provided
            response = requests.post(url, headers=headers, timeout=10)
            
            # Expecting 422 for missing file
            success = response.status_code == 422
            details = f"Status: {response.status_code} (Expected 422 for missing file)"
            
            self.log_test("File Upload Endpoint", success, details)
            return success
            
        except Exception as e:
            self.log_test("File Upload Endpoint", False, f"Exception: {str(e)}")
            return False

    def run_all_tests(self):
        """Run all tests"""
        print("🚀 Starting Roadmap API Tests...")
        print(f"Testing against: {self.base_url}")
        
        # Run tests in order
        tests = [
            self.test_system_initialization,
            self.test_authentication,
            self.test_project_crud,
            self.test_user_management,
            self.test_site_colors,
            self.test_file_upload_simulation
        ]
        
        all_passed = True
        for test in tests:
            try:
                result = test()
                if not result:
                    all_passed = False
            except Exception as e:
                print(f"❌ Test failed with exception: {str(e)}")
                all_passed = False
        
        # Print summary
        print(f"\n📊 Test Summary:")
        print(f"Tests run: {self.tests_run}")
        print(f"Tests passed: {self.tests_passed}")
        print(f"Success rate: {(self.tests_passed/self.tests_run*100):.1f}%")
        
        if all_passed and self.tests_passed == self.tests_run:
            print("🎉 All tests passed!")
            return 0
        else:
            print("⚠️  Some tests failed")
            return 1

def main():
    tester = RoadmapAPITester()
    return tester.run_all_tests()

if __name__ == "__main__":
    sys.exit(main())