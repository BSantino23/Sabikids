const status = document.getElementById('startup-status');
const message = document.getElementById('startup-message');
const retry = document.getElementById('startup-retry');
const retryKey = 'sabikids:startup-retry';

function clearRetry() {
  try {
    sessionStorage.removeItem(retryKey);
  } catch {
    // Algunos navegadores bloquean el almacenamiento de sesión.
  }
}

function showStartupError(error) {
  console.error('Error al iniciar Sabikids', error);
  message.textContent = 'Sabikids no pudo cargar. Volvé a cargar la página.';
  retry.hidden = false;
  status.hidden = false;
}

function reloadAfterFailedImport(error) {
  if (!(error instanceof TypeError)) return false;
  try {
    if (sessionStorage.getItem(retryKey)) return false;
    sessionStorage.setItem(retryKey, '1');
  } catch {
    return false;
  }
  window.location.reload();
  return true;
}

retry.addEventListener('click', () => {
  clearRetry();
  window.location.reload();
});

async function start() {
  let mountApp;
  try {
    ({ mountApp } = await import('./main.jsx'));
  } catch (error) {
    if (!reloadAfterFailedImport(error)) showStartupError(error);
    return;
  }

  try {
    mountApp({
      onMounted() {
        clearRetry();
        status.hidden = true;
      },
      onError: showStartupError,
    });
  } catch (error) {
    showStartupError(error);
  }
}

void start();
