import 'server-only';

import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import fontkit from '@pdf-lib/fontkit';
import { PDFDocument, rgb } from 'pdf-lib';
import type { ConsultaMalla } from './consulta';

const pagina = [595.28, 841.89] as const;
const margen = 42;
const ancho = pagina[0] - 2 * margen;
const vino = rgb(.42, .08, .16);
const tinta = rgb(.16, .11, .12);
const tenue = rgb(.37, .31, .33);
const fondo = rgb(.97, .93, .93);
const linea = rgb(.90, .85, .85);

export async function generarReporteMalla({ malla, total, periodos }: ConsultaMalla) {
  const pdf = await PDFDocument.create();
  pdf.setTitle(`Malla curricular · ${malla.codigo_plan}`);
  pdf.setAuthor('Grupo Alpha');
  pdf.registerFontkit(fontkit);
  const archivo = join(process.cwd(), 'public', 'fonts', 'Roboto-Reportes.ttf');
  const fuente = await pdf.embedFont(await readFile(archivo), { subset: true });
  const caracteres = new Set(fuente.getCharacterSet());

  function escribirLineas(valor: string, size: number, limite: number) {
    const texto = Array.from(valor.normalize('NFC'), caracter =>
      /\s/u.test(caracter) ? ' ' : caracteres.has(caracter.codePointAt(0)!) ? caracter : '?'
    ).join('').trim();
    const lineas: string[] = [];
    let actual = '';
    for (const palabra of texto.split(/\s+/)) {
      const candidata = actual ? `${actual} ${palabra}` : palabra;
      if (fuente.widthOfTextAtSize(candidata, size) <= limite) {
        actual = candidata;
        continue;
      }
      if (actual) lineas.push(actual);
      actual = '';
      for (const letra of palabra) {
        if (fuente.widthOfTextAtSize(actual + letra, size) > limite) {
          lineas.push(actual);
          actual = '';
        }
        actual += letra;
      }
    }
    if (actual) lineas.push(actual);
    return lineas;
  }

  const nuevaPagina = () => pdf.addPage([...pagina]);
  let hoja = nuevaPagina();
  let y = pagina[1] - margen;
  function texto(valor: string, x: number, size: number, anchoTexto: number, color = tinta) {
    for (const linea of escribirLineas(valor, size, anchoTexto)) {
      hoja.drawText(linea, { x, y, size, font: fuente, color });
      y -= size + 4;
    }
  }
  function cabecera(continuacion: boolean) {
    hoja.drawRectangle({ x: 0, y: pagina[1] - 7, width: pagina[0], height: 7, color: vino });
    texto('GESTIÓN DE MALLAS CURRICULARES', margen, 10, ancho, vino);
    y -= 9;
    texto(continuacion ? malla.codigo_plan : malla.nombre, margen, continuacion ? 16 : 23, ancho);
    if (!continuacion) {
      texto(`${malla.carrera} · ${malla.modalidad}`, margen, 12, ancho, tenue);
      texto(`${malla.codigo_plan} · ${total} materias · ${periodos.length} períodos`, margen, 10, ancho, tenue);
    }
    y -= 10;
  }
  function encabezadoPeriodo(numero: number, continuacion = false) {
    hoja.drawRectangle({ x: margen, y: y - 12, width: ancho, height: 25, color: fondo });
    texto(`Período ${numero}${continuacion ? ' · continuación' : ''}`, margen + 10, 11, ancho - 20, vino);
    y -= 13;
  }

  cabecera(false);
  for (const periodo of periodos) {
    let comenzar = true;
    for (const materia of periodo.materias) {
      const datos = escribirLineas(`${materia.codigo} · ${materia.nombre}`, 11, ancho - 20);
      const prerequisitos = materia.correlatividades.length
        ? escribirLineas(`Requiere ${materia.correlatividades.join(', ')}`, 9, ancho - 20) : [];
      const altura = datos.length * 15 + prerequisitos.length * 13 + 13;
      if (y - altura - (comenzar ? 28 : 0) < 72) {
        hoja = nuevaPagina();
        y = pagina[1] - margen;
        cabecera(true);
        encabezadoPeriodo(periodo.numero, !comenzar);
      } else if (comenzar) {
        encabezadoPeriodo(periodo.numero);
      }
      comenzar = false;
      for (const dato of datos) {
        hoja.drawText(dato, { x: margen + 10, y, size: 11, font: fuente, color: tinta });
        y -= 15;
      }
      for (const requisito of prerequisitos) {
        // Un plan grande puede superar una página de prerrequisitos.
        if (y < 72) {
          hoja = nuevaPagina();
          y = pagina[1] - margen;
          cabecera(true);
          encabezadoPeriodo(periodo.numero, true);
          texto(`${materia.codigo} · Correlatividades (continuación)`, margen + 10, 10, ancho - 20, vino);
        }
        hoja.drawText(requisito, { x: margen + 10, y, size: 9, font: fuente, color: tenue });
        y -= 13;
      }
      hoja.drawLine({ start: { x: margen, y: y + 3 }, end: { x: margen + ancho, y: y + 3 }, thickness: .6, color: linea });
      y -= 13;
    }
    y -= 10;
  }
  if (!total) texto('Esta malla todavía no tiene materias asignadas.', margen, 11, ancho, tenue);

  const hojas = pdf.getPages();
  hojas.forEach((hoja, i) => {
    const numeracion = `${i + 1} / ${hojas.length}`;
    hoja.drawLine({ start: { x: margen, y: 49 }, end: { x: margen + ancho, y: 49 }, thickness: .6, color: linea });
    hoja.drawText('Grupo Alpha · Consulta de malla curricular', { x: margen, y: 33, size: 9, font: fuente, color: tenue });
    hoja.drawText(numeracion, { x: margen + ancho - fuente.widthOfTextAtSize(numeracion, 9), y: 33, size: 9, font: fuente, color: tenue });
  });
  return pdf.save();
}
