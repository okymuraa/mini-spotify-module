const url = 'https://html.duckduckgo.com/html/?q=site:open.spotify.com/track+never+gonna+give+you+up';
fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' } })
  .then(res => res.text())
  .then(text => {
    const match = text.match(/open\.spotify\.com\/track\/([a-zA-Z0-9]+)/);
    if (match) {
      console.log('Found URI: spotify:track:' + match[1]);
    } else {
      console.log('Not found');
    }
  });