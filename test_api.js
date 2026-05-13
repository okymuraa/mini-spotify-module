require('dotenv').config();
const SpotifyWebApi = require('spotify-web-api-node');

const spotifyApi = new SpotifyWebApi({
  clientId: process.env.SPOTIFY_CLIENT_ID,
  clientSecret: process.env.SPOTIFY_CLIENT_SECRET
});

async function test() {
  try {
    console.log('Intentando obtener token...');
    const data = await spotifyApi.clientCredentialsGrant();
    console.log('Token obtenido:', data.body['access_token'].substring(0, 10) + '...');
    spotifyApi.setAccessToken(data.body['access_token']);
    
    console.log('Intentando buscar...');
    const result = await spotifyApi.searchTracks('never gonna give you up', { limit: 1 });
    console.log('Búsqueda exitosa:', result.body.tracks.items[0].name);
  } catch (err) {
    console.error('Error:', err.statusCode, err.body);
  }
}
test();