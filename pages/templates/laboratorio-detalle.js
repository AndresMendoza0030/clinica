import { catalogPage } from './catalogo.js';

export function renderLaboratorioDetallePage(page) {
  return catalogPage({...page, lab: true, code: page.sections[0].id});
}
