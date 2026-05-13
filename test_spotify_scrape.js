const https = require('https');
const query = 'never gonna give you up';
const options = {
  hostname: 'open.spotify.com',
  path: `/search/${encodeURIComponent(query)}`,
  headers: {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
    'Accept-Language': 'en-US,en;q=0.5',
  }
};

https.get(options, (res) => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => {
    const match = data.match(/spotify:track:([a-zA-Z0-9]+)/);
    if (match) {
      console.log('URI found:', match[0]);
    } else {
      console.log('URI not found. Status:', res.statusCode);
      // console.log(data.substring(0, 500));
    }
  });
}).on('error', err => console.error(err));