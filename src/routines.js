// Los textos de series y repeticiones se conservan tal como se proporcionaron.
const routine = (day, main, secondary, exercises) => ({
  main,
  secondary,
  exercises: ['Calentamiento de 10 minutos', ...exercises].map((title, index) => ({id:`${day}-${index}`, title})),
});

export const DEFAULT_ROUTINES = {
  0: {main:'Descanso', secondary:'', exercises:[]},
  1: routine('lunes', 'Glúteos, femorales y cuádriceps', 'Aductores y zona lumbar', [
    'Peso muerto · 4x12 rep.',
    'Curl femoral acostado · 3x15',
    'Curl femoral sentado · 3x15',
    'Prensa puntas abiertas · 3x12',
    'Prensa pies cerrados · 3x12',
    'Hip thrust · 1x15, 1x12 y 1x10 rep. Aumentando el peso para principiante poco a poco.',
    'Sentadilla · 4x10 mayor peso sostenible; 4x15 mayor peso.',
  ]),
  2: routine('martes', 'Bíceps, tríceps y abdomen', 'Antebrazos, pecho y hombros', [
    'Curl con mancuerna alternado · 4x12', 'Curl martillo alternado · 4x12',
    'Predicador en máquina · 4x12', 'Press cerrado en máquina Smith · 4x12',
    'Extensión de tríceps · 4x12', 'Fondos o dips · 4x12',
    'Tricep kickback · 3x20', 'Side plank crunch · 3x15', 'Plank jump-ins · 3x12',
  ]),
  3: routine('miercoles', 'Cuádriceps, glúteos, femorales y pantorrillas', 'Aductores y zona lumbar', [
    'Sentadilla libre · 4x15x12x10', 'Desplantes ida y vuelta con barra · 4 series',
    'Sentadilla frontal con barra · 4x12', 'Sentadillas zumo con elevación de pantorrillas · 4x15',
    'Elevación de pantorrilla sobre disco en la máquina Smith · 4xReps Máx.',
    'Peso muerto con mancuernas · 4x12', 'Good mornings · 3x10', 'Bulgarian split squats · 4x8',
  ]),
  4: routine('jueves', 'Espalda, hombros y abdomen', 'Bíceps, tríceps y trapecios', [
    'Jalón en polea · 4x15', 'Pull down · 4x12', 'Remo con barra · 4x12',
    'Press militar con mancuernas · 4x10 o 12 rep.', 'Elevaciones laterales mancuernas · 4x12 o 15 rep.',
    'Press de hombro sentado · 3x10', 'Plancha · 30 segundos, 2 rondas',
    'Rodillas al pecho · 3x10', 'Abdominales · 3x10', 'V-ups · 3x10',
  ]),
  5: routine('viernes', 'Cuádriceps, glúteos, femorales y pantorrillas', 'Abductores y zona lumbar', [
    'Sentadilla con barra · 3x10', 'Peso muerto con barra · 3x12',
    'Desplantes dobles · 2x10 por pierna', 'Extensión de cuádriceps · 3x12',
    'Abductores · 2x15', 'Pantorrilla parado · 3x15',
    'Sentadilla goblet con mancuerna · 3x15', 'Prensa · 3x10', 'Curl femoral · 3x10', 'Hack · 3x10',
  ]),
  6: {main:'Descanso', secondary:'', exercises:[]},
};
export const WEEKDAY_NAMES = ['Domingo','Lunes','Martes','Miércoles','Jueves','Viernes','Sábado'];
export const copyDefaultRoutines = () => Object.fromEntries(Object.entries(DEFAULT_ROUTINES).map(([day,r])=>[day,{...r,exercises:r.exercises.map(ex=>({...ex}))}]));
