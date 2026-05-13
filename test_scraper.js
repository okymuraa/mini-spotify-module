const https = require('https');

https.get('https://open.spotify.com/search/never%20gonna%20give', (res) => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => {
    // console.log(data);
    const match = data.match(/spotify:track:[a-zA-Z0-9]+/);
    console.log('Match:', match ? match[0] : 'Not found');
  });
});