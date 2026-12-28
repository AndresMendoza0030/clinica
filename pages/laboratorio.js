import { catalogPage } from './templates/catalogo.js';

export function renderLaboratorioPage() {
  return catalogPage({title: 'Laboratorio Clínico', lab: true});
}
