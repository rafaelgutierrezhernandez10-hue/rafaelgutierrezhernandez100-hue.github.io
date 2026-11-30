/* =========================================================
   EFIMEX | Panel de control e IA — Datos de simulación y planes
   Edita los precios en PLANS o los datos de COMPANIES aquí.
   ========================================================= */

window.EFIMEX_DATA = {
  SAVING_RATE: 0.65,

  /* Precios referenciales de ejemplo (editables) */
  PLANS: {
    diagnostico: {
      id: 'diagnostico',
      nombre: 'Plan Diagnóstico',
      precioLabel: '$500 MXN por 2 semanas',
      costoAnual: 500
    },
    premium: {
      id: 'premium',
      nombre: 'Plan Premium',
      precioLabel: '$1,099 MXN /mes',
      costoAnual: 13188
    },
    deluxe: {
      id: 'deluxe',
      nombre: 'Plan Deluxe',
      precioLabel: '$1,699 MXN /mes',
      costoAnual: 20388
    }
  },

  COMPANIES: {
    alimentos: {
      id: 'alimentos',
      nombre: 'Alimentos del Norte S.A.',
      giro: 'Alimentos y distribución',
      ubicacion: 'Monterrey, N.L.',
      almacenes: 3,
      insumos: ['Materia prima', 'Empaques y etiquetas', 'Insumos operativos', 'Material de embalaje'],
      kpis: {
        merma: 42.5,
        ahorro: 184500,
        eficiencia: 94,
        roi: 3.8
      },
      meses: ['Jun 2026', 'Jul 2026', 'Ago 2026', 'Sep 2026', 'Oct 2026', 'Nov 2026'],
      antes: [12.4, 12.1, 12.8, 12.3, 12.6, 12.2],
      despues: [12.0, 10.1, 8.6, 7.9, 7.3, 7.0],
      meta: 7.5,
      causas: {
        labels: [
          'Exceso de producción',
          'Productos caducados',
          'Errores de inventario',
          'Daño en manejo',
          'Errores de conteo'
        ],
        values: [28, 24, 19, 16, 13]
      },
      insights: [
        {
          id: 'ali-prediccion',
          tipo: 'prediccion',
          etiqueta: 'Predicción IA',
          confianza: '92 %',
          titulo: 'Aumento del 14 % en pedidos para el próximo mes',
          texto: 'Se espera un aumento del 14 % en la demanda de mercancía para el próximo mes; adelanta tus compras 6 días para evitar quedarte sin material.'
        },
        {
          id: 'ali-anomalia',
          tipo: 'anomalia',
          etiqueta: 'Alerta de consumo inusual',
          confianza: '88 %',
          titulo: 'Consumo inusual en el turno de la tarde',
          texto: 'Se detectó un gasto 11 % mayor de materiales en el turno vespertino; conviene revisar ajustes de equipo y control de desperdicios.'
        },
        {
          id: 'ali-optimizacion',
          tipo: 'optimizacion',
          etiqueta: 'Optimización IA',
          confianza: '90 %',
          titulo: 'Exceso de inventario en empaques y bolsas',
          texto: 'Cuentas con inventario guardado para 47 días (lo ideal son 20); reduce el próximo pedido 35 % y libera $62,400 MXN.'
        }
      ],
      copilot: {
        sobrestock: {
          analisis: 'Revisé 12,480 movimientos de los últimos 90 días en los 3 almacenes de Alimentos del Norte S.A.: detecté $318,000 MXN detenidos en exceso de inventario en 3 productos clave.',
          titulo: 'Plan práctico para reducir el exceso de inventario',
          pasos: [
            'Separar los productos que se usan todos los días de los materiales que casi no tienen movimiento.',
            'Calcular la cantidad mínima recomendada en bodega según el consumo diario y lo que tarda el proveedor en entregar.',
            'Pausar compras durante 21 días en los 3 productos acumulados hasta consumir el inventario excedente.',
            'Colocar etiquetas visuales en estantes (sistema de dos cajas) para saber exactamente cuándo volver a pedir.',
            'Hacer una revisión semanal usando la regla "lo primero que entra, primero sale" para evitar caducidad.'
          ],
          impacto: 'Ahorro estimado: liberar cerca del 65 % del exceso ($206,700 MXN) en 6 semanas sin riesgo de desabasto.'
        },
        fuga: {
          analisis: 'Revisé el flujo de materiales y los registros de pérdida de los últimos 90 días en Alimentos del Norte S.A.: la mayor fuga de dinero está en el exceso de producción y merma diaria, con $41,800 MXN perdidos al mes (28 % del total).',
          titulo: 'Plan para detener la mayor fuga de dinero',
          pasos: [
            'Ajustar de inmediato los lotes diarios a los pedidos reales confirmados, dejando solo un pequeño margen de seguridad.',
            'Analizar con el equipo por qué sobra material o producto al cierre del turno de la tarde.',
            'Definir pasos claros de trabajo para evitar el gasto extra de +11 % en materiales durante el turno vespertino.',
            'Agregar verificaciones rápidas de peso y cantidad antes de iniciar cada lote para evitar errores y retrabajos.',
            'Revisar la merma diaria por turno en el panel de control con avisos automáticos si supera 7.5 %.'
          ],
          impacto: 'Ahorro estimado: recuperar hasta $29,200 MXN cada mes durante los primeros 30 días.'
        },
        kaizen: {
          analisis: 'Revisé los indicadores de Alimentos del Norte S.A. para armar un plan semanal de mejora continua enfocado en reducir desperdicios y mantener la exactitud de bodega arriba del 96 %.',
          titulo: 'Plan de mejora semanal (Lunes a Viernes)',
          pasos: [
            'Lunes — Revisión en bodega y medición inicial: verificar consumos reales y validar la merma actual de 7.0 % (Responsable: Encargado de operación).',
            'Martes — Análisis de causas: revisar por qué sube el gasto en el turno de la tarde y corregir desajustes (Responsable: Supervisión y mantenimiento).',
            'Miércoles — Orden y limpieza (5S) en almacén: acomodar mercancía, etiquetar pasillos y aplicar regla "primero en entrar, primero en salir" (Responsable: Jefe de almacén).',
            'Jueves — Reglas claras y capacitación: escribir la guía de trabajo por turno y activar el nuevo mínimo de compra en el sistema (Responsable: Supervisor de turno).',
            'Viernes — Revisión de resultados: medir el dinero ahorrado en la semana (meta >= $15,000 MXN) y definir mejoras de la siguiente semana (Responsable: Gerencia y EFIMEX).'
          ],
          impacto: 'Ahorro estimado: subir la eficiencia del almacén a 96.5 % y mantener las pérdidas debajo de la meta.'
        }
      }
    },

    plasticos: {
      id: 'plasticos',
      nombre: 'Plásticos Industriales MX',
      giro: 'Manufactura y almacén',
      ubicacion: 'Querétaro, Qro.',
      almacenes: 2,
      insumos: ['Materia prima', 'Material de empaque', 'Insumos auxiliares', 'Cajas de envío'],
      kpis: {
        merma: 37.8,
        ahorro: 231200,
        eficiencia: 91,
        roi: 4.2
      },
      meses: ['Jun 2026', 'Jul 2026', 'Ago 2026', 'Sep 2026', 'Oct 2026', 'Nov 2026'],
      antes: [10.8, 11.2, 10.9, 11.0, 11.4, 11.1],
      despues: [10.5, 9.2, 8.1, 7.5, 7.1, 6.9],
      meta: 7.0,
      causas: {
        labels: [
          'Desperdicio en operación',
          'Errores de inventario',
          'Compras en exceso',
          'Errores de conteo',
          'Daño en manejo'
        ],
        values: [31, 22, 20, 15, 12]
      },
      insights: [
        {
          id: 'pla-prediccion',
          tipo: 'prediccion',
          etiqueta: 'Predicción IA',
          confianza: '91 %',
          titulo: 'Aumento del 18 % en demanda de materia prima',
          texto: 'Se proyecta un aumento del 18 % en el consumo de materia prima para el próximo mes; ajusta tu orden de compra para evitar faltantes o retrasos.'
        },
        {
          id: 'pla-anomalia',
          tipo: 'anomalia',
          etiqueta: 'Alerta de consumo inusual',
          confianza: '87 %',
          titulo: 'Desperdicio inusual en el turno de la tarde',
          texto: 'Se detectó un consumo 9 % mayor al normal en el turno vespertino; conviene revisar calibración de equipo y control de calidad.'
        },
        {
          id: 'pla-optimizacion',
          tipo: 'optimizacion',
          etiqueta: 'Optimización IA',
          confianza: '89 %',
          titulo: 'Compras en exceso en insumos auxiliares',
          texto: 'Cuentas con inventario para 52 días en materiales de baja rotación; reduce tu siguiente compra y libera $78,900 MXN.'
        }
      ],
      copilot: {
        sobrestock: {
          analisis: 'Revisé 12,480 movimientos de los últimos 90 días en Plásticos Industriales MX: hay $402,000 MXN detenidos en exceso de inventario concentrado en 3 materiales principales.',
          titulo: 'Plan práctico para reducir el exceso de inventario',
          pasos: [
            'Clasificar los materiales entre los que se usan diario y los insumos de poco movimiento.',
            'Recalcular el inventario mínimo según el consumo diario y el tiempo de entrega del proveedor (bajar cobertura de 52 a 22 días).',
            'Frenar compras por 3 semanas en los 3 materiales con exceso y usar ese presupuesto para cubrir el aumento proyectado de +18 % en materia prima.',
            'Instalar controles visuales en bodega para pedir únicamente cuando el nivel llegue a la marca de reposición.',
            'Hacer conteos rápidos cada semana en los materiales principales para evitar compras repetidas por error.'
          ],
          impacto: 'Ahorro estimado: liberar cerca del 65 % del exceso ($261,300 MXN) en 6 semanas y asegurar el abasto.'
        },
        fuga: {
          analisis: 'Revisé las bitácoras de los últimos 90 días en Plásticos Industriales MX: la mayor fuga de dinero proviene del desperdicio en operación y errores de inventario, sumando $52,300 MXN al mes (31 % de las pérdidas).',
          titulo: 'Plan para detener la mayor fuga de dinero',
          pasos: [
            'Revisión inmediata: verificar ajustes y calibración de equipos antes de iniciar el turno de la tarde.',
            'Analizar con los operadores qué provoca el +9 % extra de desperdicio en el turno vespertino y corregirlo de raíz.',
            'Escribir una guía estándar con los pasos y ajustes correctos para cada cambio de turno o de producto.',
            'Implementar listas de verificación rápidas y pesaje de material recuperable antes de desecharlo.',
            'Activar alertas en tiempo real en el panel EFIMEX cuando el desperdicio supere el 7.0 %.'
          ],
          impacto: 'Ahorro estimado: recuperar ~$36,600 MXN mensuales estabilizando el proceso operativo.'
        },
        kaizen: {
          analisis: 'Revisé la operación de bodega y área de trabajo de Plásticos Industriales MX para diseñar un plan de mejora semanal enfocado en orden, control de mermas y conteo exacto.',
          titulo: 'Plan de mejora semanal (Lunes a Viernes)',
          pasos: [
            'Lunes — Revisión en piso y medición: comprobar desperdicio real por turno y validar la base de 6.9 % (Responsable: Jefe de operación).',
            'Martes — Análisis de causas: identificar la razón del +9 % de desgaste en el turno de la tarde (Responsable: Supervisión técnica).',
            'Miércoles — Orden y limpieza (5S) en almacén: organizar tarimas, etiquetar estantes y separar material dañado (Responsable: Jefe de almacén).',
            'Jueves — Guía estándar y compras: publicar instrucciones claras de operación y actualizar mínimos de compra en el sistema (Responsable: Líder de turno).',
            'Viernes — Revisión de ahorros: comprobar reducción semanal (meta >= $18,000 MXN/semana) y planear mejoras de la próxima semana (Responsable: Gerencia y EFIMEX).'
          ],
          impacto: 'Ahorro estimado: subir la eficiencia del almacén arriba de 93.5 % y mantener las pérdidas debajo de la meta.'
        }
      }
    }
  }
};
