const refLinks = {
  "Creatinina": "https://medlineplus.gov/spanish/pruebas-de-laboratorio/prueba-de-creatinina/",
  "Depuración de creatinina": "https://medlineplus.gov/spanish/pruebas-de-laboratorio/prueba-de-creatinina/",
  "Triglicéridos": "https://medlineplus.gov/spanish/pruebas-de-laboratorio/prueba-de-trigliceridos/",
  "Prueba de embarazo en sangre": "https://medlineplus.gov/spanish/pruebas-de-laboratorio/prueba-de-embarazo/",
  "Ácido úrico": "https://medlineplus.gov/spanish/pruebas-de-laboratorio/prueba-de-acido-urico/",
  "Sangre oculta en heces": "https://medlineplus.gov/spanish/pruebas-de-laboratorio/prueba-de-sangre-oculta-en-heces/",
  "Hemograma + plaquetas": "https://medlineplus.gov/spanish/pruebas-de-laboratorio/conteo-sanguineo-completo/",
  "Colesterol total": "https://medlineplus.gov/spanish/pruebas-de-laboratorio/niveles-de-colesterol/",
  "Colesterol HDL": "https://medlineplus.gov/spanish/pruebas-de-laboratorio/niveles-de-colesterol/",
  "Colesterol LDL": "https://medlineplus.gov/spanish/pruebas-de-laboratorio/niveles-de-colesterol/",
  "Colesterol VLDL": "https://medlineplus.gov/spanish/pruebas-de-laboratorio/niveles-de-colesterol/",
  "Perfil lipídico": "https://medlineplus.gov/spanish/pruebas-de-laboratorio/niveles-de-colesterol/",
  "Ferritina": "https://medlineplus.gov/spanish/pruebas-de-laboratorio/prueba-de-sangre-de-ferritina/",
  "Proteína C reactiva": "https://medlineplus.gov/spanish/pruebas-de-laboratorio/prueba-de-proteina-c-reactiva-pcr/",
  "T4": "https://medlineplus.gov/spanish/pruebas-de-laboratorio/prueba-de-tiroxina-t4/",
  "T4 libre": "https://medlineplus.gov/spanish/pruebas-de-laboratorio/prueba-de-tiroxina-t4/",
  "Cultivo de esputo": "https://medlineplus.gov/spanish/pruebas-de-laboratorio/cultivo-de-esputo/",
  "Prolactina": "https://medlineplus.gov/spanish/pruebas-de-laboratorio/niveles-de-prolactina/",
  "Hemoglobina glicosilada (HbA1c)": "https://medlineplus.gov/spanish/pruebas-de-laboratorio/prueba-de-hemoglobina-a1c/",
  "Insulina basal": "https://medlineplus.gov/spanish/pruebas-de-laboratorio/prueba-de-insulina-en-la-sangre/",
  "Insulina postprandial": "https://medlineplus.gov/spanish/pruebas-de-laboratorio/prueba-de-insulina-en-la-sangre/",
  "TSH": "https://medlineplus.gov/spanish/pruebas-de-laboratorio/prueba-de-tsh/",
  "Dímero D": "https://medlineplus.gov/spanish/pruebas-de-laboratorio/prueba-del-dimero-d/",
  "Cortisol": "https://medlineplus.gov/spanish/pruebas-de-laboratorio/prueba-de-cortisol/",
  "PSA libre": "https://medlineplus.gov/spanish/pruebas-de-laboratorio/prueba-de-psa-antigeno-prostatico-especifico/",
  "PSA total": "https://medlineplus.gov/spanish/pruebas-de-laboratorio/prueba-de-psa-antigeno-prostatico-especifico/",
  "Glucosa": "https://medlineplus.gov/spanish/pruebas-de-laboratorio/prueba-de-glucosa-en-la-sangre/",
  "Testosterona": "https://medlineplus.gov/spanish/pruebas-de-laboratorio/prueba-de-niveles-de-testosterona/"
};

// Procedimiento, preparación y referencia por modalidad.
const instructions = {
  "rm": [
    "Usted se recuesta en una camilla dentro del equipo. Un imán y ondas de radio producen las imágenes. Escuchará golpes rítmicos y le pedirán que permanezca inmóvil.",
    "Avise si lleva un implante, marcapasos o fragmentos metálicos, si podría estar embarazada o si le incomodan los espacios cerrados. Confirme si su orden indica contraste.",
    "https://www.radiologyinfo.org/es/info/bodymr"
  ],
  "tac": [
    "La camilla se desplaza por un aro que toma imágenes con rayos X desde distintos ángulos. En algunas tomas le pedirán que contenga la respiración unos segundos.",
    "Informe al equipo si podría estar embarazada, si tiene enfermedad renal o si ha tenido una reacción al contraste. Confirme si su estudio lo requiere.",
    "https://www.radiologyinfo.org/es/info/bodyct"
  ],
  "rayosx": [
    "El personal le ayuda a colocar la zona indicada frente al detector. Mientras se toma la imagen con rayos X, tendrá que permanecer inmóvil unos segundos.",
    "Avise si existe posibilidad de embarazo. El personal le indicará si debe retirar joyas u objetos metálicos de la zona.",
    "https://www.radiologyinfo.org/es/info/bonerad"
  ],
  "us": [
    "Una sonda emite ondas sonoras y recoge sus ecos para formar imágenes en tiempo real. En los estudios externos se aplica gel sobre la piel.",
    "La preparación cambia según la zona que se examina. Confirme con el personal si su estudio requiere alguna preparación especial.",
    "https://www.radiologyinfo.org/es/info/genus"
  ],
  "mamografia": [
    "El personal coloca la mama entre dos placas y la comprime durante unos segundos para obtener imágenes con rayos X de baja dosis.",
    "Si dispone de mamografías anteriores, llévelas. Avise si tiene implantes mamarios o si podría estar embarazada.",
    "https://www.radiologyinfo.org/es/info/mammo"
  ],
  "especiales": [
    "El equipo utiliza rayos X y un medio de contraste para distinguir la estructura indicada en su orden. La forma de administrar el contraste depende del procedimiento.",
    "Consulte la preparación específica antes de acudir. Informe al personal si podría estar embarazada o si ha tenido una reacción al contraste.",
    "https://www.radiologyinfo.org/es/info/uppergi"
  ],
  "quimica": [
    "Se toma una muestra de sangre para medir sustancias que circulan en ella.",
    "Consulte si su examen requiere ayuno o un horario específico antes de acudir al laboratorio.",
    "https://medlineplus.gov/spanish/pruebas-de-laboratorio/panel-metabolico-completo-pmc/"
  ],
  "hematologia": [
    "La mayoría de estas pruebas utiliza sangre. Algunas requieren una muestra distinta según la zona examinada.",
    "Lleve el nombre completo de la prueba para que el personal confirme la toma que corresponde.",
    "https://medlineplus.gov/spanish/pruebas-de-laboratorio/conteo-sanguineo-completo/"
  ],
  "inmunologia": [
    "En esta categoría se analizan principalmente muestras de sangre para estudiar anticuerpos, proteínas y otros marcadores.",
    "Lleve la indicación con el nombre del marcador y, si aparece, la variante indicada.",
    "https://medlineplus.gov/spanish/pruebas-de-laboratorio/"
  ],
  "coprologia": [
    "El laboratorio examina material de origen intestinal. El tipo de muestra depende de la prueba.",
    "Antes de recoger la muestra, confirme el recipiente o material especial y el plazo de entrega.",
    "https://medlineplus.gov/spanish/pruebas-de-laboratorio/prueba-de-huevos-y-parasitos/"
  ],
  "bacteriologia": [
    "Se estudia una muestra de la zona que figura en su indicación médica.",
    "Confirme si el personal tomará la muestra o si debe llevarla en un recipiente específico.",
    "https://medlineplus.gov/spanish/pruebas-de-laboratorio/prueba-de-cultivo-de-bacterias/"
  ],
  "uroanalisis": [
    "Se analiza la orina. Algunas pruebas también requieren una muestra de sangre.",
    "Confirme si debe llevar una muestra única o reunir la orina durante un período determinado.",
    "https://medlineplus.gov/spanish/ency/article/003579.htm"
  ],
  "pruebas-especiales": [
    "Estas pruebas suelen requerir una muestra de sangre para medir una hormona, vitamina u otro marcador.",
    "Confirme si la toma debe realizarse a una hora determinada o en relación con alguna comida.",
    "https://medlineplus.gov/spanish/pruebas-de-laboratorio/"
  ],
  "perfiles": [
    "Un perfil reúne varias pruebas relacionadas. Su composición depende de la indicación médica.",
    "Confirme con el laboratorio qué pruebas incluye su perfil y qué muestras debe presentar.",
    "https://medlineplus.gov/spanish/pruebas-de-laboratorio/"
  ]
};

export function infoFor(r, {withoutContrast=false}={}){
 const {name,code}=r;
 let [how,before,url]=instructions[code];
 let note='';
 if(r.lab)url=refLinks[name]||(['uroanalisis','bacteriologia'].includes(code)?url:'https://medlineplus.gov/spanish/pruebas-de-laboratorio/');
 if(code==='us'&&/transvaginal|ginecológica|vesical/.test(name))url='https://www.radiologyinfo.org/es/info/pelvus';
 if(code==='rm'&&/rodilla|codo|tobillo|muñeca|pie|hombro|cadera/.test(name))url='https://www.radiologyinfo.org/es/info/muscmr';
 if(code==='rayosx'&&name.includes('tórax'))url='https://www.radiologyinfo.org/es/info/chestrad';
 if(code==='especiales'&&name==='Pielograma')url='https://www.radiologyinfo.org/es/info/ivp';
 if(code==='mamografia'&&name==='Tomosíntesis')url='https://www.radiologyinfo.org/es/info/tomosynthesis';
 if(code==='rm'||code==='tac')before=before.replace(' Confirme si su orden indica contraste.','').replace(' Confirme si su estudio lo requiere.','');

 if(!withoutContrast&&(code==='tac'||code==='rm')&&!/sin contraste|simple/i.test(name)){
  note='Si su orden indica contraste, la pauta general de la clínica es de 6 horas de ayuno y examen de creatinina. Confirme con el equipo si corresponde en su caso.';
 }
 if(code==='us'){
  if(/vesical$|ginecológica abdominal/i.test(name))before='La clínica indica acudir con la vejiga llena para este estudio. Consulte al personal cuánta agua tomar y con qué anticipación.';
  if(name==='Elastografía hepática por ultrasonido')before='Para este estudio, la clínica indica 6 horas de ayuno. Si la orden incluye otros procedimientos, confirme la preparación con el equipo.';
  if(name.includes('transvaginal')||name.includes('transrectal'))how='La sonda utiliza ondas de sonido para formar imágenes. El personal le explicará la posición y los pasos de la exploración antes de comenzar.';
  if(name.includes('Doppler'))how='El personal utiliza una sonda de ultrasonido para observar el movimiento de la sangre. Es posible que escuche sonidos de pulso durante la exploración.';
 }
 if(code==='mamografia'&&name!=='Galactografía')before+=' Ese día evite aplicar desodorante, talco o crema en los senos o axilas.';
 if(name==='Galactografía'){how='Se toman imágenes de la mama con rayos X después de aplicar el contraste en el conducto que se quiere estudiar.';before='Consulte la preparación con el equipo e informe si podría estar embarazada o si ha tenido reacciones a medios de contraste.';url='https://www.radiologyinfo.org/es/info/galactogram'}
 if(name==='Hemograma + plaquetas'){how='El personal extrae una pequeña muestra de sangre, generalmente de una vena del brazo, y la recoge en un tubo.';before='El hemograma por sí solo suele requerir poca o ninguna preparación. Si la orden incluye otras pruebas, confirme si alguna requiere ayuno.'}
 if(name==='Glucosa'){how='El personal recoge una muestra de sangre. Según el tipo de prueba, la toma se hará en ayunas o en un momento indicado por su médico.';before='Revise si su boleta indica glucosa en ayunas u otra modalidad. Confirme el horario y la preparación con el laboratorio.'}
 if(name==='Examen general de orina'||name==='Urocultivo'){how='Se recoge orina en el recipiente indicado por el laboratorio. La técnica de recolección ayuda a evitar que la muestra se contamine.';before='Consulte qué tipo de recipiente debe usar, cómo recoger la muestra y cuánto tiempo puede pasar hasta entregarla.'}
 if(name.includes('24 horas'))before='Consulte la hora de inicio, el tipo de recipiente, cómo conservar la muestra y cuándo entregarla antes de empezar a recolectarla.';
 if(name==='Eosinófilos nasales')how='Se toma una muestra de secreción nasal y se examina al microscopio.';
 if(name==='Cristalización en helecho')how='El personal coloca una muestra de secreción en una lámina y la deja secar para observarla al microscopio.';
 if(name==='Método de Graham (oxiuros)')how='Se obtiene una muestra de la piel alrededor del ano con una cinta especial que luego se examina al microscopio.';
 
 if(name==='Tránsito intestinal')url='https://www.radiologyinfo.org/es/info/small-bowel-follow-thru';
 if(name==='Enema baritado (colon)')url='https://www.radiologyinfo.org/es/info/lowergi';
 if(name==='Doppler escrotal')url='https://www.radiologyinfo.org/es/info/us-scrotal';
 if(name==='Tiempo de sangramiento'){
   how='El personal mide cuánto tarda en detenerse un pequeño sangrado de la piel.';
   url='https://medlineplus.gov/spanish/ency/article/003656.htm';
 }
 if(code==='rm' && note)before+=' Si le indicaron contraste, informe al equipo si tiene una enfermedad renal o ha tenido una reacción previa al contraste.';
 return {how,before,note,url};
}
