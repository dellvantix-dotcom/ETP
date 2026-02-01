#!/usr/bin/env python3

import requests
import sys
import json
from datetime import datetime
import time

class EtherPulseAPITester:
    def __init__(self, base_url="https://cryptopulse-34.preview.emergentagent.com"):
        self.base_url = base_url
        self.tests_run = 0
        self.tests_passed = 0
        self.test_wallet = "0x742d35Cc6634C0532925a3b8D4C2C4e0C5C2C4e0"
        self.results = []

    def log_result(self, test_name, success, details=""):
        """Log test result"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
            print(f"✅ {test_name} - PASSED")
        else:
            print(f"❌ {test_name} - FAILED: {details}")
        
        self.results.append({
            "test": test_name,
            "success": success,
            "details": details,
            "timestamp": datetime.now().isoformat()
        })

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None):
        """Run a single API test"""
        url = f"{self.base_url}/api/{endpoint}" if not endpoint.startswith('http') else endpoint
        
        if headers is None:
            headers = {'Content-Type': 'application/json'}

        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, timeout=10)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers, timeout=10)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=headers, timeout=10)

            print(f"   Status: {response.status_code}")
            
            success = response.status_code == expected_status
            
            if success:
                try:
                    response_data = response.json()
                    print(f"   Response: {json.dumps(response_data, indent=2)[:200]}...")
                    self.log_result(name, True)
                    return True, response_data
                except:
                    print(f"   Response: {response.text[:200]}...")
                    self.log_result(name, True)
                    return True, {}
            else:
                error_msg = f"Expected {expected_status}, got {response.status_code}"
                try:
                    error_data = response.json()
                    error_msg += f" - {error_data}"
                except:
                    error_msg += f" - {response.text[:100]}"
                
                self.log_result(name, False, error_msg)
                return False, {}

        except requests.exceptions.RequestException as e:
            error_msg = f"Request failed: {str(e)}"
            self.log_result(name, False, error_msg)
            return False, {}

    def test_root_endpoint(self):
        """Test GET /api/"""
        return self.run_test("Root API Endpoint", "GET", "", 200)

    def test_platform_stats(self):
        """Test GET /api/stats"""
        return self.run_test("Platform Stats", "GET", "stats", 200)

    def test_wallet_connect(self):
        """Test POST /api/wallet/connect"""
        wallet_data = {
            "address": self.test_wallet,
            "chain_id": 56,
            "wallet_provider": "MetaMask"
        }
        return self.run_test("Wallet Connect", "POST", "wallet/connect", 200, wallet_data)

    def test_wallet_verify(self):
        """Test GET /api/wallet/{address}/verify"""
        return self.run_test("Wallet Verify", "GET", f"wallet/{self.test_wallet}/verify", 200)

    def test_create_transaction(self):
        """Test POST /api/transaction"""
        tx_data = {
            "wallet_address": self.test_wallet,
            "transaction_type": "buy",
            "amount": "100.0",
            "token_symbol": "ETP",
            "tx_hash": "0x123456789abcdef"
        }
        return self.run_test("Create Transaction", "POST", "transaction", 200, tx_data)

    def test_get_transactions(self):
        """Test GET /api/transactions/{address}"""
        return self.run_test("Get Transactions", "GET", f"transactions/{self.test_wallet}", 200)

    def test_stake_tokens(self):
        """Test POST /api/staking/stake"""
        stake_data = {
            "wallet_address": self.test_wallet,
            "staked_amount": "50.0"
        }
        return self.run_test("Stake Tokens", "POST", "staking/stake", 200, stake_data)

    def test_get_staking_info(self):
        """Test GET /api/staking/{address}"""
        return self.run_test("Get Staking Info", "GET", f"staking/{self.test_wallet}", 200)

    def test_claim_rewards(self):
        """Test POST /api/staking/claim-rewards"""
        claim_data = {
            "wallet_address": self.test_wallet,
            "amount": "5.0"
        }
        return self.run_test("Claim Rewards", "POST", "staking/claim-rewards", 200, claim_data)

    def test_unstake_tokens(self):
        """Test POST /api/staking/unstake"""
        unstake_data = {
            "wallet_address": self.test_wallet,
            "staked_amount": "25.0"
        }
        return self.run_test("Unstake Tokens", "POST", "staking/unstake", 200, unstake_data)

    def test_balance_update(self):
        """Test POST /api/balance/update"""
        balance_data = {
            "wallet_address": self.test_wallet,
            "etp_balance": "1000.0",
            "bnb_balance": "5.0"
        }
        return self.run_test("Update Balance", "POST", "balance/update", 200, balance_data)

    def test_get_balance(self):
        """Test GET /api/balance/{address}"""
        return self.run_test("Get Balance", "GET", f"balance/{self.test_wallet}", 200)

    def run_all_tests(self):
        """Run all API tests in sequence"""
        print("=" * 60)
        print("🚀 Starting EtherPulse API Tests")
        print("=" * 60)
        
        # Test basic endpoints first
        self.test_root_endpoint()
        self.test_platform_stats()
        
        # Test wallet functionality
        self.test_wallet_connect()
        time.sleep(0.5)  # Small delay between tests
        self.test_wallet_verify()
        
        # Test balance functionality
        self.test_balance_update()
        time.sleep(0.5)
        self.test_get_balance()
        
        # Test transaction functionality
        self.test_create_transaction()
        time.sleep(0.5)
        self.test_get_transactions()
        
        # Test staking functionality
        self.test_stake_tokens()
        time.sleep(0.5)
        self.test_get_staking_info()
        time.sleep(0.5)
        self.test_claim_rewards()
        time.sleep(0.5)
        self.test_unstake_tokens()
        
        # Print final results
        print("\n" + "=" * 60)
        print("📊 TEST RESULTS SUMMARY")
        print("=" * 60)
        print(f"Total Tests: {self.tests_run}")
        print(f"Passed: {self.tests_passed}")
        print(f"Failed: {self.tests_run - self.tests_passed}")
        print(f"Success Rate: {(self.tests_passed/self.tests_run*100):.1f}%")
        
        if self.tests_passed == self.tests_run:
            print("🎉 All tests passed!")
            return 0
        else:
            print("⚠️  Some tests failed. Check the details above.")
            return 1

def main():
    tester = EtherPulseAPITester()
    return tester.run_all_tests()

if __name__ == "__main__":
    sys.exit(main())