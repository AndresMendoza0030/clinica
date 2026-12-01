// Load seasonal assets only on the clinic's public information pages.
const seasonalHead = [
  '<script>try{const color=localStorage.getItem("mendoza-led-color");if(["calido","rojo","multicolor"].includes(color))document.documentElement.dataset.ledColor=color}catch{}</script>',
  '<link rel="stylesheet" href="/assets/navidad/temporada.css">',
  '<script defer src="/assets/navidad/temporada.js"></script>',
].join('\n');

export function applyChristmasTheme(html) {
  return html
    .replace(/<html\b/i, '<html data-lighting="led" data-led-color="multicolor"')
    .replace(/(<meta\s+charset="utf-8"[^>]*>)/i, '$1\n  <link rel="preload" as="image" href="/navidad/pattern.webp">')
    .replace('</head>', seasonalHead + '\n</head>');
}
