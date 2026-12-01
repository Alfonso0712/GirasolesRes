/**
 * Indica si el elemento que recibió el evento de teclado es un campo de edición
 * de texto o control de formulario donde los atajos de una sola tecla no deben dispararse.
 */
export function esElementoEditable(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') {
    return true;
  }
  return target.isContentEditable || target.getAttribute('contenteditable') === 'true';
}
