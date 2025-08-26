// Simple script to display the local IP address for connecting mobile devices
const { networkInterfaces } = require('os');

function getLocalIpAddress() {
  const nets = networkInterfaces();
  const results = {};

  for (const name of Object.keys(nets)) {
    for (const net of nets[name]) {
      // Skip over non-IPv4 and internal (i.e. 127.0.0.1) addresses
      if (net.family === 'IPv4' && !net.internal) {
        if (!results[name]) {
          results[name] = [];
        }
        results[name].push(net.address);
      }
    }
  }

  console.log('\n=== LOCAL IP ADDRESSES ===');
  console.log('Use one of these IP addresses in your mobile app to connect to the backend server:');
  console.log('\nIn mobile/src/api/videoApi.js, update API_BASE_URL to:');
  
  let found = false;
  for (const [name, addresses] of Object.entries(results)) {
    for (const addr of addresses) {
      console.log(`const API_BASE_URL = 'http://${addr}:3000/api';  // ${name}`);
      found = true;
    }
  }
  
  if (!found) {
    console.log('No network interfaces found. Make sure you\'re connected to a network.');
  }
  
  console.log('\nAfter updating the URL, restart the Expo server.');
}

getLocalIpAddress();