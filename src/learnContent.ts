import type { Currency, PageId, ToolTab } from "./types";

export type LearnCta = {
  label: string;
  page: PageId;
  tab?: ToolTab;
  setSimCurrency?: Currency;
};

export type LearnTopic = {
  id: string;
  icon: string;
  category: string;
  toolBadge: string;
  title: string;
  summary: string;
  intro: string;
  keyPoints: { title: string; detail: string }[];
  spotlight?: {
    badge: string;
    title: string;
    body: string;
    bullets: string[];
  };
  example: { title: string; body: string };
  avoid: string[];
  practiceHint: string;
  cta: LearnCta;
  secondaryCta?: LearnCta;
};

export const LEARN_TOPICS: LearnTopic[] = [
  {
    id: "regla-50-30-20",
    icon: "🧭",
    category: "ORGANIZACIÓN",
    toolBadge: "Presupuestos · 50/30/20",
    title: "La regla 50/30/20",
    summary:
      "Una forma simple de repartir tu plata entre lo que necesitás, lo que disfrutás y lo que guardás para tu futuro.",
    intro:
      "Si alguna vez cobraste y a la semana ya no sabías en qué se te fue la plata, esta regla es tu mejor punto de partida. No hace falta ser contador ni armar un Excel gigante: la idea es separar tu plata apenas entra en tres 'bolsillos' claros para cubrir tus gastos, darte gustos sin culpa y ahorrar un poco cada mes.",
    keyPoints: [
      {
        title: "50% para lo indispensable (Necesidades)",
        detail:
          "Todo lo que sí o sí tenés que pagar para vivir y estudiar o trabajar: alquiler, comida, transporte, luz, internet, celular o apuntes.",
      },
      {
        title: "30% para disfrutar (Deseos)",
        detail:
          "Salidas con amigos, recitales, ropa, delivery, videojuegos o streaming. Ponerle un límite a esto no te quita diversión: al contrario, te deja disfrutar sabiendo que llegás tranquilo a fin de mes.",
      },
      {
        title: "20% para tu yo del futuro (Ahorro)",
        detail:
          "Plata que guardás para emergencias, un viaje, cambiar el celu, invertir o sacarte de encima una deuda. Si hoy solo podés ahorrar un 5% o 10%, arrancá igual: lo que importa es crear el hábito.",
      },
    ],
    example: {
      title: "Bajado a la vida real: ingresos de $500.000",
      body: "Si este mes juntás $500.000 (entre sueldo, beca o trabajos freelance), la guía te sugiere usar hasta $250.000 en gastos básicos, hasta $150.000 en gustos y salidas, y guardar $100.000. ¿Tus gastos básicos hoy se llevan $320.000? No pasa nada: adaptalo a un 65/25/10 y andá ajustándolo de a poco.",
    },
    avoid: [
      "Pensar 'si no llego al 20%, mejor no ahorro nada'. Ahorrar $10.000 todos los meses ya te pone adelante de la mayoría.",
      "Autoengañarte metiendo gustos como si fueran necesidades (pedir comida 4 veces por semana porque 'hay que comer' entra en deseos).",
    ],
    practiceHint:
      "Mirá automáticamente cómo se reparten tus ingresos reales hoy en el Termómetro 50/30/20 de Presupuestos.",
    cta: { label: "Abrir Termómetro 50/30/20", page: "Presupuestos" },
  },
  {
    id: "fondo-emergencia",
    icon: "🛟",
    category: "SEGURIDAD",
    toolBadge: "Objetivos de ahorro",
    title: "Fondo de emergencia",
    summary:
      "Tu colchón salvavidas para que un imprevisto no te arruine el mes ni te obligue a endeudarte.",
    intro:
      "Todos sabemos que los imprevistos llegan en el peor momento: se rompe la pantalla del celu justo cuando lo necesitás para trabajar, aparece un gasto médico inesperado o un mes te baja el laburo. Un fondo de emergencia es plata guardada SOLO para esos momentos, para que puedas resolver el problema con calma sin pedir plata prestada ni reventar la tarjeta.",
    keyPoints: [
      {
        title: "Empezá chiquito, no te abrumes",
        detail:
          "Los libros dicen juntar de 3 a 6 meses de gastos básicos, pero eso puede sonar gigante al principio. Ponete una primera meta real: juntar plata para cubrir 1 mes de tus gastos fijos (o incluso tus primeros $150.000).",
      },
      {
        title: "Tiene que estar a mano, pero no 'regalada'",
        detail:
          "Guardalo separado de la cuenta con la que pagás el kiosco todos los días, así no te tentás. Buscá opciones donde puedas sacar la plata rápido si pasa algo (como una cuenta remunerada o un fondo común de rescate inmediato) y que además te genere un rendimiento diario.",
      },
      {
        title: "Si lo usás, se vuelve a llenar",
        detail:
          "Usar el fondo ante una emergencia real NO es fracasar: ¡para eso existe! Cuando pase el susto, volvés a sumarle de a poco hasta recuperarlo.",
      },
    ],
    example: {
      title: "Tu salvavidas en acción",
      body: "Imaginá que tus gastos mínimos para vivir un mes son $280.000. Si ahorrás $35.000 por mes para tu fondo, en 8 meses ya tenés 1 mes entero de respaldo. Si se rompe tu notebook o te quedás sin un ingreso, tenés margen para reaccionar sin desesperarte.",
    },
    avoid: [
      "Confundir una 'emergencia' con una oferta increíble de zapatillas o entradas para un show.",
      "Dejar esa plata quieta abajo del colchón perdiendo valor contra la inflación si podés tenerla rindiendo con disponibilidad inmediata.",
    ],
    practiceHint:
      "Creá una meta exclusiva llamada 'Fondo de emergencia' en Ahorros y sumá aportes mes a mes.",
    cta: { label: "Crear mi fondo en Ahorros", page: "Ahorros" },
  },
  {
    id: "registrar-gastos",
    icon: "🧾",
    category: "HÁBITOS",
    toolBadge: "Movimientos · Hormiga",
    title: "Registrá tus gastos",
    summary:
      "Anotar lo que gastás —sobre todo lo chiquito— te abre los ojos sobre a dónde se va realmente tu plata.",
    intro:
      "Casi nadie se queda sin plata por un solo gasto enorme que no vio venir; la mayoría se queda sin plata por un montón de gastos chiquitos que pasan desapercibidos. Anotar lo que entra y lo que sale durante unos días es como prender la luz en una pieza oscura: de golpe entendés todo y podés decidir mejor sin sentir que 'desapareció el sueldo'.",
    keyPoints: [
      {
        title: "Tarda 10 segundos si lo hacés al toque",
        detail:
          "Apenas pagás algo con QR, tarjeta o efectivo, anotarlo en BILLE lleva menos tiempo que mandar un audio. Si esperás al domingo, te vas a olvidar la mitad.",
      },
      {
        title: "Ojo con los gastos hormiga",
        detail:
          "Un cafecito al paso, unas galletitas, un envío de delivery o una suscripción que ni usás parecen dos mangos hoy, pero juntos a fin de mes suelen sumar lo mismo que una cuota o una salida grande.",
      },
      {
        title: "No es para castigarte, es para elegir",
        detail:
          "Registrar tus gastos no significa dejar de disfrutar. Significa elegir en qué querés gastar tu plata en vez de dejar que se escape en piloto automático.",
      },
    ],
    example: {
      title: "La cuenta que sorprende siempre",
      body: "Si gastás $4.500 en kiosco o delivery tres veces por semana, en el mes son $54.000 y en el año $648.000. Con solo bajarlo a la mitad, liberás más de $300.000 al año para algo que de verdad te ilusione.",
    },
    avoid: [
      "Anotar solo los gastos grandes y dejar afuera los de $2.000 o $5.000 porque 'no hacen diferencia'.",
      "Anotar todo perfecto y después no mirar nunca el gráfico de gastos para sacar conclusiones.",
    ],
    practiceHint:
      "Cargá tus gastos diarios en Movimientos y mirá al toque cuánto suman tus gastos fijos y gastos hormiga.",
    cta: { label: "Ir a Mis movimientos", page: "Movimientos" },
    secondaryCta: { label: "Dividir gastos con amigos", page: "Herramientas", tab: "vaquita" },
  },
  {
    id: "ahorrar-objetivos",
    icon: "🎯",
    category: "PLANIFICACIÓN",
    toolBadge: "Herramientas · Simulador",
    title: "Ahorrá con objetivos",
    summary:
      "Guardar plata 'por las dudas' cuesta el doble; cuando ahorrás para algo con nombre y fecha, te motivás de verdad.",
    intro:
      "Si decís 'voy a ahorrar lo que me sobre a fin de mes', spoiler: casi nunca sobra nada. En cambio, cuando sabés exactamente para qué estás ahorrando —un viaje con amigos, la compu nueva, independizarte o tu primer vehículo— cada vez que evitás una compra impulsiva sentís que ganaste un paso hacia algo mucho mejor.",
    keyPoints: [
      {
        title: "Ahorrá primero, gastá después",
        detail:
          "El truco que más funciona: el mismo día que recibís plata, separá tu ahorro al toque. Si lo dejás para el día 28 del mes, desaparece.",
      },
      {
        title: "Partí la meta en pedacitos posibles",
        detail:
          "Ver '$900.000' asusta y te saca las ganas. Ver '$75.000 por mes durante 12 meses' (o '$18.750 por semana') lo hace concreto y alcanzable.",
      },
      {
        title: "Hacé que tu ahorro trabaje mientras esperás",
        detail:
          "Si tu meta es a varios meses, poner esa plata en una herramienta que genere intereses te ayuda a llegar antes o a que no pierda tanto poder de compra.",
      },
    ],
    example: {
      title: "De deseo vago a plan real",
      body: "En vez de decir 'algún día quiero viajar', definí: 'Viaje en verano: necesito $600.000 en 10 meses → aparto $60.000 por mes apenas cobro'. Cuando ves la barra de progreso subir cada mes, sostener el hábito se vuelve mucho más fácil.",
    },
    avoid: [
      "Mezclar la plata de tus metas con la plata de tus gastos diarios en la misma billetera.",
      "Fijarte un ahorro mensual tan apretado que no te deje vivir y termines abandonando al mes siguiente.",
    ],
    practiceHint:
      "Probá cuánto tiempo te lleva llegar a tu próxima meta en el Simulador de ahorro o creala en Ahorros.",
    cta: { label: "Probar en Simulador de ahorro", page: "Herramientas", tab: "simulador" },
    secondaryCta: { label: "Crear meta en Ahorros", page: "Ahorros" },
  },
  {
    id: "conocer-deudas",
    icon: "⚖️",
    category: "SALUD FINANCIERA",
    toolBadge: "Herramientas · Radar de cuotas",
    title: "Conocé tus deudas",
    summary:
      "Mirar tus deudas de frente sin miedo es el primer paso para ordenarlas y pagarlas sin ahogarte.",
    intro:
      "Cuando debemos plata es súper común evitar abrir el resumen o patear el problema para adelante porque da estrés. Pero ignorar una deuda solo la hace crecer por los intereses. Sentarte 15 minutos a anotar exactamente cuánto debés, a quién y cuánto te cobran de interés te devuelve el control al instante.",
    keyPoints: [
      {
        title: "Hacé la lista completa en un solo lugar",
        detail:
          "Anotá cada deuda: a quién le debés, cuánto te falta pagar, cuándo vence y qué interés te cobra. Ver el número real suele dar mucho menos miedo que imaginarlo.",
      },
      {
        title: "Elegí una estrategia para salir más rápido",
        detail:
          "Podés atacar primero la deuda más cara (la de tasa más alta, para pagar menos intereses) o la más chiquita en monto (para tacharla rápido y motivarte). Las dos sirven si sos constante.",
      },
      {
        title: "La regla del 30% para cuidarte",
        detail:
          "Como límite sano, intentá que la suma de todas tus cuotas mensuales nunca pase del 30% de lo que ganás por mes. Si supera eso, cualquier imprevisto te complica.",
      },
    ],
    example: {
      title: "Cómo liberar aire mes a mes",
      body: "Si tenés dos deudas —una de $80.000 con una tasa altísima y otra de $150.000 más barata—, pagá siempre el vencimiento de las dos y usá cualquier peso extra para liquidar primero la más cara. Cuando la terminás, esa cuota liberada pasa entera a cancelar la segunda.",
    },
    avoid: [
      "Sacar un préstamo con intereses gigantes para tapar otra deuda sin cambiar los gastos que te llevaron ahí.",
      "Dejar vencer una cuota sin avisar: los intereses por atraso se suman muy rápido.",
    ],
    practiceHint:
      "Visualizá todas tus cuotas futuras en el Radar de cuotas y ordená tus topes mensuales en Presupuestos.",
    cta: { label: "Ver mi Radar de cuotas", page: "Herramientas", tab: "radar" },
    secondaryCta: { label: "Ajustar Presupuestos", page: "Presupuestos" },
  },
  {
    id: "comparar-compras",
    icon: "🔎",
    category: "CONSUMO CONSCIENTE",
    toolBadge: "Herramientas · Contado o cuotas",
    title: "Compará antes de comprar",
    summary:
      "Frenar un segundo y comparar precios te ahorra plata todas las semanas sin resignar las cosas que te gustan.",
    intro:
      "Hoy comprar está a dos toques en el celular, y las publicidades están pensadas para apurarte con '¡últimas horas!' o '¡6 cuotas sin interés!'. Tomarte un respiro antes de pagar te protege de compras impulsivas que a la semana te arrepentís de haber hecho.",
    keyPoints: [
      {
        title: "La regla de las 24 horas",
        detail:
          "¿Viste algo que te encantó pero no es urgente? Guardalo en favoritos y esperá un día entero. Si al día siguiente seguís queriéndolo y entra en tu presupuesto, compralo tranquilo; muchas veces te vas a dar cuenta de que era solo el impulso.",
      },
      {
        title: "Ojo con las 'cuotas sin interés' mentirosas",
        detail:
          "Si un local te hace 20% o 25% de descuento por transferencia o efectivo, las cuotas no son realmente sin interés: el interés ya está escondido en el precio más alto.",
      },
      {
        title: "Medí el precio en horas de tu tiempo",
        detail:
          "Pensá cuántas horas de trabajo te cuesta esa compra. Preguntarte '¿esto vale 12 horas de mi esfuerzo?' te aclara la cabeza al instante.",
      },
    ],
    example: {
      title: "Mismo producto, dos decisiones",
      body: "Unas zapatillas salen $150.000 en 6 cuotas 'sin interés' o $120.000 por transferencia. Si ya tenés la plata ahorrada, pagar al contado te ahorra $30.000 en el acto. Si necesitás financiarlas, al menos sabés cuánto estás pagando de más.",
    },
    avoid: [
      "Comprar algo 'porque estaba barato' aunque ni lo necesitabas: gastar $40.000 en algo que no usás no es ahorrar, es perder $40.000.",
      "Quedarte solo con el valor de la cuota chica sin multiplicar por la cantidad de meses para ver el total final.",
    ],
    practiceHint:
      "Antes de comprar, verificá si conviene pagar al contado o en cuotas y cuántas horas de laburo te sale.",
    cta: { label: "Abrir ¿Contado o cuotas?", page: "Herramientas", tab: "cash" },
    secondaryCta: { label: "Traducir a Horas de trabajo", page: "Herramientas", tab: "hours" },
  },
  {
    id: "tarjetas-credito",
    icon: "💳",
    category: "CRÉDITO Y FINANCIACIÓN",
    toolBadge: "Herramientas · Control de tarjeta",
    title: "Tarjetas de crédito",
    summary:
      "Bien usada es una aliada genial para ordenarte y aprovechar cuotas reales; mal usada puede convertirse en una bola de nieve.",
    intro:
      "El error número uno cuando sacás tu primera tarjeta de crédito es sentir que tenés plata extra en el bolsillo. En realidad, la tarjeta NO es plata tuya: es plata que el banco te presta por unos días y que sí o sí tenés que devolver al mes siguiente. Si entendés tres reglas simples, la manejás vos a ella y no ella a vos.",
    keyPoints: [
      {
        title: "Cierre y vencimiento: tus dos fechas clave",
        detail:
          "El día de cierre corta la cuenta de este mes; el vencimiento es el límite para pagar. Si comprás justo el día DESPUÉS del cierre, ese gasto recién te viene en el resumen del mes siguiente (ganás hasta 40 días).",
      },
      {
        title: "Pagá siempre el TOTAL, escapale al pago mínimo",
        detail:
          "El 'pago mínimo' parece una ayuda amigable, pero es una trampa carísima: todo lo que dejás sin pagar empieza a generar intereses enormes todos los días y al mes siguiente te llega una deuda mucho más grande.",
      },
      {
        title: "Cuidado con sumar muchas 'cuotitas'",
        detail:
          "Una cuota de $15.000 no parece nada, pero diez compras en cuotas de $15.000 son $150.000 que ya tenés comprometidos antes de cobrar el mes que viene.",
      },
      {
        title: "Revisá el resumen cada mes",
        detail:
          "Chequeá que no haya suscripciones viejas, seguros que no pediste o gastos de mantenimiento que podés bonificar o evitar.",
      },
    ],
    spotlight: {
      badge: "APARTADO CLAVE · HISTORIAL CREDITICIO",
      title: "¿Qué es el historial crediticio y por qué conviene tenerlo positivo?",
      body: "Tu historial crediticio es como tu 'boletín financiero': un registro que muestra cómo cumplís con tus tarjetas, préstamos y compromisos de pago (en Argentina se refleja, por ejemplo, en la Central de Deudores del Banco Central y reportes crediticios). Cada vez que pagás en fecha, sumás confianza; si te atrasás mucho, queda registrado.",
      bullets: [
        "Te abre mejores condiciones: con buen historial, los bancos te ofrecen mejores límites, cuotas y tasas más bajas cuando de verdad necesites financiarte.",
        "Te facilita pasos grandes: pesa mucho si más adelante querés sacar un crédito hipotecario, financiar un auto o incluso presentar garantías para alquilar.",
        "Construirlo de joven es facilísimo: usá la tarjeta solo para gastos que ya ibas a hacer, pagá el 100% del resumen antes del vencimiento y no te endeudes de más.",
      ],
    },
    example: {
      title: "Qué pasa si caés en el pago mínimo",
      body: "Si tu resumen viene de $200.000 y solo pagás el mínimo de $40.000, los $160.000 que faltan se financian con tasas muy altas más impuestos. Si seguís pagando solo el mínimo varios meses, podés terminar devolviendo casi el doble por compras que ya ni recordás.",
    },
    avoid: [
      "Sacar efectivo del cajero con la tarjeta de crédito: te cobran comisiones e intereses altísimos desde el día uno.",
      "Prestar tu tarjeta a alguien más si no tenés espaldas para pagar vos ese resumen en caso de que se atrase.",
    ],
    practiceHint:
      "Controlá tus pagos al banco y simulá cuánto crece tu deuda mes a mes si no pagás a tiempo.",
    cta: { label: "Abrir Control de tarjeta", page: "Herramientas", tab: "tarjeta" },
    secondaryCta: { label: "Ver Radar de cuotas", page: "Herramientas", tab: "radar" },
  },
  {
    id: "prestamos-tasas",
    icon: "🏦",
    category: "CRÉDITO Y FINANCIACIÓN",
    toolBadge: "Herramientas · Préstamos",
    title: "Préstamos y tasas de interés",
    summary:
      "Aprendé a leer las siglas TNA, TEA y CFT en dos minutos para que nunca te vendan un préstamo más caro de lo que parece.",
    intro:
      "Hoy casi cualquier app o banco te ofrece un préstamo en 3 clics con carteles gigantes. El secreto para no caer en un mal negocio es entender qué significan las letras chiquitas de las tasas. No hace falta saber matemática avanzada: solo saber qué número mirar antes de aceptar.",
    keyPoints: [
      {
        title: "TNA (Tasa Nominal Anual): el número de vidriera",
        detail:
          "Es la tasa que suelen poner en letras grandes, pero es engañosa porque NO cuenta que los intereses se acumulan mes a mes ni suma impuestos o comisiones.",
      },
      {
        title: "TEA (Tasa Efectiva Anual): el interés real compuesto",
        detail:
          "Muestra cuánto crece realmente la deuda en un año cuando los intereses se van sumando mes a mes. Siempre es más alta que la TNA.",
      },
      {
        title: "CFT (Costo Financiero Total): el ÚNICO dato que importa para comparar",
        detail:
          "El CFT incluye TODO: la tasa, el IVA sobre intereses, comisiones, seguros y gastos administrativos. Si comparás dos préstamos, elegí mirando el CFT más bajo y el total final a devolver.",
      },
      {
        title: "La cuenta infalible antes de apretar 'Aceptar'",
        detail:
          "Multiplicá el valor de la cuota por la cantidad de meses y comparalo con la plata que recibís en mano. Ahí ves sin vueltas cuántos pesos extra vas a pagar por pedir ese dinero.",
      },
    ],
    example: {
      title: "Mirá la diferencia en la práctica",
      body: "Pedís $500.000 a devolver en 12 cuotas de $65.000. Aunque el aviso diga 'TNA 65%', si multiplicás 12 × $65.000 ves que terminás devolviendo $780.000 (son $280.000 de costo financiero). Hacer esa multiplicación simple antes de firmar te salva de sorpresas.",
    },
    avoid: [
      "Mirar solo si 'la cuota parece bajita' estirando el préstamo a 36 o 48 meses: terminás pagando muchísimo más en intereses.",
      "Sacar un préstamo para pagar gastos cotidianos (salidas, ropa o comida) que vas a volver a tener el mes que viene.",
    ],
    practiceHint:
      "Ingresá el monto y la tasa del banco en el Simulador de préstamos para ver cuota, TEA y CFT real.",
    cta: { label: "Abrir Simulador de préstamos", page: "Herramientas", tab: "prestamos" },
  },
  {
    id: "creditos-hipotecarios",
    icon: "🏠",
    category: "LARGO PLAZO",
    toolBadge: "Ahorros · Metas largo plazo",
    title: "Créditos hipotecarios",
    summary:
      "Todo lo básico que conviene saber desde joven si algún día soñás con comprar tu casa o departamento.",
    intro:
      "Tal vez hoy comprar una vivienda te suene lejano, ¡y está perfecto! Pero entender desde joven cómo funciona un crédito hipotecario te da una ventaja enorme: sabés desde temprano por qué conviene construir historial crediticio limpio y ahorrar un capital inicial antes de dar ese paso.",
    keyPoints: [
      {
        title: "El banco no te presta el 100% de la casa",
        detail:
          "En general los bancos financian entre el 70% y el 80% del valor. Eso significa que necesitás tener ahorrado el 20%–30% de anticipo MÁS un 7%–10% extra para escritura, sellos, inmobiliaria y mudanza.",
      },
      {
        title: "Tasa fija vs. créditos ajustables (UVA)",
        detail:
          "Con tasa fija sabés exactamente cuánto pagás de cuota todos los meses (aunque arranca más alta). Con créditos UVA la primera cuota es mucho más accesible, pero tanto la cuota como la deuda se actualizan siguiendo la inflación, así que dependés de que tus ingresos acompañen.",
      },
      {
        title: "La cuota tiene que dejarte vivir",
        detail:
          "Los bancos piden que la cuota no pase del 25% o 30% de tus ingresos (o los de tu pareja/familia si lo sacan juntos). Además pensá en expensas, impuestos y arreglos de la casa.",
      },
      {
        title: "Tu historial financiero importa desde hoy",
        detail:
          "Pagar tus tarjetas y servicios en fecha, tener ingresos demostrables y no quedar en veraz o mora te abre puertas cuando decidas pedir un crédito grande.",
      },
    ],
    example: {
      title: "Un número para tener en la cabeza",
      body: "Si apuntás a un departamento de USD 80.000 y el banco te financia el 75% (USD 60.000), necesitás juntar USD 20.000 de anticipo más unos USD 6.500 aproximados de gastos de escritura y operación. Saberlo con años de anticipación te permite planificarlo paso a paso.",
    },
    avoid: [
      "Poner hasta el último centavo ahorrado en el anticipo y quedarte en cero para escriturar, amueblar o cubrir una emergencia.",
      "Firmar un crédito a 20 o 30 años sin preguntar cómo se actualiza la cuota, qué seguros cobra y si podés adelantar cuotas sin multa.",
    ],
    practiceHint:
      "Empezá a planificar tu anticipo en Ahorros (en $ARS o $USD) o simulá cuotas en el Simulador de préstamos.",
    cta: { label: "Planificar ahorro previo", page: "Ahorros" },
    secondaryCta: { label: "Simular cuotas de préstamo", page: "Herramientas", tab: "prestamos" },
  },
  {
    id: "compra-dolares",
    icon: "💵",
    category: "AHORRO EN DIVISAS",
    toolBadge: "Ahorro en $USD · Simulador",
    title: "Compra de dólares y cómo ahorrarlos",
    summary:
      "Cuándo tiene sentido pasar tus ahorros a dólares, qué canales existen y cómo cuidarlos para que no pierdan valor con el tiempo.",
    intro:
      "En Argentina casi todos escuchamos desde chicos 'si te sobra algo, comprá dólares'. Ahorrar en dólares puede ser una muy buena herramienta para cuidar tu plata de la pérdida de valor en el mediano y largo plazo, pero hacerlo sin un plan —o comprar y vender apurado— te puede hacer perder plata igual. Acá tenés lo esencial en criollo.",
    keyPoints: [
      {
        title: "Elegí canales formales y transparentes",
        detail:
          "Hoy podés acceder a dólares de forma legal y simple desde tu banco o billetera regulada (como el Dólar Oficial o el Dólar MEP, que se opera en pocos clics comprando y vendiendo un bono). Evitás riesgos de efectivo en la calle o billetes en mal estado.",
      },
      {
        title: "Usalos para metas de mediano y largo plazo",
        detail:
          "Tiene mucho sentido dolarizar plata que no vas a tocar por varios meses o años (un viaje, tecnología, estudios o ahorro para vivienda). En cambio, la plata que necesitás la semana que viene conviene dejarla en pesos rindiendo para no perder por la diferencia entre precio de compra y venta.",
      },
      {
        title: "No intentes adivinar el precio exacto",
        detail:
          "Nadie sabe si mañana el dólar sube o baja. Una estrategia mucho más sana es comprar un monto fijo cada mes apenas cobrás (si entra en tu plan de ahorro): así promediás el precio en el tiempo y te sacás el estrés de mirar la cotización todo el día.",
      },
      {
        title: "El dólar quieto también pierde un poco de valor",
        detail:
          "Aunque mucho menos que el peso, el dólar también tiene inflación (alrededor del 2%–3% anual). Guardar billetes en un cajón durante muchos años te protege a medias; cuando ya tenés tu fondo de emergencia armado, podés investigar alternativas conservadoras reguladas en dólares para que ese ahorro también crezca.",
      },
    ],
    example: {
      title: "El costo oculto de comprar y vender apurado",
      body: "Si comprás US$ 100 a $1.600 ($160.000) y a los diez días los tenés que vender a $1.540 ($154.000) porque te quedaste corto para pagar el súper, perdiste $6.000 en la vuelta sin que pasara nada raro. Por eso primero cubrí tus gastos del mes y tu colchón en pesos, y recién después dolarizá lo que podés dejar quieto.",
    },
    avoid: [
      "Comprar dólares por pánico el día que todos los noticieros hablan de una suba y después venderlos a la semana para pagar la tarjeta.",
      "Dejar todos tus dólares en efectivo en casa sin ninguna medida de seguridad ni plan de para qué los estás juntando.",
    ],
    practiceHint:
      "Simulá tu plan de ahorro directamente en dólares (cotización $1.600) o creá una meta en $USD en Ahorros.",
    cta: {
      label: "Simular mi ahorro en $USD",
      page: "Herramientas",
      tab: "simulador",
      setSimCurrency: "USD",
    },
    secondaryCta: { label: "Crear meta en $USD", page: "Ahorros" },
  },
];
