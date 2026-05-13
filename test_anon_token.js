const https = require('https');

https.get('https://open.spotify.com/get_access_token?reason=transport&productType=web_player', (res) => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => {
    console.log('Token data:', data);
    const token = JSON.parse(data).clientId; // actually the token is in accessToken
    console.log('Parsed token:', JSON.parse(data).accessToken);
  });
});