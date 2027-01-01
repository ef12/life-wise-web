if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./worker.js').catch(error => {
    console.warn('Offline mode unavailable', error);
  });
}
