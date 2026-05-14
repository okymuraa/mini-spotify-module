const { ipcRenderer } = require('electron');

let updateInterval;

document.addEventListener('DOMContentLoaded', () => {
  const playerView = document.getElementById('player-view');
  
  const trackNameEl = document.getElementById('track-name');
  const artistNameEl = document.getElementById('artist-name');
  
  const playPauseBtn = document.getElementById('play-pause-btn');
  const playIcon = document.getElementById('play-icon');
  const pauseIcon = document.getElementById('pause-icon');
  const prevBtn = document.getElementById('prev-btn');
  const nextBtn = document.getElementById('next-btn');
  const searchInput = document.getElementById('search-input');
  const suggestionsBox = document.getElementById('suggestions');

  let isPlaying = false;
  let searchTimeout;
  let currentSuggestionIndex = -1;

  // Atajo de teclado global
  ipcRenderer.on('focus-search', () => {
    searchInput.focus();
  });

  // Iniciar la actualización de estado local
  updatePlaybackState();
  setInterval(updatePlaybackState, 2000);

  async function updatePlaybackState() {
    const response = await ipcRenderer.invoke('get-playback-state');
    
    if (response.success && response.data) {
      trackNameEl.textContent = response.data.item.name;
      artistNameEl.textContent = response.data.item.artist;
      
      isPlaying = response.data.is_playing;
      updatePlayPauseIcon();
    } else {
      trackNameEl.textContent = 'Spotify no está corriendo';
      artistNameEl.textContent = 'Abre la aplicación de escritorio';
      isPlaying = false;
      updatePlayPauseIcon();
    }
  }

  function updatePlayPauseIcon() {
    if (isPlaying) {
      playIcon.classList.add('hidden');
      pauseIcon.classList.remove('hidden');
    } else {
      playIcon.classList.remove('hidden');
      pauseIcon.classList.add('hidden');
    }
  }

  playPauseBtn.addEventListener('click', async () => {
    await ipcRenderer.invoke('control-player', 'play-pause');
    isPlaying = !isPlaying;
    updatePlayPauseIcon();
    setTimeout(updatePlaybackState, 300); // Quick refresh
  });

  prevBtn.addEventListener('click', async () => {
    await ipcRenderer.invoke('control-player', 'previous');
    setTimeout(updatePlaybackState, 300);
  });

  nextBtn.addEventListener('click', async () => {
    await ipcRenderer.invoke('control-player', 'next');
    setTimeout(updatePlaybackState, 300);
  });

  // Búsqueda y autocompletado
  searchInput.addEventListener('input', (e) => {
    const query = e.target.value.trim();
    clearTimeout(searchTimeout);
    currentSuggestionIndex = -1;
    
    if (!query) {
      suggestionsBox.style.display = 'none';
      return;
    }

    searchTimeout = setTimeout(async () => {
      try {
        // Usamos la API de Deezer para obtener sugerencias instantáneas precisas de música sin que nos bloqueen
        // Aumentamos el límite de 5 a 15 resultados
        const res = await fetch(`https://api.deezer.com/search?q=${encodeURIComponent(query)}&limit=15`);
        const data = await res.json();
        
        if (data.data && data.data.length > 0) {
          suggestionsBox.innerHTML = '';
          currentSuggestionIndex = -1;
          data.data.forEach(song => {
            const item = document.createElement('div');
            item.className = 'suggestion-item';
            
            const nameSpan = document.createElement('span');
            nameSpan.textContent = song.title;
            
            const artistSpan = document.createElement('span');
            artistSpan.className = 'suggestion-artist';
            artistSpan.textContent = song.artist.name;
            
            item.appendChild(nameSpan);
            item.appendChild(artistSpan);
            
            item.addEventListener('click', async () => {
              searchInput.value = `${song.title} - ${song.artist.name}`;
              suggestionsBox.style.display = 'none';
              
              const originalText = trackNameEl.textContent;
              trackNameEl.textContent = 'Buscando...';
              
              // Solo hacemos una petición a DuckDuckGo cuando el usuario realmente elige una canción
              const searchRes = await ipcRenderer.invoke('search-track', `${song.title} ${song.artist.name}`);
              if (searchRes.success) {
                await ipcRenderer.invoke('play-uri', searchRes.uri);
                searchInput.value = '';
              } else {
                trackNameEl.textContent = 'No se encontró';
                setTimeout(() => trackNameEl.textContent = originalText, 2000);
              }
              
              setTimeout(updatePlaybackState, 1000);
            });
            
            suggestionsBox.appendChild(item);
          });
          suggestionsBox.style.display = 'flex';
        } else {
          suggestionsBox.style.display = 'none';
        }
      } catch (err) {
        console.error('Error fetching suggestions:', err);
      }
    }, 500); // 500ms debounce
  });

  // Navegación con el teclado en las sugerencias
  searchInput.addEventListener('keydown', (e) => {
    const items = suggestionsBox.querySelectorAll('.suggestion-item');
    if (items.length === 0 || suggestionsBox.style.display === 'none') return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      currentSuggestionIndex = (currentSuggestionIndex + 1) % items.length;
      updateSuggestionHighlight(items);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      currentSuggestionIndex = (currentSuggestionIndex - 1 + items.length) % items.length;
      updateSuggestionHighlight(items);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (currentSuggestionIndex >= 0 && currentSuggestionIndex < items.length) {
        items[currentSuggestionIndex].click();
      }
    }
  });

  function updateSuggestionHighlight(items) {
    items.forEach((item, index) => {
      if (index === currentSuggestionIndex) {
        item.classList.add('active');
        item.scrollIntoView({ block: 'nearest' });
      } else {
        item.classList.remove('active');
      }
    });
  }

  // Ocultar sugerencias si se hace clic afuera
  document.addEventListener('click', (e) => {
    if (e.target !== searchInput && e.target !== suggestionsBox) {
      suggestionsBox.style.display = 'none';
    }
  });
});