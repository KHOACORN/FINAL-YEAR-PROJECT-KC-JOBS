// Test script to verify user companies API
const API_URL = 'http://localhost:3000/api';

async function testUserCompanies() {
  try {
    const token = localStorage.getItem('token');
    
    if (!token) {
      console.error('❌ No token found! Please login first.');
      return;
    }
    
    console.log('🔑 Token:', token.substring(0, 20) + '...');
    
    // Step 1: Get current user
    console.log('\n📡 Fetching user info...');
    const userResponse = await fetch(`${API_URL}/me`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    if (!userResponse.ok) {
      console.error('❌ Failed to fetch user:', userResponse.status);
      return;
    }
    
    const userData = await userResponse.json();
    console.log('✅ User:', userData.name, `(${userData.email})`);
    console.log('   Role:', userData.role);
    console.log('   User ID:', userData.id);
    
    // Step 2: Get user companies
    console.log('\n📡 Fetching user companies...');
    const companiesResponse = await fetch(`${API_URL}/user/companies`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    if (!companiesResponse.ok) {
      console.error('❌ Failed to fetch companies:', companiesResponse.status);
      const errorText = await companiesResponse.text();
      console.error('   Error:', errorText);
      return;
    }
    
    const companiesData = await companiesResponse.json();
    console.log('✅ Companies Response:', companiesData.message);
    console.log('   Number of companies:', companiesData.companies?.length || 0);
    
    if (companiesData.companies && companiesData.companies.length > 0) {
      console.log('\n🏢 COMPANIES FOUND:');
      companiesData.companies.forEach((company, index) => {
        console.log(`   ${index + 1}. ${company.name}`);
        console.log(`      ID: ${company.id}`);
        console.log(`      Logo: ${company.logoUrl ? 'YES' : 'NO'}`);
      });
    } else {
      console.warn('\n⚠️ NO COMPANIES FOUND for this employer!');
    }
    
  } catch (error) {
    console.error('❌ Error:', error);
  }
}

// Run the test
testUserCompanies();
