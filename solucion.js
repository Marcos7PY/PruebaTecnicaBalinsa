'use strict';

class DependenciaCircularError extends Error {
  constructor(mensaje) {
    super(mensaje);
    this.name = 'DependenciaCircularError';
  }
}

function planificarProduccion(ordenes) {
  if (!Array.isArray(ordenes)) {
    throw new TypeError('La función necesita un array de órdenes');
  }

  const id_Indice = new Map();
  const ids = [];

  for (let i = 0; i < ordenes.length; i++) {
    const orden = ordenes[i] ?? {};
    const id = orden.id;
    const dep = orden.dependencia ?? null;

    if (typeof id !== 'string' || id.trim() === '') {
      throw new TypeError(`El id de la orden en la posición ${i} no es un string válido`);
    }
    if (!(dep === null || typeof dep === 'string')) {
      throw new TypeError(`La dependencia de la orden con id ${id} no es un string válido o null`);
    }
    if (id_Indice.has(id)) {
      throw new Error(`El id ${id} está repetido`);
    }
    if (dep === id) {
      throw new DependenciaCircularError(`La orden con id ${id} depende de sí misma`);
    }

    id_Indice.set(id, i);
    ids.push(id);
  }

  const adyacencia = new Map();
  for (const id of ids) adyacencia.set(id, []);

  const idSet = new Set(ids);
  for (const { id, dependencia } of ordenes) {
    if (dependencia !== null) {
      if (!idSet.has(dependencia)) {
        throw new Error(`La orden con id ${id} tiene una dependencia inválida: ${dependencia}`);
      }
      adyacencia.get(dependencia).push(id);
    }
  }

  for (const [nodo, vecinos] of adyacencia) {
    vecinos.sort((a, b) => id_Indice.get(a) - id_Indice.get(b));
  }

  const estado = new Map(); // 0 = no visitado, 1 = visitando, 2 = visitado
  const resultado = [];
  const pila = [];

  function dfs(u) {
    const st = estado.get(u) || 0;
    if (st === 1) {
      const i = pila.indexOf(u);
      const ciclo = i >= 0 ? [...pila.slice(i), u] : [u];
      throw new DependenciaCircularError(`Dependencia circular detectada: ${ciclo.join(' -> ')}`);
    }
    if (st === 2) return;

    estado.set(u, 1);
    pila.push(u);
    for (const v of adyacencia.get(u)) dfs(v);
    pila.pop();
    estado.set(u, 2);
    resultado.push(u);
  }

  for (const id of ids) {
    if ((estado.get(id) || 0) === 0) dfs(id);
  }

  return resultado.reverse();
}

module.exports = { planificarProduccion, DependenciaCircularError };
