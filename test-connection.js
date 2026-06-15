#!/usr/bin/env node

/**
 * Diagnostic Script: Test Telegram & Supabase Connectivity
 * Run: node test-connection.js
 */

import https from 'https';

// Environment variables (set in .env)
const TELEGRAM_BOT_TOKEN = "8994994286:AAHjs8cafpFzJeXzL1OxkjrJMb2piP3ubEo";
const SUPABASE_URL = "https://jpohtecktraekmasddmd.supabase.co";
const SUPABASE_SERVICE_ROLE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Impwb2h0ZWNrdHJhZWttYXNkZG1kIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc4MTQ3NTQyNywiZXhwIjoyMDk3MDUxNDI3fQ.JaJl35uhukx0QBdqfy8gmPGMwyp0d9lp9lSDqlt6qNA";

console.log("🔍 Starting Connectivity Tests...\n");

// Test 1: Telegram Bot Token Validation
console.log("📱 Test 1: Telegram Bot Token Validation");
console.log("─".repeat(50));
function testTelegramToken() {
  return new Promise((resolve) => {
    const url = `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/getMe`;
    
    https.get(url, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const result = JSON.parse(data);
          if (result.ok) {
            console.log("✅ Telegram Bot Token is VALID");
            console.log(`   Bot: @${result.result.username}`);
            console.log(`   ID: ${result.result.id}\n`);
          } else {
            console.log("❌ Telegram Bot Token is INVALID");
            console.log(`   Error: ${result.description}\n`);
          }
          resolve();
        } catch (e) {
          console.log("❌ Error parsing Telegram response\n");
          resolve();
        }
      });
    }).on('error', err => {
      console.log(`❌ Telegram connection failed: ${err.message}\n`);
      resolve();
    });
  });
}

// Test 2: Supabase URL Connectivity
console.log("🗄️  Test 2: Supabase URL Connectivity");
console.log("─".repeat(50));
function testSupabaseUrl() {
  return new Promise((resolve) => {
    const url = new URL(SUPABASE_URL);
    
    https.get(SUPABASE_URL, (res) => {
      console.log(`✅ Supabase URL is reachable`);
      console.log(`   Status: ${res.statusCode}`);
      console.log(`   URL: ${SUPABASE_URL}\n`);
      resolve();
    }).on('error', err => {
      console.log(`❌ Supabase URL connection failed: ${err.message}\n`);
      resolve();
    });
  });
}

// Test 3: Supabase Edge Functions
console.log("⚙️  Test 3: Supabase Edge Functions Availability");
console.log("─".repeat(50));
function testEdgeFunctions() {
  return new Promise((resolve) => {
    const functionsToTest = [
      'check-telegram-availability',
      'check-email-availability',
      'get-telegram-profile',
      'send-telegram-verification'
    ];
    
    const testFunction = (funcName) => {
      return new Promise((resolve) => {
        const url = `${SUPABASE_URL}/functions/v1/${funcName}`;
        const options = {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
            'Content-Type': 'application/json'
          }
        };
        
        https.get(url, options, (res) => {
          if (res.statusCode === 200 || res.statusCode === 400) {
            console.log(`   ✅ ${funcName}: Available (${res.statusCode})`);
          } else {
            console.log(`   ⚠️  ${funcName}: ${res.statusCode}`);
          }
          resolve();
        }).on('error', err => {
          console.log(`   ❌ ${funcName}: ${err.message}`);
          resolve();
        });
      });
    };
    
    Promise.all(functionsToTest.map(testFunction)).then(() => {
      console.log();
      resolve();
    });
  });
}

// Test 4: CORS Configuration Check
console.log("🔐 Test 4: CORS Configuration Check");
console.log("─".repeat(50));
function testCORS() {
  return new Promise((resolve) => {
    const url = `${SUPABASE_URL}/functions/v1/check-telegram-availability`;
    const options = {
      method: 'OPTIONS',
      headers: {
        'Origin': 'http://localhost:8080',
        'Access-Control-Request-Method': 'POST',
      }
    };
    
    const req = https.request(url, options, (res) => {
      const allowOrigin = res.headers['access-control-allow-origin'];
      const allowMethods = res.headers['access-control-allow-methods'];
      
      if (allowOrigin) {
        console.log(`✅ CORS Enabled`);
        console.log(`   Allow-Origin: ${allowOrigin}`);
        console.log(`   Allow-Methods: ${allowMethods}\n`);
      } else {
        console.log(`⚠️  CORS Headers Not Found`);
        console.log(`   The functions may not be configured for CORS\n`);
      }
      resolve();
    });
    
    req.on('error', err => {
      console.log(`⚠️  CORS check failed: ${err.message}\n`);
      resolve();
    });
    
    req.end();
  });
}

// Run all tests
(async () => {
  try {
    await testTelegramToken();
    await testSupabaseUrl();
    await testEdgeFunctions();
    await testCORS();
    
    console.log("═".repeat(50));
    console.log("✨ Diagnostic Tests Complete!\n");
    console.log("📋 Summary:");
    console.log("  - If Telegram token is invalid, check TELEGRAM_BOT_TOKEN in .env");
    console.log("  - If Supabase URL fails, check your internet connection");
    console.log("  - If Edge Functions are not available, deploy them using:");
    console.log("    $ supabase functions deploy --project-id <your-project-id>");
    console.log("  - If CORS is not enabled, configure it in Supabase dashboard\n");
  } catch (err) {
    console.log(`Fatal error: ${err.message}`);
  }
})();
