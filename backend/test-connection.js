const dotenv = require('dotenv');
const axios = require('axios');

// Load environment variables
dotenv.config({ path: './config.env' });

console.log('🔍 Azure Dataverse Connection Test');
console.log('=====================================\n');

// Check environment variables
console.log('📋 Environment Variables Check:');
console.log(`Tenant ID: ${process.env.AZURE_TENANT_ID ? '✅ Configured' : '❌ Missing'}`);
console.log(`Client ID: ${process.env.AZURE_CLIENT_ID ? '✅ Configured' : '❌ Missing'}`);
console.log(`Client Secret: ${process.env.AZURE_CLIENT_SECRET ? '✅ Configured' : '❌ Missing'}`);
console.log(`Dataverse URL: ${process.env.AZURE_DATAVERSE_URL ? '✅ Configured' : '❌ Missing'}`);
console.log(`Scope: ${process.env.AZURE_SCOPE ? '✅ Configured' : '❌ Missing'}`);
console.log('');

// Test token request
async function testTokenRequest() {
  try {
    console.log('🔐 Testing Azure AD Token Request...');
    
    const tokenUrl = `https://login.microsoftonline.com/${process.env.AZURE_TENANT_ID}/oauth2/v2.0/token`;
    
    const params = new URLSearchParams({
      grant_type: 'client_credentials',
      client_id: process.env.AZURE_CLIENT_ID,
      client_secret: process.env.AZURE_CLIENT_SECRET,
      scope: process.env.AZURE_SCOPE
    });

    console.log('🌐 Making request to:', tokenUrl);
    console.log('📋 Request parameters:');
    console.log(`  - grant_type: client_credentials`);
    console.log(`  - client_id: ${process.env.AZURE_CLIENT_ID}`);
    console.log(`  - scope: ${process.env.AZURE_SCOPE}`);
    console.log('');

    const response = await axios.post(tokenUrl, params, {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'User-Agent': 'OIS-Compliance-Test/1.0'
      },
      timeout: 60000 // Increased to 60 seconds
    });

    console.log('✅ Token request successful!');
    console.log(`📊 Token type: ${response.data.token_type}`);
    console.log(`📊 Expires in: ${response.data.expires_in} seconds`);
    console.log(`📊 Token preview: ${response.data.access_token.substring(0, 20)}...`);
    console.log('');

    return response.data.access_token;

  } catch (error) {
    console.log('❌ Token request failed!');
    
    if (error.response) {
      console.log(`📊 Response status: ${error.response.status}`);
      console.log(`📊 Response data:`, JSON.stringify(error.response.data, null, 2));
      
      // Provide specific guidance based on error
      if (error.response.status === 400) {
        if (error.response.data.error === 'invalid_client') {
          console.log('\n💡 Troubleshooting:');
          console.log('  - Check AZURE_CLIENT_ID and AZURE_CLIENT_SECRET');
          console.log('  - Ensure client secret hasn\'t expired');
          console.log('  - Verify app registration exists in correct tenant');
        } else if (error.response.data.error === 'invalid_scope') {
          console.log('\n💡 Troubleshooting:');
          console.log('  - Check AZURE_SCOPE format');
          console.log('  - Ensure scope matches your Dataverse environment');
        }
      } else if (error.response.status === 401) {
        console.log('\n💡 Troubleshooting:');
        console.log('  - Check Azure App Registration permissions');
        console.log('  - Verify IP address is registered');
        console.log('  - Ensure admin consent is given');
      } else if (error.response.status === 403) {
        console.log('\n💡 Troubleshooting:');
        console.log('  - Your IP address may not be registered in Azure');
        console.log('  - Check Azure App Registration authentication settings');
      }
    } else if (error.request) {
      console.log('📊 No response received:', error.request);
      console.log('\n💡 Troubleshooting:');
      console.log('  - Check network connectivity');
      console.log('  - Verify Azure service status');
      console.log('  - Try increasing timeout or check proxy settings');
    } else {
      console.log('📊 Request setup error:', error.message);
    }
    
    return null;
  }
}

// Test Dataverse connection
async function testDataverseConnection(token) {
  if (!token) {
    console.log('❌ Cannot test Dataverse without valid token');
    return;
  }

  try {
    console.log('🌐 Testing Dataverse Connection...');
    
    const dataverseUrl = `${process.env.AZURE_DATAVERSE_URL}/api/data/v9.2/WhoAmI()`;
    
    console.log('🌐 Making request to:', dataverseUrl);
    console.log('');

    const response = await axios.get(dataverseUrl, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'OData-MaxVersion': '4.0',
        'OData-Version': '4.0',
        'User-Agent': 'OIS-Compliance-Test/1.0'
      },
      timeout: 60000 // Increased to 60 seconds
    });

    console.log('✅ Dataverse connection successful!');
    console.log('📊 Response data:');
    console.log(`  - User ID: ${response.data.UserId}`);
    console.log(`  - Business Unit ID: ${response.data.BusinessUnitId}`);
    console.log(`  - Organization ID: ${response.data.OrganizationId}`);
    console.log('');

  } catch (error) {
    console.log('❌ Dataverse connection failed!');
    
    if (error.response) {
      console.log(`📊 Response status: ${error.response.status}`);
      console.log(`📊 Response data:`, JSON.stringify(error.response.data, null, 2));
    } else if (error.request) {
      console.log('📊 No response received from Dataverse');
      console.log('\n💡 Troubleshooting:');
      console.log('  - Check Dataverse environment URL');
      console.log('  - Verify network connectivity');
      console.log('  - Check firewall settings');
    } else {
      console.log('📊 Request setup error:', error.message);
    }
  }
}

// Main test function
async function runTests() {
  console.log('🚀 Starting connection tests...\n');
  
  const token = await testTokenRequest();
  await testDataverseConnection(token);
  
  console.log('🏁 Connection tests completed!');
  console.log('\n📝 Next Steps:');
  console.log('  - If tests failed, check the troubleshooting tips above');
  console.log('  - Verify Azure App Registration configuration');
  console.log('  - Ensure IP address is registered in Azure');
  console.log('  - Check Dataverse environment permissions');
}

// Run the tests
runTests().catch(console.error);
