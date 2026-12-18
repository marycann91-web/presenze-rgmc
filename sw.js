/**
 * Il pezzo che resta in ascolto anche quando l'app è chiusa.
 *
 * Non fa nient'altro: non tiene copie delle pagine, non si mette in mezzo
 * alle richieste. Serve solo a ricevere le notifiche e ad aprire l'app
 * quando le si tocca.
 */

self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (ev) {
  /* Il pezzo di prima teneva delle copie delle pagine: finché restano, c'è
     chi continua a vedere la versione vecchia dell'app. Qui si buttano. */
  ev.waitUntil(
    caches.keys()
      .then(function (nomi) {
        return Promise.all(nomi.map(function (n) { return caches.delete(n); }));
      })
      .catch(function () { /* niente da buttare */ })
      .then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('push', function (ev) {
  var dati = { titolo: 'River Gospel Mass Choir', testo: '', url: './' };
  if (ev.data) {
    try {
      var j = ev.data.json();
      if (j.titolo) dati.titolo = j.titolo;
      if (j.testo) dati.testo = j.testo;
      if (j.url) dati.url = j.url;
    } catch (e) {
      dati.testo = ev.data.text();
    }
  }
  /* Safari toglie il permesso a chi riceve una notifica e non la mostra:
     quindi si mostra sempre, anche se il messaggio arrivasse vuoto. */
  ev.waitUntil(self.registration.showNotification(dati.titolo, {
    body: dati.testo || 'Apri l\'app del coro.',
    icon: 'icona-192.png',
    badge: 'icona-192.png',
    tag: 'rgmc',
    renotify: true,
    data: { url: dati.url }
  }));
});

self.addEventListener('notificationclick', function (ev) {
  ev.notification.close();
  ev.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (aperte) {
      for (var i = 0; i < aperte.length; i++) {
        if ('focus' in aperte[i]) return aperte[i].focus();
      }
      return self.clients.openWindow('./');
    })
  );
});
