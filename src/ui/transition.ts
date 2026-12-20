// Transición entre pantallas del estilo Constelación.
// La pantalla nueva entra desenfocada y unas estrellas destellan encima.

export function playScreenTransition() {
  if (typeof document === 'undefined') return;
  const app = document.querySelector('.app');
  if (app) {
    app.classList.remove('screen-in');
    void (app as HTMLElement).offsetWidth; // reinicia la animación
    app.classList.add('screen-in');
  }
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
  document.querySelectorAll('.star-burst').forEach((n) => n.remove());
  const burst = document.createElement('div');
  burst.className = 'star-burst';
  for (let i = 0; i < 14; i++) {
    const s = document.createElement('span');
    s.style.left = `${8 + Math.random() * 84}%`;
    s.style.top = `${8 + Math.random() * 70}%`;
    s.style.animationDelay = `${Math.random() * 0.3}s`;
    const size = 3 + Math.random() * 5;
    s.style.width = s.style.height = `${size}px`;
    burst.appendChild(s);
  }
  document.body.appendChild(burst);
  setTimeout(() => burst.remove(), 1400);
}
