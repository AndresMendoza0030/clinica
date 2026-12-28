import { catalogPage } from './catalogo.js';

const codes = {
  'Resonancia Magnética': 'rm', 'Tomografía (TAC)': 'tac',
  'Rayos X': 'rayosx', 'Ultrasonografía': 'us',
  'Mamografía': 'mamografia', 'Estudios especiales': 'especiales'
};

export function renderEstudioDetallePage(page) {
  const code = codes[page.breadcrumb];
  if (!code) throw new Error('Categoría sin configurar');
  return catalogPage({...page, code});
}
