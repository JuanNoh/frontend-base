// Tras un deploy, una pestaña abierta pide archivos de la versión anterior que ya no existen
// (o le llega el HTML en su lugar). Lo único que lo arregla es recargar la página completa.
const STORAGE_KEY = 'app-recarga';
const MIN_GAP_MS = 10_000;

export function isStaleBuildError(error: unknown) {
	const message = error instanceof Error ? error.message : String(error);
	return /dynamically imported module|module script|Importing a module script failed|Unable to preload/i.test(
		message
	);
}

// Recarga una sola vez; si vuelve a fallar en menos de 10 s, deja que se vea el error
export function reloadOnce() {
	const last = Number(sessionStorage.getItem(STORAGE_KEY) ?? 0);
	if (Date.now() - last < MIN_GAP_MS) return false;
	sessionStorage.setItem(STORAGE_KEY, String(Date.now()));
	window.location.reload();
	return true;
}

export function recoverFromStaleBuilds() {
	window.addEventListener('vite:preloadError', (event) => {
		if (reloadOnce()) event.preventDefault();
	});
}
