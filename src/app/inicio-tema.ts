export const clave = 'gpi-tema';
export const sistemaOscuro = '(prefers-color-scheme: dark)';

export const iniciarTema = `(() => {
  let tema;
  try { tema = localStorage.getItem('${clave}'); } catch {}
  if (tema !== 'claro' && tema !== 'oscuro') {
    tema = matchMedia('${sistemaOscuro}').matches ? 'oscuro' : 'claro';
  }
  document.documentElement.dataset.tema = tema;
})();`;
