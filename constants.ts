
import { ConversionType } from './types';

export const CONVERSION_TYPES: ConversionType[] = [
  { label: 'PDF a Word', fromExtension: 'pdf', toExtension: 'docx' },
  { label: 'Word a PDF', fromExtension: 'docx', toExtension: 'pdf' },
  { label: 'JPG a PNG', fromExtension: 'jpg', toExtension: 'png' },
  { label: 'PNG a JPG', fromExtension: 'png', toExtension: 'jpg' },
  { label: 'TXT a PDF', fromExtension: 'txt', toExtension: 'pdf' },
];

export const VOICE_MESSAGES = {
  welcome: 'Bienvenido a Bite, tu convertidor estrella. Presiona Enter para continuar.',
  selectionIntro: 'Mueve las flechas para seleccionar el tipo de conversión.',
  selectionConfirm: (label: string) => `Si deseas esta conversión, ${label}, presiona Enter.`,
  uploadPrompt: 'Presiona Enter para seleccionar el archivo. Una vez seleccionado, presiona Enter de nuevo para confirmar la carga.',
  uploadConfirm: 'Presiona Enter si ya seleccionaste el archivo.',
  uploadReturnToMenu: 'O presiona 1 para volver al menú de selección.',
  loading: 'Cargando archivo, por favor espera…',
  success: 'Archivo convertido satisfactoriamente. Presiona Enter para descargarlo.',
  returnToMenu: 'Presiona 1 para volver a ver los tipos de conversión.',
  fileSelected: (fileName: string) => `Archivo seleccionado: ${fileName}. Presiona Enter para continuar.`,
  error: 'Ha ocurrido un error. Por favor, inténtalo de nuevo.',
  noFileSelected: 'No se ha seleccionado ningún archivo. Por favor, selecciona un archivo y luego presiona Enter.'
};