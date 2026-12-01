/* engine.js — Motor de reglas (copia de shared/engine/engine.js del repo) */
const LAW_CATALOG = [
  { id: "cdn", label: "Convención sobre los Derechos del Niño", level: "Internacional", transversal: true },
  { id: "lanzarote", label: "Convenio de Lanzarote", level: "Consejo de Europa" },
  { id: "budapest", label: "Convenio de Budapest", level: "Consejo de Europa" },
  { id: "dir2011", label: "Directiva 2011/93/UE", level: "Unión Europea" },
  { id: "ria", label: "Reglamento (UE) 2024/1689 de Inteligencia Artificial", level: "Unión Europea" },
  { id: "lopivi", label: "LOPIVI (LO 8/2021)", level: "Estatal" },
  { id: "lopjm", label: "LOPJM (LO 1/1996)", level: "Estatal" },
  { id: "loe124", label: "LOE art. 124 (convivencia)", level: "Estatal" },
  { id: "lo1_2004", label: "LO 1/2004 (violencia de género)", level: "Estatal" },
  { id: "ley4_2015", label: "Ley 4/2015 (Estatuto de la víctima)", level: "Estatal" },
  { id: "rgpd", label: "RGPD / LOPDGDD", level: "Estatal" },
  { id: "cc", label: "Código Civil (arts. 1902-1904)", level: "Estatal" },
  { id: "ley40", label: "Ley 40/2015 (resp. patrimonial)", level: "Estatal" },
  { id: "dba", label: "Directriz Básica de Autoprotección (Orden INT/1068/2026)", level: "Estatal" },
  { id: "auton", label: "Protocolos autonómicos", level: "Autonómico" },
];
const LAW_SHORT = {
  cdn: "CDN", lanzarote: "Lanzarote", budapest: "Budapest", dir2011: "Dir. 2011/93/UE", ria: "RIA",
  lopivi: "LOPIVI", lopjm: "LOPJM", loe124: "LOE 124", lo1_2004: "LO 1/2004",
  ley4_2015: "Ley 4/2015", rgpd: "RGPD", cc: "CC 1902-04", ley40: "Ley 40/2015", dba: "DB Autoprotección", auton: "Autonómica",
};
const LAW_LEVELS = ["Internacional", "Consejo de Europa", "Unión Europea", "Estatal", "Autonómico"];
const lawShort = (id) => LAW_SHORT[id] || id;
const lawLabel = (id) => (LAW_CATALOG.find((l) => l.id === id) || {}).label || id;

const ROLES = [
  { id: "titularidad", label: "Titularidad / órgano de gobierno" },
  { id: "direccion", label: "Dirección" },
  { id: "coordinador", label: "Coordinador/a de Bienestar y Protección" },
  { id: "jefatura", label: "Jefatura de estudios" },
  { id: "profesorado", label: "Profesorado / tutorías" },
  { id: "nodocente", label: "Personal no docente / secretaría" },
  { id: "dpd", label: "DPD / responsable de datos" },
];
const roleLabel = (id) => (ROLES.find((r) => r.id === id) || {}).label || id;
const roleShort = (id) => roleLabel(id).split(/[ /]/)[0];
const CONSULTANT_ROLE = "consultor";

const RISKS = [
  { code: "R01", title: "Ausencia de protocolos internos de protección", impact: 4, resp: "Dirección / Titularidad", laws: ["lopivi", "lopjm"] },
  { code: "R02", title: "Protocolos no implantados o desactualizados", impact: 4, resp: "Coordinador/a de Bienestar", laws: ["lopivi", "auton"] },
  { code: "R03", title: "Coordinador/a de Bienestar no designado o sin capacitación", impact: 5, resp: "Titularidad / Dirección", laws: ["lopivi"] },
  { code: "R04", title: "Omisión de comunicación ante indicios de violencia", impact: 5, resp: "Coordinador/a / Dirección", laws: ["lopivi", "lopjm"] },
  { code: "R05", title: "Gestión inadecuada de casos de acoso escolar", impact: 4, resp: "Coordinador/a / Tutoría", laws: ["loe124", "auton"] },
  { code: "R06", title: "Ciberacoso y violencia digital", impact: 4, resp: "Coordinador/a / TIC", laws: ["budapest", "auton"] },
  { code: "R07", title: "Violencia sexual o sospecha de abuso", impact: 5, resp: "Dirección / Coordinador/a", laws: ["lopivi", "dir2011", "lanzarote"] },
  { code: "R08", title: "Violencia entre iguales (física y psicológica)", impact: 3, resp: "Jefatura de estudios", laws: ["loe124", "cc"] },
  { code: "R09", title: "Violencia ejercida por personal del centro", impact: 5, resp: "Titularidad / RR. HH.", laws: ["lopivi"] },
  { code: "R10", title: "Incidentes en actividades extraescolares", impact: 4, resp: "Coordinador/a de actividades", laws: ["cc"] },
  { code: "R11", title: "Riesgos en transporte escolar", impact: 4, resp: "Secretaría / proveedor", laws: ["auton"] },
  { code: "R12", title: "Riesgos en comedor escolar", impact: 3, resp: "Coordinador/a de comedor", laws: ["auton"] },
  { code: "R13", title: "Riesgos en excursiones, salidas y campamentos", impact: 4, resp: "Responsable de la salida", laws: ["cc"] },
  { code: "R14", title: "Contratación inadecuada de proveedores o personal externo", impact: 4, resp: "Administración / RR. HH.", laws: ["lopivi"] },
  { code: "R15", title: "Falta de verificación del certificado de delitos sexuales (art. 57)", impact: 5, resp: "RR. HH. / Secretaría", laws: ["lopivi", "dir2011"] },
  { code: "R16", title: "Deficiencias en custodia y vigilancia", impact: 4, resp: "Jefatura de estudios", laws: ["cc"] },
  { code: "R17", title: "Revictimización del menor", impact: 4, resp: "Coordinador/a / Orientación", laws: ["ley4_2015", "lopivi"] },
  { code: "R18", title: "Vulneración de la confidencialidad", impact: 4, resp: "DPD / Dirección", laws: ["rgpd"] },
  { code: "R19", title: "Tratamiento inadecuado de datos personales", impact: 4, resp: "DPD", laws: ["rgpd"] },
  { code: "R20", title: "Falta de formación", impact: 3, resp: "Coordinador/a de Bienestar", laws: ["lopivi"] },
  { code: "R21", title: "Falta de documentación y trazabilidad", impact: 4, resp: "Secretaría / Dirección", laws: ["ley40", "rgpd"] },
  { code: "R22", title: "Deficiente coordinación con servicios sociales y autoridades", impact: 4, resp: "Coordinador/a / Dirección", laws: ["lopjm", "lopivi", "lo1_2004"] },
  { code: "R23", title: "Riesgos reputacionales e institucionales", impact: 4, resp: "Titularidad / Dirección", laws: [] },
  { code: "R24", title: "Ausencia o falta de implantación del Plan de Autoprotección y medidas de emergencia", impact: 4, resp: "Titularidad / Dirección", laws: ["dba", "auton"] },
  { code: "R25", title: "Exposición indebida de la imagen y los datos del alumnado", impact: 4, resp: "Dirección / Coordinador/a", laws: ["rgpd", "lopivi"] },
];

const QUESTIONS = [
  { id: "q1", q: "¿Está designado por escrito el Coordinador/a de Bienestar y Protección?", roles: ["titularidad", "direccion"], risks: ["R03"], laws: ["lopivi"] },
  { id: "q2", q: "¿El Coordinador/a ha recibido formación específica acreditada?", roles: ["titularidad", "coordinador"], risks: ["R03", "R20"], laws: ["lopivi"] },
  { id: "q3", q: "¿Existe una Política de protección de la infancia aprobada y publicada?", roles: ["titularidad", "direccion"], risks: ["R01"], laws: ["lopivi"] },
  { id: "q4", q: "¿Los protocolos están implantados y difundidos (no solo aprobados)?", roles: ["direccion", "coordinador", "profesorado"], risks: ["R02"], laws: ["lopivi"] },
  { id: "q5", q: "¿Hay un código de conducta firmado por todo el personal y terceros?", roles: ["titularidad", "direccion", "nodocente"], risks: ["R09"], laws: ["lopivi"] },
  { id: "q6", q: "¿El protocolo frente a violencia y acoso está operativo y se aplica?", roles: ["coordinador", "jefatura"], risks: ["R05"], laws: ["loe124"] },
  { id: "q7", q: "¿Existe protocolo de ciberacoso y una norma de uso de TIC?", roles: ["coordinador", "profesorado"], risks: ["R06"], laws: ["budapest"] },
  { id: "q8", q: "¿Hay protocolo ante sospecha de abuso con escucha única y no revictimización?", roles: ["direccion", "coordinador"], risks: ["R07", "R17"], laws: ["lopivi", "ley4_2015", "lanzarote"] },
  { id: "q9", q: "¿Todo el personal con contacto habitual con menores aportó el certificado negativo antes de incorporarse y el centro lo verificó (art. 57 LOPIVI)?", roles: ["titularidad", "nodocente"], risks: ["R15"], laws: ["lopivi"] },
  { id: "q10", q: "¿Se verifica el certificado también de proveedores, monitores, voluntariado y alumnado en prácticas?", roles: ["nodocente", "direccion"], risks: ["R14", "R15"], laws: ["lopivi", "dir2011"] },
  { id: "q11", q: "¿Existe un canal de comunicación/denuncia accesible y difundido?", roles: ["direccion", "coordinador", "profesorado"], risks: ["R04"], laws: ["lopivi"] },
  { id: "q12", q: "¿El personal conoce el deber de comunicación y a quién comunicar?", roles: ["profesorado", "nodocente"], risks: ["R04"], laws: ["lopivi", "lopjm"] },
  { id: "q13", q: "¿Se registran y custodian las comunicaciones, decisiones y derivaciones?", roles: ["direccion", "coordinador", "nodocente"], risks: ["R21"], laws: ["ley40", "rgpd"] },
  { id: "q14", q: "¿Hay un plan de formación anual con registro de asistencia?", roles: ["coordinador", "direccion"], risks: ["R20"], laws: ["lopivi"] },
  { id: "q15", q: "¿Están definidos ratios y vigilancia en patios, comedor, transporte y salidas?", roles: ["jefatura", "profesorado"], risks: ["R08", "R16"], laws: ["cc"] },
  { id: "q16", q: "¿Existe protocolo de extraescolares y excursiones con ratios y seguros?", roles: ["direccion", "jefatura"], risks: ["R10", "R13"], laws: ["cc"] },
  { id: "q17", q: "¿El transporte escolar cuenta con acompañante y control de listas?", roles: ["nodocente"], risks: ["R11"], laws: ["auton"] },
  { id: "q18", q: "¿El comedor gestiona fichas de alergias y control de seguridad alimentaria?", roles: ["nodocente"], risks: ["R12"], laws: ["auton"] },
  { id: "q19", q: "¿Ha revisado el Delegado de Protección de Datos los tratamientos del sistema de protección (canal de comunicación, expedientes de casos, comunicaciones a autoridades)?", roles: ["dpd", "coordinador"], risks: ["R19"], laws: ["rgpd"] },
  { id: "q20", q: "¿Se controla el acceso a información sensible por necesidad de conocer?", roles: ["dpd", "direccion"], risks: ["R18"], laws: ["rgpd"] },
  { id: "q21", q: "¿Tiene el centro un Delegado de Protección de Datos designado (en centros públicos, el de su Administración educativa), con contacto publicado y conocido por el personal?", roles: ["titularidad", "dpd"], risks: ["R19"], laws: ["rgpd"] },
  { id: "q22", q: "¿Existen cauces definidos con servicios sociales, FCSE y Fiscalía de Menores?", roles: ["direccion", "coordinador"], risks: ["R22"], laws: ["lopjm", "lopivi"] },
  { id: "q23", q: "¿Se realiza al menos una auditoría o revisión interna anual?", roles: ["titularidad", "direccion"], risks: ["R21", "R02"], laws: [] },
  { id: "q24", q: "¿Existe un plan de gestión de crisis y comunicación?", roles: ["titularidad", "direccion"], risks: ["R23"], laws: [] },
  { id: "q25", q: "¿La titularidad asigna recursos y presupuesto al sistema de protección?", roles: ["titularidad"], risks: ["R01", "R03"], laws: ["lopivi"] },
  { id: "q26", q: "¿La dirección realiza supervisión documentada del sistema?", roles: ["direccion"], risks: ["R04", "R21"], laws: ["lopivi"] },
  { id: "q27", q: "¿El centro tiene un plan de convivencia actualizado y aplicado (art. 124 LOE)?", roles: ["direccion", "jefatura"], risks: ["R05", "R08"], laws: ["loe124"] },
  { id: "q28", q: "¿Hay pauta de actuación cuando un menor es víctima de violencia de género en su entorno?", roles: ["coordinador", "direccion"], risks: ["R22", "R04"], laws: ["lo1_2004"] },
  { id: "q29", q: "¿Se aplican los protocolos autonómicos vigentes (acoso, ciberacoso, maltrato)?", roles: ["coordinador", "jefatura"], risks: ["R02", "R05", "R06"], laws: ["auton"] },
  { id: "q30", q: "¿Dispone el centro de Plan de Autoprotección (o plan de emergencias) elaborado, actualizado y, cuando es exigible, registrado conforme a la Directriz Básica de Autoprotección (Orden INT/1068/2026) y la normativa autonómica?", roles: ["titularidad", "direccion"], risks: ["R24"], laws: ["dba", "auton"] },
  { id: "q31", q: "¿Se realiza al menos un simulacro de evacuación al año y se registran sus resultados e incidencias?", roles: ["direccion", "jefatura", "profesorado"], risks: ["R24"], laws: ["dba", "auton"] },
  { id: "q32", q: "¿El personal conoce sus funciones en caso de emergencia (alarma, evacuación, ayuda a personas con movilidad reducida, primeros auxilios)?", roles: ["profesorado", "nodocente"], risks: ["R24"], laws: ["dba"] },
  // --- controles añadidos a partir de la Guía AEPD de protección de datos en el ámbito educativo (nov. 2026) ---
  { id: "q33", q: "¿Sabe el centro que debe comunicar a la autoridad de protección de datos la difusión ilícita de datos o imágenes de un alumno, y cómo pedir su retirada urgente por el Canal prioritario de la AEPD?", roles: ["coordinador", "dpd", "direccion"], risks: ["R25"], laws: ["lopivi", "rgpd"] },
  { id: "q34", q: "Cuando el centro comunica un caso a servicios sociales, Fuerzas y Cuerpos de Seguridad o Fiscalía, ¿envía solo los datos necesarios, por un canal seguro con el destinatario verificado, y deja constancia de lo pedido y lo entregado?", roles: ["coordinador", "nodocente", "direccion"], risks: ["R22", "R18"], laws: ["lopjm", "lopivi", "rgpd"] },
  { id: "q35", q: "¿Se piden autorizaciones separadas para cada uso de la imagen del alumnado (web, redes sociales, revista) y se respeta a quien no autoriza sin excluirle de ninguna actividad?", roles: ["profesorado", "nodocente", "direccion"], risks: ["R25"], laws: ["rgpd"] },
  { id: "q36", q: "¿Las comunicaciones del personal con el alumnado y con las familias se hacen solo por los canales del centro (plataforma, correo institucional), sin grupos de mensajería personales?", roles: ["profesorado", "nodocente", "direccion"], risks: ["R09", "R18"], laws: ["lopivi", "rgpd"] },
  { id: "q37", q: "¿El protocolo de ciberacoso regula las grabaciones entre alumnos, los contenidos falsos o sexuales creados con IA y el acceso a móviles o redes del alumnado ante indicios de ciberacoso, sexting o grooming, con intervención del coordinador y del DPD?", roles: ["profesorado", "coordinador", "jefatura"], risks: ["R06", "R07", "R25"], laws: ["lopivi", "auton", "ria"] },
  { id: "q38", q: "¿Conocen secretaría y tutores las resoluciones judiciales que limitan la información o el contacto de un progenitor (privación de patria potestad, orden de alejamiento, violencia de género) antes de dar información o entregar al alumno?", roles: ["nodocente", "profesorado"], risks: ["R16", "R22"], laws: ["lo1_2004", "rgpd"] },
  { id: "q39", q: "¿El Coordinador/a de Bienestar consulta al Delegado de Protección de Datos cuando un caso exige comunicar o conservar datos sensibles del alumnado?", roles: ["coordinador", "dpd", "direccion"], risks: ["R03", "R18"], laws: ["lopivi", "rgpd"] },
  { id: "q40", q: "¿El personal toma fotos o vídeos del alumnado solo con dispositivos del centro y nunca los guarda ni los comparte desde su móvil, mensajería o redes personales?", roles: ["profesorado", "nodocente", "jefatura"], risks: ["R25", "R09"], laws: ["rgpd"] },
  { id: "q41", q: "Si el centro tiene cámaras, ¿están fuera de aulas en horario lectivo, aseos y vestuarios, señalizadas, con acceso limitado a las grabaciones y borrado en un mes? (Si no hay cámaras, responda Sí.)", roles: ["nodocente", "dpd", "direccion"], risks: ["R16", "R18"], laws: ["rgpd"] },
  { id: "q42", q: "¿Los sociogramas y encuestas sobre acoso o convivencia tienen una finalidad definida, acceso limitado a quien interviene y son anónimos cuando no hace falta identificar a nadie?", roles: ["profesorado", "coordinador", "jefatura"], risks: ["R05", "R18"], laws: ["rgpd", "loe124"] },
  { id: "q43", q: "¿Hay normas del centro que prohíban introducir datos del alumnado en herramientas de IA no autorizadas y que limiten el uso de IA por el alumnado a herramientas aprobadas, con cuentas del centro y adecuadas a su edad?", roles: ["profesorado", "dpd", "titularidad"], risks: ["R06", "R19"], laws: ["rgpd", "ria"] },
  { id: "q44", q: "¿Los datos de salud del alumnado (alergias, medicación, necesidades de atención) están actualizados y al alcance solo del personal que los necesita, también en salidas y excursiones?", roles: ["profesorado", "nodocente", "jefatura"], risks: ["R12", "R13"], laws: ["rgpd", "auton"] },
];

// Acción correctora recomendada para cada control (pregunta). Cuando un control
// aparece como "a reforzar" (respuestas No / Parcial / No sé), el informe muestra
// esta medida —afirmativa, práctica y fundamentada— en lugar de repetir la pregunta.
const QUESTION_ACTIONS = {
  q1: "Designar formalmente y por escrito al Coordinador/a de Bienestar y Protección, y comunicar su nombramiento y funciones a toda la comunidad educativa (art. 35 LOPIVI).",
  q2: "Proporcionar al Coordinador/a formación específica y acreditada en protección a la infancia, y conservar los certificados como evidencia.",
  q3: "Aprobar por la titularidad una Política de protección de la infancia y la adolescencia, publicarla y difundirla a familias, personal y alumnado, recabando acuse de lectura.",
  q4: "Difundir los protocolos a todo el personal, formar en su aplicación y verificar su implantación mediante simulacros o casos prácticos, dejando registro.",
  q5: "Aprobar un código de conducta que regule el trato con menores, el contacto físico, la comunicación digital y las conductas prohibidas, y recabar la firma de todo el personal y de los terceros con contacto habitual con el alumnado, conservándola como evidencia.",
  q6: "Poner en funcionamiento el protocolo frente a la violencia y el acoso, designar responsables de su aplicación y registrar cada intervención y su seguimiento (art. 124 LOE y protocolo autonómico).",
  q7: "Aprobar un protocolo de ciberacoso y una norma de uso responsable de las TIC, e impartir educación digital al alumnado.",
  q8: "Implantar un protocolo específico ante sospecha de abuso sexual que garantice la escucha única, la comunicación inmediata a Fiscalía y a las Fuerzas y Cuerpos de Seguridad, y la no revictimización del menor.",
  q9: "Verificar, antes del inicio de la relación, el certificado negativo del Registro Central de Delincuentes Sexuales de todo el personal con contacto habitual con menores, mantener un registro centralizado y pedir uno nuevo solo cuando haya circunstancias que lo justifiquen, con respeto a la proporcionalidad (art. 57 LOPIVI).",
  q10: "Extender la verificación del certificado negativo a proveedores, monitores, voluntariado y alumnado en prácticas, incluir cláusulas LOPIVI en los contratos e incluir en los convenios de prácticas el deber de secreto y la prohibición de usar datos del alumnado en trabajos universitarios salvo anonimizados.",
  q11: "Habilitar un canal de comunicación y denuncia accesible para menores y adultos, difundirlo (cartelería, web) y garantizar la confidencialidad y el registro de las comunicaciones.",
  q12: "Formar a todo el personal en el deber de comunicación inmediata ante indicios de violencia, indicando con claridad a quién y cómo comunicar (arts. 15-16 LOPIVI).",
  q13: "Implantar un procedimiento de registro y custodia de las comunicaciones, decisiones y derivaciones, con trazabilidad, acceso restringido a quien interviene y plazos de conservación fijados con el Delegado de Protección de Datos.",
  q14: "Aprobar un plan de formación anual obligatorio en protección a la infancia, incluida la protección de datos del alumnado (imágenes, comunicaciones, datos de salud y uso de IA), con evaluación y registro de asistencia por perfil.",
  q15: "Definir y documentar los ratios y turnos de vigilancia en patios, comedor, transporte y salidas, mediante un mapa de vigilancia y cuadrantes.",
  q16: "Aprobar un protocolo de actividades extraescolares y salidas con evaluación de riesgos, ratios, autorizaciones, seguros y contactos de emergencia y, si se comunican datos a la entidad visitada o esta toma imágenes, con autorización previa que no condicione la participación.",
  q17: "Garantizar acompañante y control de listas en el transporte escolar conforme a la normativa autonómica, y registrar las incidencias.",
  q18: "Gestionar fichas de alergias e intolerancias y verificar el control de seguridad alimentaria (APPCC) del comedor, con supervisión suficiente del alumnado.",
  q19: "Someter a revisión del Delegado de Protección de Datos los tratamientos del sistema de protección (canal de comunicación, expedientes de casos y comunicaciones a autoridades) y documentar sus recomendaciones; el resto de la protección de datos del centro corresponde a su ámbito.",
  q20: "Restringir el acceso a la información sensible según el principio de necesidad de conocer, con control de accesos y compromisos de confidencialidad firmados.",
  q21: "Designar un Delegado de Protección de Datos, comunicarlo a la autoridad de control en el plazo de diez días y publicar sus datos de contacto; en centros públicos, identificar al de la Administración educativa y difundir su contacto al personal (art. 34 LOPDGDD).",
  q22: "Definir interlocutores y cauces de coordinación con los servicios sociales, las Fuerzas y Cuerpos de Seguridad y la Fiscalía de Menores, con formularios de derivación y registro de respuestas.",
  q23: "Programar al menos una auditoría o revisión interna anual del sistema, con informe de no conformidades y plan de acciones.",
  q24: "Elaborar un plan de gestión de crisis y comunicación, con portavocía definida y bitácora de actuación.",
  q25: "Aprobar por la titularidad la asignación de recursos y presupuesto al sistema de protección, dejando constancia en acta.",
  q26: "Establecer una supervisión documentada del sistema por parte de la dirección, con actas de supervisión periódicas.",
  q27: "Actualizar y aplicar el plan de convivencia conforme al art. 124 de la LOE, con seguimiento en el consejo escolar.",
  q28: "Aprobar una pauta de actuación y derivación cuando un menor sea víctima de violencia de género en su entorno, coordinada con los recursos especializados (LO 1/2004).",
  q29: "Aplicar los protocolos autonómicos vigentes de acoso, ciberacoso y maltrato, verificando su versión actualizada con la Consejería de Educación.",
  q30: "Elaborar, actualizar y —cuando sea exigible— registrar el Plan de Autoprotección conforme a la Directriz Básica de Autoprotección (Orden INT/1068/2026) y la normativa autonómica, integrándolo con las medidas de emergencia del centro.",
  q31: "Realizar al menos un simulacro de evacuación anual, registrar sus resultados e incidencias y adoptar las medidas de mejora que procedan.",
  q33: "Incorporar a los protocolos la comunicación inmediata a la autoridad de protección de datos de los tratamientos ilícitos de datos del alumnado y el uso del Canal prioritario de la AEPD para retirar contenido sexual o violento (art. 35.2.j LOPIVI).",
  q34: "Fijar un procedimiento para comunicar datos a servicios sociales, Fuerzas y Cuerpos de Seguridad y Fiscalía: solo los datos necesarios, verificación del solicitante, canal seguro y registro de la petición y de lo entregado.",
  q35: "Recabar autorizaciones de imagen separadas por canal de difusión, registrar las negativas, comunicarlas a quien toma las imágenes y garantizar que no excluyen al alumno de ninguna actividad.",
  q36: "Aprobar una norma de comunicación que limite el contacto del personal con el alumnado y las familias a los canales del centro e incluirla en el código de conducta.",
  q37: "Ampliar el protocolo de ciberacoso para regular las grabaciones entre alumnos, los contenidos generados con IA y el acceso a dispositivos y redes del alumnado, con ponderación previa e intervención del Coordinador/a de Bienestar y del Delegado de Protección de Datos.",
  q38: "Registrar en el expediente las resoluciones judiciales sobre patria potestad, custodia o alejamiento y avisar a secretaría y tutores antes de facilitar información o entregar al alumno.",
  q39: "Establecer por escrito la colaboración entre el Coordinador/a de Bienestar y el Delegado de Protección de Datos en la gestión de casos: comunicaciones a autoridades, intercambio de información y conservación de la documentación.",
  q40: "Prohibir el uso de dispositivos y cuentas personales para captar, guardar o difundir imágenes del alumnado y facilitar dispositivos del centro para ello.",
  q41: "Retirar o reorientar las cámaras de aulas en horario lectivo, aseos y vestuarios; señalizarlas; limitar el acceso a las grabaciones y borrarlas en el plazo máximo de un mes.",
  q42: "Definir la finalidad de cada sociograma o encuesta de convivencia, limitar el acceso a sus resultados y usar cuestionarios anónimos cuando no sea necesario identificar.",
  q43: "Aprobar una norma de uso de la IA: herramientas autorizadas, prohibición de introducir datos del alumnado en servicios no autorizados, cuentas del centro y edad mínima.",
  q44: "Actualizar cada curso las fichas de salud del alumnado, limitar su acceso al personal que lo necesita y entregar a quien acompaña en salidas solo la información imprescindible.",
  q32: "Asignar y difundir las funciones del personal en caso de emergencia (alarma, evacuación, ayuda a personas con movilidad reducida, primeros auxilios) y formarlo periódicamente, incluidas las actuaciones dirigidas a las personas de alta vulnerabilidad (alumnado de hasta 6 años y personas con discapacidad).",
};

// Propósito de cada pregunta: qué comprueba y por qué se pregunta. Se muestra
// como ayuda en la aplicación y se recoge en el anexo del cuestionario del
// informe, junto al riesgo asociado (q.risks) y la norma (q.laws).
const QUESTION_HELP = {
  q1: "Comprueba que el centro ha designado formalmente y por escrito al Coordinador/a de Bienestar y Protección, figura obligatoria y eje de todo el sistema de protección.",
  q2: "Verifica que esa figura cuenta con formación específica y acreditada, no solo con el nombramiento.",
  q3: "Comprueba que existe una Política de protección de la infancia aprobada por la titularidad y publicada a la comunidad educativa.",
  q4: "Distingue entre tener protocolos aprobados y que estén realmente implantados y conocidos por quien debe aplicarlos.",
  q5: "Verifica que existe un código de conducta y que lo ha firmado todo el personal y los terceros con contacto con menores.",
  q6: "Comprueba que el protocolo frente a la violencia y el acoso no solo existe, sino que está operativo y se aplica.",
  q7: "Verifica que hay una respuesta estructurada ante el ciberacoso y una norma de uso de dispositivos y redes.",
  q8: "Comprueba el protocolo específico ante sospecha de abuso sexual, con escucha única, comunicación inmediata y no revictimización.",
  q9: "Verifica que todo el personal con contacto habitual con menores aportó el certificado negativo de delitos sexuales antes de incorporarse. La norma no fija plazo de caducidad ni renovación periódica.",
  q10: "Extiende esa verificación a proveedores, monitores, voluntariado y alumnado en prácticas con contacto habitual con el alumnado.",
  q11: "Comprueba que existe un canal de comunicación/denuncia accesible y difundido para comunicar indicios.",
  q12: "Verifica que el personal conoce el deber de comunicación y sabe a quién y cómo comunicar.",
  q13: "Comprueba la trazabilidad documental: que se registran y custodian las comunicaciones, decisiones y derivaciones.",
  q14: "Verifica que la formación es sistemática (plan anual) y que se registra la asistencia.",
  q15: "Comprueba la cobertura de vigilancia y los ratios en los momentos y espacios de mayor riesgo (patios, comedor, transporte, salidas).",
  q16: "Verifica que las actividades extraescolares y salidas se organizan con evaluación de riesgos, ratios, autorizaciones y seguros.",
  q17: "Comprueba las medidas de seguridad en el transporte escolar (acompañante y control de listas).",
  q18: "Verifica la gestión de alérgenos y la seguridad alimentaria, así como la supervisión del alumnado en el comedor.",
  q19: "Comprueba que el Delegado de Protección de Datos ha revisado los tratamientos de datos propios del sistema de protección del menor. El resto de la protección de datos del centro queda en su ámbito y no se evalúa en este modelo.",
  q20: "Verifica la confidencialidad: que el acceso a información sensible se limita según el principio de necesidad de conocer.",
  q21: "Comprueba que el centro tiene Delegado de Protección de Datos, obligatorio en todo centro docente (art. 34.1.b LOPDGDD), y que el personal sabe cómo contactar con él.",
  q22: "Verifica que existen cauces definidos de coordinación con servicios sociales, FCSE y Fiscalía de Menores para derivar casos.",
  q23: "Comprueba que el sistema se revisa y mejora mediante auditoría o revisión interna al menos anual.",
  q24: "Verifica la preparación ante una crisis: plan de gestión de crisis y comunicación.",
  q25: "Comprueba el compromiso real de la titularidad: asignación de recursos y presupuesto al sistema de protección.",
  q26: "Verifica que la dirección ejerce una supervisión activa y documentada del sistema.",
  q27: "Comprueba que el centro tiene un plan de convivencia actualizado y aplicado (art. 124 LOE).",
  q28: "Verifica la actuación específica cuando un menor es víctima de violencia de género en su entorno.",
  q29: "Comprueba que se aplican los protocolos autonómicos vigentes de acoso, ciberacoso y maltrato de la CCAA.",
  q30: "Verifica la existencia y, cuando es exigible, el registro del Plan de Autoprotección (Directriz Básica de Autoprotección, Orden INT/1068/2026).",
  q31: "Comprueba que la evacuación se practica de verdad: al menos un simulacro anual registrado.",
  q32: "Verifica que el personal conoce sus funciones en caso de emergencia (alarma, evacuación, ayuda a personas con movilidad reducida, primeros auxilios).",
  q33: "Verifica que el centro conoce la obligación del art. 35.2.j LOPIVI y la vía rápida de retirada de contenido sexual o violento.",
  q34: "Comprueba que la comunicación de datos a las autoridades, que no necesita consentimiento, se hace con minimización, seguridad y trazabilidad.",
  q35: "Verifica que la publicación de imágenes se apoya en un consentimiento libre y específico por canal, prestado por el alumno desde los 14 años o, antes, por sus progenitores.",
  q36: "Verifica que no existen canales privados entre adultos y menores ni grupos con familias fuera del control del centro; la AEPD los desaconseja.",
  q37: "Profundiza en la pregunta sobre ciberacoso: no basta con tener protocolo; debe resolver los supuestos digitales que identifica la guía de la AEPD.",
  q38: "Comprueba que la información del alumno no llega a quien un juez ha apartado de él.",
  q39: "Comprueba que el Coordinador/a de Bienestar y el Delegado de Protección de Datos colaboran en la gestión de casos: uno protege al menor y el otro asesora sobre cómo tratar y comunicar sus datos.",
  q40: "Comprueba que las imágenes del alumnado no quedan en dispositivos personales, fuera del control del centro.",
  q41: "Verifica que la videovigilancia no sustituye a la vigilancia por personas ni invade la intimidad del alumnado. Si el centro no tiene cámaras, el control se da por cumplido.",
  q42: "Comprueba que las herramientas de detección del acoso no exponen datos sensibles del alumnado.",
  q43: "Verifica que la IA se usa con herramientas autorizadas por el responsable, sin datos del alumnado en servicios abiertos.",
  q44: "Comprueba que quien cuida del alumno conoce lo imprescindible de su salud, y nadie más.",
};

// Responsable del cumplimiento de cada obligación (quién RINDE CUENTAS de que el
// control esté implantado). NO es lo mismo que quién contesta la pregunta en la
// entrevista. Formato: responsable principal (con apoyo opcional entre paréntesis),
// coherente con el mapa de actores y con los responsables de los riesgos.
const QUESTION_RESPONSIBLE = {
  q1: "Titularidad (con Dirección)",
  q2: "Titularidad (con Dirección)",
  q3: "Titularidad (con Coordinador/a de Bienestar)",
  q4: "Coordinador/a de Bienestar (con Dirección)",
  q5: "Titularidad (con RR. HH.)",
  q6: "Coordinador/a de Bienestar (con Jefatura de estudios)",
  q7: "Coordinador/a de Bienestar (con responsable TIC)",
  q8: "Dirección (con Coordinador/a de Bienestar)",
  q9: "RR. HH. (con Titularidad)",
  q10: "Administración (con RR. HH.)",
  q11: "Dirección (con Coordinador/a de Bienestar)",
  q12: "Coordinador/a de Bienestar (con Dirección)",
  q13: "Secretaría (con Dirección)",
  q14: "Coordinador/a de Bienestar (con Dirección)",
  q15: "Jefatura de estudios",
  q16: "Dirección (con responsable de actividades)",
  q17: "Secretaría (con la empresa de transporte)",
  q18: "Secretaría (con el servicio de comedor)",
  q19: "DPD (con Coordinador/a de Bienestar)",
  q20: "DPD (con Dirección)",
  q21: "Titularidad (con DPD)",
  q22: "Dirección (con Coordinador/a de Bienestar)",
  q23: "Titularidad (con auditoría interna)",
  q24: "Titularidad (con Dirección)",
  q25: "Titularidad",
  q26: "Dirección",
  q27: "Dirección (con Jefatura de estudios)",
  q28: "Coordinador/a de Bienestar (con Dirección)",
  q29: "Coordinador/a de Bienestar (con Jefatura de estudios)",
  q30: "Titularidad (con Dirección)",
  q31: "Dirección (con Jefatura de estudios)",
  q32: "Dirección (con Jefatura de estudios)",
  q33: "Coordinador/a de Bienestar (con Dirección)",
  q34: "Coordinador/a de Bienestar (con DPD)",
  q35: "Dirección (con Secretaría)",
  q36: "Titularidad (con Dirección)",
  q37: "Coordinador/a de Bienestar (con DPD)",
  q38: "Secretaría (con Dirección)",
  q39: "Coordinador/a de Bienestar (con DPD)",
  q40: "Dirección (con Jefatura de estudios)",
  q41: "Titularidad (con DPD)",
  q42: "Coordinador/a de Bienestar (con Jefatura de estudios)",
  q43: "Titularidad (con DPD)",
  q44: "Secretaría (con Jefatura de estudios)",
};

// Referencia normativa PRECISA de cada pregunta, con el artículo cuando es
// razonablemente seguro. Una misma norma se cita por artículos distintos según
// la pregunta. Los puntos que dependen de desarrollo reglamentario o de la CCAA
// se marcan «a verificar»: la numeración del capítulo educativo de la LOPIVI y
// los protocolos autonómicos deben confirmarse en su redacción vigente.
const QUESTION_NORMS = {
  q1: "LOPIVI (LO 8/2021), art. 35 (designación del Coordinador/a de Bienestar y Protección).",
  q2: "LOPIVI (LO 8/2021), art. 35 (perfil y formación del Coordinador/a de Bienestar).",
  q3: "LOPIVI (LO 8/2021), capítulo educativo — entornos seguros (arts. 30 y ss., numeración a verificar).",
  q4: "LOPIVI (LO 8/2021), protocolos de actuación frente a la violencia (artículo a verificar); protocolos autonómicos.",
  q5: "LOPIVI (LO 8/2021), código de conducta y entornos seguros (artículo a verificar).",
  q6: "LOE (LO 2/2006), art. 124 (plan de convivencia); protocolo autonómico de acoso escolar.",
  q7: "Convenio de Budapest (ciberdelincuencia); protocolo autonómico de ciberacoso.",
  q8: "LOPIVI (LO 8/2021), arts. 15-16 (deber de comunicación); Directiva 2011/93/UE; Convenio de Lanzarote.",
  q9: "LOPIVI (LO 8/2021), art. 57 (certificación negativa del Registro Central de Delincuentes Sexuales); Guía AEPD de protección de datos en el ámbito educativo (nov. 2026), apdo. XI.",
  q10: "LOPIVI (LO 8/2021), art. 57; Directiva 2011/93/UE, art. 10 (comprobación de antecedentes); Guía AEPD de protección de datos en el ámbito educativo (nov. 2026), apdo. XI (profesorado en prácticas).",
  q11: "LOPIVI (LO 8/2021), arts. 13, 15-16 (canal y deber de comunicación).",
  q12: "LOPIVI (LO 8/2021), arts. 15-16; LOPJM (LO 1/1996), art. 13 (deber de comunicación).",
  q13: "Ley 40/2015, arts. 32 y ss. (trazabilidad de actuaciones); RGPD (UE 2016/679), art. 30 (registro de actividades).",
  q14: "LOPIVI (LO 8/2021), formación del personal en protección a la infancia (artículo a verificar).",
  q15: "Código Civil, arts. 1902-1903 (deber de vigilancia y custodia).",
  q16: "Código Civil, arts. 1902-1903; normativa autonómica de actividades y salidas.",
  q17: "Normativa autonómica de transporte escolar (condiciones de acompañamiento y seguridad).",
  q18: "Normativa autonómica de comedores escolares; seguridad alimentaria (sistema APPCC); RGPD, art. 9.2 (datos de salud); Guía AEPD de protección de datos en el ámbito educativo (nov. 2026), apdo. V.",
  q19: "RGPD (UE 2016/679), arts. 38 y 39 (funciones del Delegado de Protección de Datos); Guía AEPD de protección de datos en el ámbito educativo (nov. 2026), apdos. II.J y II.K.",
  q20: "RGPD (UE 2016/679), art. 5.1.f (confidencialidad e integridad); LOPDGDD, deber de confidencialidad.",
  q21: "LOPDGDD (LO 3/2018), art. 34.1.b (designación obligatoria en centros docentes) y art. 34.3 (comunicación en diez días); RGPD (UE 2016/679), arts. 37-39; Guía AEPD de protección de datos en el ámbito educativo (nov. 2026), apdo. II.J.",
  q22: "LOPJM (LO 1/1996), art. 13; LOPIVI (LO 8/2021); LO 1/2004 (coordinación y derivación).",
  q23: "Buena práctica de gestión (UNE-ISO 37301, auditoría interna); sin norma sancionadora directa.",
  q24: "Buena práctica de gestión (plan de crisis y comunicación); sin norma específica.",
  q25: "LOPIVI (LO 8/2021), obligaciones de la titularidad — dotación de medios (artículo a verificar).",
  q26: "LOPIVI (LO 8/2021), supervisión y diligencia debida de la dirección (artículo a verificar).",
  q27: "LOE (LO 2/2006), art. 124 (plan de convivencia).",
  q28: "LO 1/2004 (violencia de género); LOPIVI (LO 8/2021).",
  q29: "Protocolos autonómicos vigentes (acoso, ciberacoso, maltrato) de la Consejería de Educación.",
  q30: "Directriz Básica de Autoprotección (Orden INT/1068/2026), Anexo I, apdo. 2.D (centros docentes obligados) y apdo. 2.6 (revisión y adaptación de planes); Ley 17/2015 del Sistema Nacional de Protección Civil (régimen sancionador); normativa autonómica.",
  q31: "Directriz Básica de Autoprotección (Orden INT/1068/2026), apdo. 2.5.2 (simulacro al menos una vez al año, evaluando sus resultados); Ley 31/1995 (PRL), art. 20 (medidas de emergencia).",
  q32: "Ley 31/1995 (PRL), art. 20 (medidas de emergencia); Directriz Básica de Autoprotección (Orden INT/1068/2026), apdo. 2.2.3.k (formación en actuaciones para personas de alta vulnerabilidad) y Anexo V.",
  q33: "LOPIVI (LO 8/2021), art. 35.2.j (comunicación a la autoridad de protección de datos); Guía AEPD de protección de datos en el ámbito educativo (nov. 2026), apdo. II.K y anexo II (Canal prioritario).",
  q34: "LOPJM (LO 1/1996), art. 13; LOPIVI (LO 8/2021), arts. 15-16; RGPD, art. 6.1.c; LOPDGDD, art. 8.1; LO 7/2021, art. 7; Guía AEPD de protección de datos en el ámbito educativo (nov. 2026), apdo. VII.",
  q35: "LOPDGDD (LO 3/2018), arts. 7 y 92; RGPD, arts. 6.1.a y 7; Guía AEPD de protección de datos en el ámbito educativo (nov. 2026), apdos. VI y VIII.",
  q36: "RGPD, art. 5.1.f (confidencialidad); LOPIVI (LO 8/2021), entornos seguros (artículo a verificar); Guía AEPD de protección de datos en el ámbito educativo (nov. 2026), apdo. VIII.",
  q37: "LOPIVI (LO 8/2021), art. 34 (protocolos de actuación); Reglamento (UE) 2024/1689 de Inteligencia Artificial, art. 5, modificado por el Reglamento (UE) 2026/1744; Guía AEPD de protección de datos en el ámbito educativo (nov. 2026), apdo. VIII.",
  q38: "Código Civil, art. 156 (patria potestad; a verificar); LO 1/2004, art. 63 (protección de datos de las víctimas); Guía AEPD de protección de datos en el ámbito educativo (nov. 2026), apdo. VII.",
  q39: "LOPIVI (LO 8/2021), art. 35; RGPD, art. 39 (funciones del Delegado de Protección de Datos); Guía AEPD de protección de datos en el ámbito educativo (nov. 2026), apdo. II.K.",
  q40: "RGPD, arts. 5.1.f y 32 (confidencialidad y seguridad); Guía AEPD de protección de datos en el ámbito educativo (nov. 2026), apdo. VI.",
  q41: "LOPDGDD (LO 3/2018), art. 22 (videovigilancia) y art. 89 (control laboral); Guía AEPD de protección de datos en el ámbito educativo (nov. 2026), apdo. VI.",
  q42: "RGPD, arts. 5.1.c y 9 (minimización y categorías especiales); Guía AEPD de protección de datos en el ámbito educativo (nov. 2026), apdo. V.",
  q43: "RGPD, arts. 22 y 28; Reglamento (UE) 2024/1689 de Inteligencia Artificial, arts. 5 y 26 y anexo III.3; Guía AEPD de protección de datos en el ámbito educativo (nov. 2026), apdo. VIII.",
  q44: "RGPD, art. 9.2 (datos de salud); LOE, disposición adicional 23.ª; Guía AEPD de protección de datos en el ámbito educativo (nov. 2026), apdos. V y VII.",
};

// Devuelve la ficha completa de una pregunta: número, texto, propósito,
// responsable, riesgos asociados (código y título), la referencia normativa
// precisa (con artículo) y las normas asociadas (id y etiqueta, para chips).
function questionMeta(qid) {
  const q = QUESTIONS.find((x) => x.id === qid);
  if (!q) return null;
  return {
    id: q.id,
    q: q.q,
    purpose: QUESTION_HELP[qid] || "",
    responsible: QUESTION_RESPONSIBLE[qid] || "",
    norms: QUESTION_NORMS[qid] || ((q.laws || []).map((id) => lawLabel(id)).join(", ") || "Buena práctica de gestión (sin norma específica)"),
    risks: (q.risks || []).map((code) => { const r = RISKS.find((x) => x.code === code); return { code, title: r ? r.title : code }; }),
    laws: (q.laws || []).map((id) => ({ id, label: lawLabel(id) })),
  };
}

const ANSWER_VALUE = { si: 1, parcial: 0.5, no: 0, ns: 0.15 };
const ANSWER_LABEL = { si: "Sí", parcial: "Parcial", no: "No", ns: "No sé" };
const bandOf = (level) => (level <= 4 ? "low" : level <= 10 ? "med" : level <= 15 ? "high" : "crit");
const BAND_LABEL = { low: "Bajo", med: "Medio", high: "Alto", crit: "Crítico" };
// ---------------------------------------------------------------------
// Ponderación de respuestas (peso base por rol + excepciones por pregunta).
// La probabilidad de cada riesgo se calcula como MEDIA PONDERADA de las
// respuestas: cada respuesta pesa según el rol de quien la da y, si procede,
// según un reparto específico para esa pregunta. Predeterminado razonado:
// se da algo más de peso a quien vive el control en el día a día, porque su
// conocimiento refleja la implantación real. El consultor puede ajustar estos
// pesos por modelo desde la aplicación.
//
// Un solo nivel: para CADA pregunta, un reparto de influencia expresado en %
// que suman 100 entre los roles que la contestan. El predeterminado incorpora la
// tendencia "front-line pesa más" pregunta a pregunta. El consultor puede
// personalizar el reparto de cualquier pregunta desde la aplicación; lo que no
// personaliza usa este reparto por defecto. (Los números se normalizan igual
// aunque no sumen exactamente 100.)
const DEFAULT_WEIGHTS = {
  questions: {
    q1: { titularidad: 50, direccion: 50 },
    q2: { titularidad: 48, coordinador: 52 },
    q3: { titularidad: 50, direccion: 50 },
    q4: { profesorado: 50, coordinador: 30, direccion: 20 },   // protocolos difundidos e implantados
    q5: { nodocente: 36, titularidad: 32, direccion: 32 },
    q6: { jefatura: 55, coordinador: 45 },                     // protocolo de violencia/acoso operativo
    q7: { coordinador: 48, profesorado: 52 },
    q8: { direccion: 48, coordinador: 52 },
    q9: { titularidad: 48, nodocente: 52 },
    q10: { direccion: 48, nodocente: 52 },
    q11: { profesorado: 50, coordinador: 30, direccion: 20 },  // canal accesible y difundido
    q12: { profesorado: 55, nodocente: 45 },                   // conocer el deber de comunicar
    q13: { coordinador: 35, nodocente: 34, direccion: 31 },
    q14: { direccion: 48, coordinador: 52 },
    q15: { profesorado: 55, jefatura: 45 },                    // ratios y vigilancia diaria
    q16: { direccion: 50, jefatura: 50 },
    q17: { nodocente: 100 },
    q18: { nodocente: 100 },
    q19: { coordinador: 50, dpd: 50 },                         // revisión del DPD (en públicos, suele contestar el coordinador)
    q20: { dpd: 50, direccion: 50 },
    q21: { titularidad: 50, dpd: 50 },
    q22: { direccion: 48, coordinador: 52 },
    q23: { titularidad: 50, direccion: 50 },
    q24: { titularidad: 50, direccion: 50 },
    q25: { titularidad: 100 },
    q26: { direccion: 100 },
    q27: { direccion: 50, jefatura: 50 },
    q28: { direccion: 48, coordinador: 52 },
    q29: { coordinador: 55, jefatura: 45 },                    // protocolos autonómicos aplicados
    q30: { titularidad: 50, direccion: 50 },
    q31: { profesorado: 45, jefatura: 35, direccion: 20 },     // simulacros realizados
    q32: { profesorado: 50, nodocente: 50 },                   // funciones en emergencia
    q33: { coordinador: 50, dpd: 25, direccion: 25 },          // difusión ilícita: AEPD y Canal prioritario
    q34: { coordinador: 40, nodocente: 35, direccion: 25 },    // comunicación de datos a autoridades
    q35: { profesorado: 40, nodocente: 35, direccion: 25 },    // autorizaciones de imagen
    q36: { profesorado: 50, nodocente: 30, direccion: 20 },    // canales de comunicación del centro
    q37: { profesorado: 40, coordinador: 35, jefatura: 25 },   // protocolo digital
    q38: { nodocente: 50, profesorado: 50 },                   // resoluciones judiciales sobre progenitores
    q39: { coordinador: 50, dpd: 25, direccion: 25 },          // colaboración coordinador–DPD
    q40: { profesorado: 50, nodocente: 30, jefatura: 20 },     // imágenes solo con dispositivos del centro
    q41: { nodocente: 40, dpd: 30, direccion: 30 },            // videovigilancia
    q42: { profesorado: 40, coordinador: 35, jefatura: 25 },   // sociogramas y encuestas
    q43: { profesorado: 50, dpd: 25, titularidad: 25 },        // norma de uso de IA
    q44: { profesorado: 40, nodocente: 35, jefatura: 25 },     // datos de salud
  },
};

// Fusiona el reparto personalizado del modelo sobre los repartos por defecto:
// una pregunta usa el reparto del consultor si lo tiene; si no, el predeterminado.
function resolveWeights(weights) {
  const uq = (weights && typeof weights === "object" && weights.questions && typeof weights.questions === "object") ? weights.questions : {};
  return { questions: Object.assign({}, DEFAULT_WEIGHTS.questions, uq) };
}

function effectiveWeight(qid, role, W) {
  const qov = W && W.questions && W.questions[qid];
  if (qov && qov[role] != null && isFinite(qov[role])) return Math.max(0, qov[role]);
  return 1; // sin reparto definido para ese rol → peso neutro
}

// Reparto de influencia de una pregunta: cómo se distribuye el 100% entre los
// roles que la contestan (q.roles), según el reparto efectivo. La cuota de cada
// rol es peso ÷ Σpesos, de modo que las cuotas SIEMPRE suman 100%. Devuelve
// [{ role, label, weight, share }] ordenado de mayor a menor influencia.
function questionInfluence(qid, weights) {
  const W = resolveWeights(weights);
  const q = QUESTIONS.find((x) => x.id === qid);
  if (!q) return [];
  const rows = q.roles.map((role) => ({ role, label: roleLabel(role), weight: effectiveWeight(qid, role, W) }));
  const tot = rows.reduce((s, r) => s + r.weight, 0) || 1;
  rows.forEach((r) => { r.share = r.weight / tot; });
  return rows.sort((a, b) => b.share - a.share);
}

const validPI = (v) => (Number.isInteger(v) && v >= 1 && v <= 5 ? v : null);

// Acepta el centro en cualquiera de sus formatos (app, backend o motor) y
// devuelve la evaluación de autoprotección (Directriz Básica, Orden
// INT/1068/2026), o null si no hay datos del centro.
function autoproteccionFromCenter(center) {
  if (!center) return null;
  // Se recalcula siempre que haya datos brutos: una evaluación guardada con el
  // criterio antiguo (RD 393/2007) no debe reutilizarse.
  const cached = center.autoproteccion || center.rd393;
  if (cached && cached.norma === DBA_NORMA_ID) return cached;
  const pick = (...vals) => { for (const v of vals) if (v !== undefined && v !== null && v !== "") return v; return null; };
  return autoproteccionAssessment({
    num_students: pick(center.num_students, center.alumnos),
    num_teaching_staff: pick(center.num_teaching_staff, center.docentes),
    num_non_teaching_staff: pick(center.num_non_teaching_staff, center.noDocentes),
    num_other_people: pick(center.num_other_people, center.otras),
    num_students_0_6: pick(center.num_students_0_6, center.alumnos0a6),
    num_non_self_evacuable: pick(center.num_non_self_evacuable, center.noAutoevacuables),
    height_ge_28m: pick(center.height_ge_28m, center.alturaGe28m, center.altura28) || false,
    special_evacuation: pick(center.special_evacuation, center.evacuacionEspecial, center.evacEspecial) || false,
  });
}
// Nombre antiguo, mantenido para no romper docgen.js, routes.js ni App.jsx.
const rd393FromCenter = autoproteccionFromCenter;

function computeRisks(interviews, overrides = {}, center = null, weights = null) {
  overrides = overrides && typeof overrides === "object" ? overrides : {};
  // Config de pesos: reparto por pregunta del modelo fusionado sobre el predeterminado.
  const W = resolveWeights(weights);
  // Si el centro está obligado a Plan de Autoprotección (Directriz Básica de
  // Autoprotección, Anexo I, 2.D.1), el impacto del riesgo R24 sube a Muy alto
  // (5): pasa de buena práctica a obligación legal directa y sancionable
  // (régimen sancionador de la Ley 17/2015).
  const rd393 = autoproteccionFromCenter(center);
  return RISKS.map((risk) => {
    const qs = QUESTIONS.filter((q) => q.risks.includes(risk.code));
    const answers = [];
    const discrepancies = [];
    qs.forEach((q) => {
      const perQ = [];
      interviews.forEach((iv) => {
        const a = iv.answers[q.id];
        if (a) { answers.push(a); if (iv.role !== CONSULTANT_ROLE) perQ.push({ role: iv.role, val: ANSWER_VALUE[a], raw: a }); }
      });
      if (perQ.length >= 2) {
        const vals = perQ.map((x) => x.val);
        if (Math.max(...vals) - Math.min(...vals) >= 0.5) discrepancies.push({ q: q.q, detail: perQ });
      }
    });
    const nsCount = answers.filter((a) => a === "ns").length;
    const missingQs = qs.filter((q) => interviews.some((iv) => ["no", "parcial", "ns"].includes(iv.answers[q.id])));
    const missing = missingQs.map((q) => q.q);                                   // preguntas (compat.)
    const actions = missingQs.map((q) => QUESTION_ACTIONS[q.id] || q.q);         // acciones correctoras
    // Probabilidad sugerida = media PONDERADA de las respuestas (peso por rol y
    // por pregunta, ver DEFAULT_WEIGHTS / config del modelo).
    let probSuggested = null, control = null;
    if (answers.length) {
      let num = 0, den = 0;
      qs.forEach((q) => {
        interviews.forEach((iv) => {
          const a = iv.answers[q.id];
          if (!a) return;
          const w = effectiveWeight(q.id, iv.role, W);
          num += ANSWER_VALUE[a] * w;
          den += w;
        });
      });
      control = den > 0 ? num / den : null;
      if (control != null) probSuggested = Math.min(5, Math.max(1, Math.round(5 - control * 4)));
    }
    const impactSuggested = (risk.code === "R24" && rd393 && rd393.applies) ? 5 : risk.impact;
    const ov = overrides[risk.code] || null;
    const ovProb = ov ? validPI(ov.prob) : null;
    const ovImpact = ov ? validPI(ov.impact) : null;
    const overriddenFields = [];
    if (ovProb != null) overriddenFields.push("prob");
    if (ovImpact != null) overriddenFields.push("impact");
    const overridden = overriddenFields.length > 0;
    const prob = ovProb != null ? ovProb : probSuggested;
    const impact = ovImpact != null ? ovImpact : impactSuggested;
    const common = { ...risk, impact, prob, probSuggested, impactSuggested, overridden, overriddenFields, control, nsCount, missing, actions, discrepancies };
    if (prob != null && impact != null) {
      const level = prob * impact;
      return { ...common, status: "rated", level, band: bandOf(level) };
    }
    return { ...common, status: "unrated", level: null, band: null };
  });
}

function computeCoverage(interviews) {
  return LAW_CATALOG.map((law) => {
    if (law.transversal) return { ...law, covered: interviews.length > 0 };
    const covered = QUESTIONS.some((q) => q.laws.includes(law.id) && interviews.some((iv) => iv.answers[q.id]));
    return { ...law, covered };
  });
}

// ---------------------------------------------------------------------------
// AUTOPROTECCIÓN — Directriz Básica de Planificación de Protección Civil de
// autoprotección (Orden INT/1068/2026, BOE 10/10/2026, efectos 11/10/2026).
// Sustituye al RD 393/2007, que dejó de aplicarse con su publicación.
//
// Centros de uso docente (Anexo I, apartado 2.D):
//  · D.1 — obligados: centros a los que asistan 50 o más personas que no
//    pueden ser evacuadas por sus propios medios (incluidas personas con
//    discapacidad física, psíquica, cognitiva o sensorial).
//  · D.2 — cualquier otro centro docente cuya actividad pueda generar
//    emergencias de protección civil: requiere valoración de riesgos.
//  · Por debajo del umbral, deben realizarse en todo caso los protocolos de
//    evacuación y/o emergencia.
//  · Para centros docentes ya NO hay umbral de ocupación total ni de altura.
//  · Las CCAA pueden fijar umbrales más restrictivos.
//  · Anexo V: los niños de hasta 6 años son personas de alta vulnerabilidad.
//  · Planes existentes: adaptación en un plazo máximo de 4 años (apdo. 2.6.3).
//
// CRITERIO FORENTIA 360 (decisión de metodología, no literal de la norma):
// todo el alumnado de 0 a 6 años cuenta como "no autoevacuable" a efectos del
// umbral D.1, porque el Anexo V lo considera de alta vulnerabilidad.
// Personas no autoevacuables = alumnado de 0 a 6 años (num_students_0_6)
//   + otras personas no autoevacuables mayores de 6 años o adultas, p. ej. con
//     discapacidad (num_non_self_evacuable). Para no contar dos veces, este
//     segundo dato NO debe incluir alumnado de 0 a 6 años.
// ---------------------------------------------------------------------------
const DBA_NORMA_ID = "dba-2026";
const DBA_NORMA_LABEL = "Directriz Básica de Autoprotección (Orden INT/1068/2026)";
const DBA_D1_THRESHOLD = 50;

function autoproteccionAssessment(center) {
  center = center || {};
  const n = (v) => { const x = Number(v); return Number.isFinite(x) && x >= 0 ? x : 0; };
  const optN = (v) => {
    if (v === undefined || v === null || v === "") return null;
    const x = Number(v);
    return Number.isFinite(x) && x >= 0 ? Math.floor(x) : null;
  };
  const occupancy = n(center.num_students) + n(center.num_teaching_staff)
    + n(center.num_non_teaching_staff) + n(center.num_other_people);
  const students0to6 = optN(center.num_students_0_6);
  const otherNonSelfEvacuable = optN(center.num_non_self_evacuable);
  const nonSelfEvacuable = (students0to6 === null && otherNonSelfEvacuable === null)
    ? null : (students0to6 || 0) + (otherNonSelfEvacuable || 0);
  const breakdown = [];
  if (students0to6) breakdown.push(`${students0to6} alumno/a(s) de 0 a 6 años`);
  if (otherNonSelfEvacuable) breakdown.push(`${otherNonSelfEvacuable} otra(s) persona(s) no autoevacuable(s)`);
  const detail = breakdown.length ? ` (${breakdown.join(" + ")})` : "";
  const bySpecial = !!center.special_evacuation;
  const heightDeclared = !!center.height_ge_28m;
  const byD1 = nonSelfEvacuable !== null && nonSelfEvacuable >= DBA_D1_THRESHOLD;

  const reasons = [];
  const notes = [];
  let status;
  if (byD1) {
    status = "obligado";
    reasons.push(`asisten ${nonSelfEvacuable} personas que no pueden evacuarse por sus propios medios${detail} (≥ ${DBA_D1_THRESHOLD}; Anexo I, apdo. 2.D.1)`);
  } else if (nonSelfEvacuable === null) {
    status = "dato_pendiente";
    reasons.push("falta indicar el alumnado de 0 a 6 años y las demás personas que no pueden evacuarse por sus propios medios, que son los datos que deciden la obligación (Anexo I, apdo. 2.D.1)");
    if (bySpecial) notes.push("El centro está marcado como especialmente destinado a personas que no pueden evacuarse por sus propios medios: con la nueva Directriz esto ya no basta por sí solo; hay que contar cuántas son (umbral de 50).");
  } else {
    status = "valorar";
    reasons.push(`${nonSelfEvacuable} persona(s) no autoevacuable(s)${detail}, por debajo del umbral de ${DBA_D1_THRESHOLD} del apdo. 2.D.1`);
    notes.push("Valorar si la actividad del centro puede generar emergencias de protección civil (Anexo I, apdo. 2.D.2) y si la comunidad autónoma fija umbrales más restrictivos.");
    notes.push("En todo caso deben realizarse los protocolos de evacuación y/o emergencia.");
  }
  if (heightDeclared) notes.push("La altura de evacuación (≥ 28 m) ya no es criterio de obligación para centros docentes en la nueva Directriz; se conserva como dato informativo.");
  notes.push("Criterio aplicado: todo el alumnado de 0 a 6 años se computa como no autoevacuable, por su consideración de persona de alta vulnerabilidad (Anexo V).");

  return {
    norma: DBA_NORMA_ID, normaLabel: DBA_NORMA_LABEL,
    status, applies: byD1, byD1,
    nonSelfEvacuable, students0to6, otherNonSelfEvacuable, threshold: DBA_D1_THRESHOLD,
    occupancy, bySpecial, heightDeclared,
    // Campos del criterio antiguo: se mantienen para compatibilidad y siempre a false.
    byOccupancy: false, byHeight: false,
    reasons, notes,
  };
}
// Nombre antiguo, mantenido para no romper routes.js, engine-io.js ni App.jsx.
const rd393Assessment = autoproteccionAssessment;
// Umbrales del criterio antiguo: ya no se usan en el cálculo; se exportan solo
// por compatibilidad con código que todavía los importe.
const RD393_OCCUPANCY_THRESHOLD = null;
const RD393_HEIGHT_THRESHOLD_M = null;

module.exports = {
  LAW_CATALOG, LAW_LEVELS, lawShort, lawLabel, ROLES, roleLabel, roleShort,
  RISKS, QUESTIONS, QUESTION_ACTIONS, QUESTION_HELP, QUESTION_RESPONSIBLE, QUESTION_NORMS, questionMeta, ANSWER_VALUE, ANSWER_LABEL, bandOf, BAND_LABEL,
  computeRisks, computeCoverage, CONSULTANT_ROLE,
  autoproteccionAssessment, autoproteccionFromCenter, DBA_NORMA_ID, DBA_NORMA_LABEL, DBA_D1_THRESHOLD,
  rd393Assessment, rd393FromCenter, RD393_OCCUPANCY_THRESHOLD, RD393_HEIGHT_THRESHOLD_M,
  DEFAULT_WEIGHTS, resolveWeights, effectiveWeight, questionInfluence,
};
