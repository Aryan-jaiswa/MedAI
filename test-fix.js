// Quick test to verify the API fix
import axios from 'axios';

const testChat = async () => {
  try {
    console.log('Testing chat API...');
    const response = await axios.post('http://localhost:5001/api/chat', {
      message: 'hello',
      language: 'en'
    }, {
      timeout: 10000
    });
    
    console.log('✅ Success! Response:', response.data);
  } catch (error) {
    console.log('❌ Error details:');
    if (error.response) {
      console.log('Status:', error.response.status);
      console.log('Data:', JSON.stringify(error.response.data, null, 2));
    } else if (error.request) {
      console.log('No response received. Is the server running on port 3000?');
    } else {
      console.log('Error:', error.message);
    }
  }
};

testChat().catch(console.error);