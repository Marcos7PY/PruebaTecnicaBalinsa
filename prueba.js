const { planificarProduccion, DependenciaCircularError } = require('./solucion');

const ordenes = [
  { id: "A", duracion: 30, dependencia: null },
  { id: "B", duracion: 45, dependencia: "A" },
  { id: "C", duracion: 20, dependencia: "A" },
  { id: "D", duracion: 25, dependencia: "B" },
  { id: "E", duracion: 15, dependencia: "C" },
];

try {
  console.log('Secuencia:', planificarProduccion(ordenes));
} catch (e) {
  if (e instanceof DependenciaCircularError) console.error('Ciclo:', e.message);
  else console.error('Error:', e.message);
}
