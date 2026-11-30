/* =========================================================
   EFIMEX | Cloud & AI — Lógica de aplicación (100% local)
   ========================================================= */
(function () {
  'use strict';

  var DATA = window.EFIMEX_DATA;
  if (!DATA) {
    return;
  }

  var prefersReducedMotion = Boolean(
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  /* Estado por empresa en la vista Demo */
  var state = {};
  Object.keys(DATA.COMPANIES).forEach(function (key) {
    state[key] = createFreshCompanyState(key);
  });

  var activeCompanyId = 'alimentos';
  var chartsReady = false;
  var barLineChart = null;
  var doughnutChart = null;
  var displayedKpis = Object.assign({}, DATA.COMPANIES[activeCompanyId].kpis);

  var isOptimizing = false;
  var optTimers = [];
  var isChatThinking = false;
  var chatTimer = null;
  var toastTimer = null;
  var kpiAnimFrame = null;
  var kpiFinishTimer = null;

  /* Referencias DOM */
  var goDemoButtons = Array.prototype.slice.call(document.querySelectorAll('.js-go-demo'));

  /* Simulador DOM */
  var simForm = document.getElementById('simForm');
  var gastoInput = document.getElementById('gasto');
  var gastoHelp = document.getElementById('gastoHelp');
  var gastoError = document.getElementById('gastoError');
  var mermaInput = document.getElementById('merma');
  var mermaRange = document.getElementById('mermaRange');
  var mermaBadge = document.getElementById('mermaBadge');
  var mermaError = document.getElementById('mermaError');
  var simPlaceholder = document.getElementById('simPlaceholder');
  var simResultsBody = document.getElementById('simResultsBody');
  var resPerdidaMensual = document.getElementById('resPerdidaMensual');
  var resPerdidaAnual = document.getElementById('resPerdidaAnual');
  var resAhorroAnual = document.getElementById('resAhorroAnual');
  var resMermaResidual = document.getElementById('resMermaResidual');
  var barLabelActual = document.getElementById('barLabelActual');
  var barLabelResidual = document.getElementById('barLabelResidual');
  var resPlanChip = document.getElementById('resPlanChip');
  var resPlanNombre = document.getElementById('resPlanNombre');
  var resRoi = document.getElementById('resRoi');
  var resPayback = document.getElementById('resPayback');
  var resExplain = document.getElementById('resExplain');
  var simResultados = document.getElementById('simResultados');
  var simPendingNote = document.getElementById('simPendingNote');
  var btnVerPlan = document.getElementById('btnVerPlan');
  var lastRecommendedPlanId = null;
  var hasCalculatedOnce = false;
  var simHighlightTimer = null;

  /* Demo DOM */
  var empresaSelect = document.getElementById('empresa');
  var syncClock = document.getElementById('syncClock');
  var btnResetDemo = document.getElementById('btnResetDemo');
  var chartCompanyTag = document.getElementById('chartCompanyTag');
  var copilotCompanyName = document.getElementById('copilotCompanyName');

  var kpiMermaEl = document.getElementById('kpiMerma');
  var kpiAhorroEl = document.getElementById('kpiAhorro');
  var kpiEficienciaEl = document.getElementById('kpiEficiencia');
  var kpiRoiEl = document.getElementById('kpiRoi');

  var badgeMerma = document.getElementById('badgeMerma');
  var badgeAhorro = document.getElementById('badgeAhorro');
  var badgeEficiencia = document.getElementById('badgeEficiencia');
  var badgeRoi = document.getElementById('badgeRoi');

  var btnOptimize = document.getElementById('btnOptimize');
  var optProgressPanel = document.getElementById('optProgressPanel');
  var optStatusText = document.getElementById('optStatusText');
  var optPercentText = document.getElementById('optPercentText');
  var optProgressBar = document.getElementById('optProgressBar');
  var optStepsList = document.getElementById('optSteps');

  var insightsGrid = document.getElementById('insightsGrid');
  var chatHistory = document.getElementById('chatHistory');
  var chatForm = document.getElementById('chatForm');
  var chatInput = document.getElementById('chatInput');
  var chatSend = document.getElementById('chatSend');
  var quickQuestionButtons = Array.prototype.slice.call(document.querySelectorAll('.chip-btn'));
  var toastEl = document.getElementById('toast');

  function createFreshCompanyState(companyId) {
    return {
      kpis: Object.assign({}, DATA.COMPANIES[companyId].kpis),
      runs: 0,
      applied: {}
    };
  }

  /* ===================== UTILIDADES ===================== */
  var mxnFormatter = new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
    maximumFractionDigits: 0
  });

  function formatMXN(value) {
    return mxnFormatter.format(Math.round(value)) + ' MXN';
  }

  function formatEfficiency(val) {
    var rounded = Number(val.toFixed(1));
    return (Number.isInteger(rounded) ? Math.round(rounded) : rounded.toFixed(1)) + '%';
  }

  function formatRoi(val) {
    return Number(val.toFixed(2)) + 'x';
  }

  function normalizeText(text) {
    return String(text || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
  }

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('is-visible');
    if (toastTimer) {
      clearTimeout(toastTimer);
    }
    toastTimer = setTimeout(function () {
      toastEl.classList.remove('is-visible');
    }, 3200);
  }

  function clearPendingTimers() {
    optTimers.forEach(function (id) {
      clearTimeout(id);
    });
    optTimers = [];
    isOptimizing = false;

    if (chatTimer) {
      clearTimeout(chatTimer);
      chatTimer = null;
    }
    if (kpiAnimFrame) {
      cancelAnimationFrame(kpiAnimFrame);
      kpiAnimFrame = null;
    }
    if (kpiFinishTimer) {
      clearTimeout(kpiFinishTimer);
      kpiFinishTimer = null;
    }
    isChatThinking = false;
    setChatDisabled(false);
  }

  /* ===================== NAVEGACIÓN SUAVE (UNA SOLA PÁGINA) ===================== */
  function scrollToSection(id) {
    var el = document.getElementById(id);
    if (!el) return;
    el.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
    if (window.history && window.history.replaceState) {
      window.history.replaceState(null, '', '#' + id);
    }
  }

  document.addEventListener('click', function (event) {
    var link = event.target && event.target.closest ? event.target.closest('a[href^="#"]') : null;
    if (!link) return;
    var href = link.getAttribute('href');
    if (!href || href.length <= 1) return;
    var targetId = href.slice(1);
    if (!document.getElementById(targetId)) return;
    event.preventDefault();
    scrollToSection(targetId);
  });

  goDemoButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      scrollToSection('demo-ia');
    });
  });

  /* ===================== VISTA 1: CALCULADORA INTUITIVA DE MERMAS ===================== */
  function updateGastoHelp() {
    if (!gastoInput || !gastoHelp) return;
    var val = Number(gastoInput.value);
    if (!isNaN(val) && val > 0) {
      gastoHelp.textContent = '= ' + formatMXN(val) + ' al mes';
    } else {
      gastoHelp.textContent = 'Ingresa un monto en pesos mexicanos';
    }
  }

  function markInputsChanged() {
    if (!hasCalculatedOnce) return;
    if (simResultsBody) simResultsBody.hidden = true;
    if (simPlaceholder) simPlaceholder.hidden = false;
    if (simResultados) simResultados.classList.remove('is-updated');
    highlightRecommendedPlan(null);

    if (simPendingNote && gastoInput && mermaInput) {
      var gasto = parseFloat(gastoInput.value);
      var merma = parseFloat(mermaInput.value);
      if (!isNaN(gasto) && gasto > 0 && !isNaN(merma)) {
        simPendingNote.textContent =
          'Tus datos cambiaron (' + formatMXN(gasto) + ' · ' + merma +
          ' % de merma). Presiona «Calcular impacto» para actualizar el resultado.';
      } else {
        simPendingNote.textContent =
          'Tus datos cambiaron. Presiona «Calcular impacto» para ver el nuevo cálculo.';
      }
      simPendingNote.hidden = false;
    }
  }

  function syncMermaDisplay(val) {
    if (mermaBadge) {
      mermaBadge.textContent = val + ' %';
    }
  }

  if (gastoInput) {
    gastoInput.addEventListener('input', function () {
      updateGastoHelp();
      if (gastoError) gastoError.hidden = true;
      gastoInput.classList.remove('has-error');
      markInputsChanged();
    });
  }

  if (mermaInput && mermaRange) {
    mermaInput.addEventListener('input', function () {
      var val = parseFloat(mermaInput.value);
      if (!isNaN(val)) {
        mermaRange.value = String(Math.min(60, Math.max(0.5, val)));
        syncMermaDisplay(val);
      }
      if (mermaError) mermaError.hidden = true;
      mermaInput.classList.remove('has-error');
      markInputsChanged();
    });

    mermaRange.addEventListener('input', function () {
      mermaInput.value = mermaRange.value;
      syncMermaDisplay(mermaRange.value);
      if (mermaError) mermaError.hidden = true;
      mermaInput.classList.remove('has-error');
      markInputsChanged();
    });
  }

  function highlightRecommendedPlan(planId) {
    lastRecommendedPlanId = planId;
    var cards = document.querySelectorAll('.price-card');
    cards.forEach(function (card) {
      var isMatch = Boolean(planId) && card.getAttribute('data-plan') === planId;
      card.classList.toggle('is-recommended', isMatch);
      var badge = card.querySelector('.plan-recommended-badge');
      if (badge) {
        badge.hidden = !isMatch;
      }
    });
  }

  function calculateSimulation() {
    if (!gastoInput || !mermaInput) return;

    var gasto = parseFloat(gastoInput.value);
    var merma = parseFloat(mermaInput.value);
    var valid = true;

    if (isNaN(gasto) || gasto < 10000 || gasto > 100000000) {
      if (gastoError) {
        gastoError.textContent = 'Ingresa un gasto mensual entre $10,000 y $100,000,000 MXN.';
        gastoError.hidden = false;
      }
      gastoInput.classList.add('has-error');
      valid = false;
    } else {
      if (gastoError) gastoError.hidden = true;
      gastoInput.classList.remove('has-error');
    }

    if (isNaN(merma) || merma < 0.5 || merma > 60) {
      if (mermaError) {
        mermaError.textContent = 'Ingresa un porcentaje de merma entre 0.5 % y 60 %.';
        mermaError.hidden = false;
      }
      mermaInput.classList.add('has-error');
      valid = false;
    } else {
      if (mermaError) mermaError.hidden = true;
      mermaInput.classList.remove('has-error');
    }

    if (!valid) return;

    var perdidaMensual = gasto * (merma / 100);
    var perdidaAnual = perdidaMensual * 12;
    var ahorroAnual = perdidaAnual * DATA.SAVING_RATE;
    var perdidaResidual = perdidaAnual - ahorroAnual;
    var mermaResidual = merma * (1 - DATA.SAVING_RATE);

    var planKey = 'deluxe';
    if (perdidaAnual < 300000) {
      planKey = 'diagnostico';
    } else if (perdidaAnual <= 1500000) {
      planKey = 'premium';
    }

    var plan = DATA.PLANS[planKey];
    var roi = ahorroAnual / plan.costoAnual;
    var paybackMonths = plan.costoAnual / (ahorroAnual / 12);

    hasCalculatedOnce = true;
    if (simPendingNote) simPendingNote.hidden = true;
    if (simPlaceholder) simPlaceholder.hidden = true;
    if (simResultsBody) simResultsBody.hidden = false;

    if (resPerdidaMensual) resPerdidaMensual.textContent = formatMXN(perdidaMensual);
    if (resPerdidaAnual) resPerdidaAnual.textContent = formatMXN(perdidaAnual);
    if (resAhorroAnual) resAhorroAnual.textContent = formatMXN(ahorroAnual);
    if (resMermaResidual) resMermaResidual.textContent = mermaResidual.toFixed(1) + ' %';
    if (barLabelActual) barLabelActual.textContent = formatMXN(perdidaAnual);
    if (barLabelResidual) barLabelResidual.textContent = formatMXN(perdidaResidual);
    if (resPlanChip) resPlanChip.textContent = 'Recomendado: ' + plan.nombre;
    if (resPlanNombre) resPlanNombre.textContent = plan.nombre;
    if (resRoi) resRoi.textContent = roi.toFixed(1) + 'x';
    if (resPayback) resPayback.textContent = paybackMonths.toFixed(1) + ' meses';
    if (resExplain) {
      resExplain.textContent =
        'Cómo se calcula: ' + formatMXN(gasto) + ' × ' + merma + '% = ' +
        formatMXN(perdidaMensual) + ' perdidos cada mes (' + formatMXN(perdidaAnual) +
        ' al año). Reduciendo el 65 % recuperas ' + formatMXN(ahorroAnual) + ' al año.';
    }

    highlightRecommendedPlan(planKey);

    if (simResultados) {
      simResultados.classList.add('is-updated');
      if (simHighlightTimer) {
        clearTimeout(simHighlightTimer);
      }
      simHighlightTimer = setTimeout(function () {
        simResultados.classList.remove('is-updated');
      }, 900);

      if (window.innerWidth <= 900) {
        simResultados.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'nearest' });
      }
    }
  }

  if (simForm) {
    simForm.addEventListener('submit', function (event) {
      event.preventDefault();
      calculateSimulation();
    });
  }

  if (btnVerPlan) {
    btnVerPlan.addEventListener('click', function () {
      var targetId = lastRecommendedPlanId ? 'card-' + lastRecommendedPlanId : 'planes';
      var targetEl = document.getElementById(targetId) || document.getElementById('planes');
      if (targetEl) {
        targetEl.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'center' });
      }
    });
  }

  /* ===================== VISTA 2: RELOJ EN VIVO ===================== */
  function updateClock() {
    if (!syncClock) return;
    var now = new Date();
    syncClock.textContent = now.toLocaleTimeString('es-MX', {
      hour12: false,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  }
  updateClock();
  setInterval(updateClock, 1000);

  /* ===================== VISTA 2: GRÁFICAS CHART.JS ===================== */
  function showChartFallback(containerId) {
    var wrap = document.getElementById(containerId);
    if (!wrap) return;
    wrap.textContent = '';
    var msg = document.createElement('div');
    msg.className = 'chart-fallback';
    msg.textContent = 'Gráfica no disponible: falta vendor/chart.umd.js';
    wrap.appendChild(msg);
  }

  function buildChartDatasets(companyId) {
    var comp = DATA.COMPANIES[companyId];
    var st = state[companyId];

    var labels = comp.meses.slice();
    var antes = comp.antes.slice();
    var despues = comp.despues.slice();
    var metaArr = labels.map(function () { return comp.meta; });

    if (st.runs > 0) {
      var sumAntes = comp.antes.reduce(function (acc, n) { return acc + n; }, 0);
      var avgAntes = Number((sumAntes / comp.antes.length).toFixed(1));
      var projDespues = Number((comp.antes[5] * (1 - st.kpis.merma / 100)).toFixed(1));
      labels.push('Dic · Proyección IA');
      antes.push(avgAntes);
      despues.push(projDespues);
      metaArr.push(comp.meta);
    }

    var causasLabels = comp.causas.labels.slice();
    var causasValues = comp.causas.values.slice();
    if (st.runs > 0) {
      var extraPorRun = [8, 13, 16];
      var extraVal = extraPorRun[Math.min(st.runs - 1, extraPorRun.length - 1)];
      causasLabels.push('Ajustes IA (pedidos)');
      causasValues.push(extraVal);
    }

    return {
      labels: labels,
      antes: antes,
      despues: despues,
      metaArr: metaArr,
      causasLabels: causasLabels,
      causasValues: causasValues
    };
  }

  function initCharts() {
    if (!window.Chart) {
      showChartFallback('wrapAntesDespues');
      showChartFallback('wrapCausas');
      chartsReady = false;
      return;
    }

    var ChartLib = window.Chart;
    ChartLib.defaults.color = '#E2E8F0';
    ChartLib.defaults.font.family = '"Segoe UI", system-ui, -apple-system, Roboto, Arial, sans-serif';

    var animDuration = prefersReducedMotion ? 0 : 600;
    var ds = buildChartDatasets(activeCompanyId);

    var ctxBar = document.getElementById('chartAntesDespues');
    var ctxDonut = document.getElementById('chartCausas');
    if (!ctxBar || !ctxDonut) return;

    barLineChart = new ChartLib(ctxBar, {
      type: 'bar',
      data: {
        labels: ds.labels,
        datasets: [
          {
            label: 'Antes de EFIMEX (%)',
            data: ds.antes,
            backgroundColor: '#F97316',
            borderRadius: 6,
            order: 2
          },
          {
            label: 'Después de EFIMEX (%)',
            data: ds.despues,
            backgroundColor: '#10B981',
            borderRadius: 6,
            order: 2
          },
          {
            label: 'Meta operativa (%)',
            type: 'line',
            data: ds.metaArr,
            borderColor: '#60A5FA',
            backgroundColor: '#60A5FA',
            borderWidth: 2,
            borderDash: [6, 6],
            pointRadius: 3,
            tension: 0.2,
            order: 1
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: { duration: animDuration },
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              color: '#E2E8F0',
              boxWidth: 14,
              padding: 16
            }
          },
          tooltip: {
            backgroundColor: '#0B132B',
            titleColor: '#FFFFFF',
            bodyColor: '#E2E8F0',
            borderColor: 'rgba(255,255,255,0.2)',
            borderWidth: 1,
            callbacks: {
              label: function (ctx) {
                return ctx.dataset.label + ': ' + ctx.parsed.y + '% de merma';
              }
            }
          }
        },
        scales: {
          x: {
            grid: { color: 'rgba(255, 255, 255, 0.08)' },
            ticks: { color: '#E2E8F0' }
          },
          y: {
            beginAtZero: true,
            grid: { color: 'rgba(255, 255, 255, 0.10)' },
            ticks: {
              color: '#E2E8F0',
              callback: function (value) {
                return value + '%';
              }
            }
          }
        }
      }
    });

    doughnutChart = new ChartLib(ctxDonut, {
      type: 'doughnut',
      data: {
        labels: ds.causasLabels,
        datasets: [
          {
            data: ds.causasValues,
            backgroundColor: ['#10B981', '#F97316', '#60A5FA', '#FBBF24', '#A78BFA', '#F472B6'],
            borderColor: '#1C2541',
            borderWidth: 2
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '62%',
        animation: { duration: animDuration },
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              color: '#E2E8F0',
              boxWidth: 12,
              padding: 12
            }
          },
          tooltip: {
            backgroundColor: '#0B132B',
            titleColor: '#FFFFFF',
            bodyColor: '#E2E8F0',
            borderColor: 'rgba(255,255,255,0.2)',
            borderWidth: 1,
            callbacks: {
              label: function (ctx) {
                return ctx.label + ': ' + ctx.parsed + ' %';
              }
            }
          }
        }
      }
    });

    chartsReady = true;
  }

  function updateChartsData() {
    if (!chartsReady || !barLineChart || !doughnutChart) return;
    var ds = buildChartDatasets(activeCompanyId);

    barLineChart.data.labels = ds.labels;
    barLineChart.data.datasets[0].data = ds.antes;
    barLineChart.data.datasets[1].data = ds.despues;
    barLineChart.data.datasets[2].data = ds.metaArr;
    barLineChart.update();

    doughnutChart.data.labels = ds.causasLabels;
    doughnutChart.data.datasets[0].data = ds.causasValues;
    doughnutChart.update();
  }

  /* ===================== VISTA 2: KPIs ===================== */
  function setKpiTexts(kpis) {
    if (kpiMermaEl) kpiMermaEl.textContent = '-' + kpis.merma.toFixed(1) + '%';
    if (kpiAhorroEl) kpiAhorroEl.textContent = formatMXN(kpis.ahorro);
    if (kpiEficienciaEl) kpiEficienciaEl.textContent = formatEfficiency(kpis.eficiencia);
    if (kpiRoiEl) kpiRoiEl.textContent = formatRoi(kpis.roi);
  }

  function updateKpiBadges() {
    var base = DATA.COMPANIES[activeCompanyId].kpis;
    var curr = state[activeCompanyId].kpis;
    var hasRuns = state[activeCompanyId].runs > 0;

    if (!hasRuns) {
      [badgeMerma, badgeAhorro, badgeEficiencia, badgeRoi].forEach(function (el) {
        if (el) el.hidden = true;
      });
      return;
    }

    var dMerma = curr.merma - base.merma;
    var dAhorro = curr.ahorro - base.ahorro;
    var dEfic = curr.eficiencia - base.eficiencia;
    var dRoi = curr.roi - base.roi;

    if (badgeMerma) {
      badgeMerma.textContent = '+' + dMerma.toFixed(1) + ' pts';
      badgeMerma.hidden = false;
    }
    if (badgeAhorro) {
      badgeAhorro.textContent = '+' + formatMXN(dAhorro);
      badgeAhorro.hidden = false;
    }
    if (badgeEficiencia) {
      badgeEficiencia.textContent = '+' + dEfic.toFixed(1) + '%';
      badgeEficiencia.hidden = false;
    }
    if (badgeRoi) {
      badgeRoi.textContent = '+' + Number(dRoi.toFixed(2)) + 'x';
      badgeRoi.hidden = false;
    }
  }

  function renderKpis(animate) {
    var target = state[activeCompanyId].kpis;
    updateKpiBadges();

    if (kpiAnimFrame) {
      cancelAnimationFrame(kpiAnimFrame);
      kpiAnimFrame = null;
    }
    if (kpiFinishTimer) {
      clearTimeout(kpiFinishTimer);
      kpiFinishTimer = null;
    }

    if (!animate || prefersReducedMotion) {
      displayedKpis = Object.assign({}, target);
      setKpiTexts(target);
      return;
    }

    var start = Object.assign({}, displayedKpis);
    var duration = 700;
    var startTime = null;

    function finalizeKpis() {
      if (kpiAnimFrame) {
        cancelAnimationFrame(kpiAnimFrame);
        kpiAnimFrame = null;
      }
      if (kpiFinishTimer) {
        clearTimeout(kpiFinishTimer);
        kpiFinishTimer = null;
      }
      displayedKpis = Object.assign({}, target);
      setKpiTexts(target);
    }

    function step(timestamp) {
      if (!startTime) startTime = timestamp;
      var progress = Math.min((timestamp - startTime) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3);

      var current = {
        merma: start.merma + (target.merma - start.merma) * eased,
        ahorro: start.ahorro + (target.ahorro - start.ahorro) * eased,
        eficiencia: start.eficiencia + (target.eficiencia - start.eficiencia) * eased,
        roi: start.roi + (target.roi - start.roi) * eased
      };

      displayedKpis = current;
      setKpiTexts(current);

      if (progress < 1) {
        kpiAnimFrame = requestAnimationFrame(step);
      } else {
        finalizeKpis();
      }
    }

    kpiAnimFrame = requestAnimationFrame(step);
    kpiFinishTimer = setTimeout(finalizeKpis, duration + 50);
  }

  /* ===================== VISTA 2: INSIGHTS IA ===================== */
  function renderInsights() {
    if (!insightsGrid) return;
    var comp = DATA.COMPANIES[activeCompanyId];
    var st = state[activeCompanyId];
    insightsGrid.textContent = '';

    comp.insights.forEach(function (insight) {
      var card = document.createElement('article');
      card.className = 'card insight-card type-' + insight.tipo;

      var top = document.createElement('div');
      top.className = 'insight-top';

      var badge = document.createElement('span');
      var badgeTone = insight.tipo === 'prediccion'
        ? 'badge-emerald'
        : insight.tipo === 'anomalia'
          ? 'badge-orange'
          : 'badge-blue';
      badge.className = 'badge ' + badgeTone;
      badge.textContent = insight.etiqueta;

      var conf = document.createElement('span');
      conf.className = 'insight-confidence';
      conf.textContent = 'Confianza ' + insight.confianza;

      top.appendChild(badge);
      top.appendChild(conf);

      var title = document.createElement('h3');
      title.className = 'insight-title';
      title.textContent = insight.titulo;

      var body = document.createElement('p');
      body.className = 'insight-body';
      body.textContent = insight.texto;

      var btn = document.createElement('button');
      btn.type = 'button';
      var isApplied = Boolean(st.applied[insight.id]);
      btn.className = 'btn btn-ghost insight-btn' + (isApplied ? ' is-applied' : '');
      btn.textContent = isApplied ? '✓ Aplicada' : 'Aplicar recomendación';
      btn.disabled = isApplied;

      btn.addEventListener('click', function () {
        st.applied[insight.id] = true;
        btn.textContent = '✓ Aplicada';
        btn.classList.add('is-applied');
        btn.disabled = true;
        showToast('Recomendación aplicada: ' + insight.titulo);
      });

      card.appendChild(top);
      card.appendChild(title);
      card.appendChild(body);
      card.appendChild(btn);

      insightsGrid.appendChild(card);
    });
  }

  /* ===================== VISTA 2: OPTIMIZACIÓN IA ===================== */
  function syncOptimizeButtonState() {
    if (!btnOptimize) return;
    var st = state[activeCompanyId];
    if (st.runs >= 3) {
      btnOptimize.disabled = true;
      btnOptimize.textContent = '✓ Inventario en punto óptimo';
    } else {
      btnOptimize.disabled = false;
      btnOptimize.textContent = '⚡ Ejecutar Optimización IA';
    }
  }

  function resetOptimizeProgressUI() {
    if (optProgressPanel) optProgressPanel.hidden = true;
    if (optProgressBar) optProgressBar.style.width = '0%';
    if (optPercentText) optPercentText.textContent = '0 %';
    if (optStatusText) optStatusText.textContent = 'Iniciando calibración...';
    if (optStepsList) optStepsList.textContent = '';
  }

  function runOptimization() {
    var st = state[activeCompanyId];
    var comp = DATA.COMPANIES[activeCompanyId];
    if (isOptimizing || st.runs >= 3) return;

    isOptimizing = true;
    if (btnOptimize) {
      btnOptimize.disabled = true;
      btnOptimize.textContent = 'Ajustando inventarios...';
    }

    var steps = [
      'Leyendo inventario de ' + comp.almacenes + ' almacenes…',
      'Analizando patrones de consumo con Inteligencia Artificial…',
      'Calculando existencias mínimas y fechas de compra…',
      'Aplicando ajustes y actualizando gráficas…'
    ];

    if (optProgressPanel) optProgressPanel.hidden = false;
    if (optProgressBar) optProgressBar.style.width = '0%';
    if (optPercentText) optPercentText.textContent = '0 %';
    if (optStatusText) optStatusText.textContent = steps[0];

    var stepEls = [];
    if (optStepsList) {
      optStepsList.textContent = '';
      steps.forEach(function (label) {
        var li = document.createElement('li');
        li.textContent = '○ ' + label;
        optStepsList.appendChild(li);
        stepEls.push(li);
      });
    }

    var stepInterval = 800;
    steps.forEach(function (label, idx) {
      var timerId = setTimeout(function () {
        var pct = Math.round(((idx + 1) / steps.length) * 100);
        if (optProgressBar) optProgressBar.style.width = pct + '%';
        if (optPercentText) optPercentText.textContent = pct + ' %';
        if (optStatusText) optStatusText.textContent = label;
        if (stepEls[idx]) {
          stepEls[idx].textContent = '✓ ' + label;
          stepEls[idx].classList.add('is-done');
        }

        if (idx === steps.length - 1) {
          finishOptimizationRun();
        }
      }, stepInterval * (idx + 1));

      optTimers.push(timerId);
    });
  }

  function finishOptimizationRun() {
    var st = state[activeCompanyId];
    var runIdx = st.runs;

    var mermaDeltas = [6.2, 3.4, 1.6];
    var ahorroRates = [0.14, 0.07, 0.03];
    var eficDeltas = [2.5, 1.5, 0.8];
    var roiDeltas = [0.6, 0.3, 0.15];

    st.kpis.merma = Number((st.kpis.merma + mermaDeltas[runIdx]).toFixed(1));
    st.kpis.ahorro = Math.round(st.kpis.ahorro * (1 + ahorroRates[runIdx]));
    st.kpis.eficiencia = Math.min(99, Number((st.kpis.eficiencia + eficDeltas[runIdx]).toFixed(1)));
    st.kpis.roi = Number((st.kpis.roi + roiDeltas[runIdx]).toFixed(2));
    st.runs += 1;

    isOptimizing = false;
    renderKpis(true);
    updateChartsData();
    syncOptimizeButtonState();
    showToast('Optimización completada: ahorro trimestral ahora ' + formatMXN(st.kpis.ahorro));
  }

  if (btnOptimize) {
    btnOptimize.addEventListener('click', runOptimization);
  }

  /* ===================== VISTA 2: ASISTENTE INTELIGENTE EFIMEX ===================== */
  function setChatDisabled(disabled) {
    if (chatInput) chatInput.disabled = disabled;
    if (chatSend) chatSend.disabled = disabled;
    quickQuestionButtons.forEach(function (btn) {
      btn.disabled = disabled;
    });
  }

  function scrollChatBottom() {
    if (chatHistory) {
      chatHistory.scrollTop = chatHistory.scrollHeight;
    }
  }

  function resetChatForCompany() {
    if (!chatHistory) return;
    var comp = DATA.COMPANIES[activeCompanyId];
    chatHistory.textContent = '';

    var msg = document.createElement('div');
    msg.className = 'chat-msg chat-msg-ai';

    var intro = document.createElement('p');
    intro.className = 'chat-ai-title';
    intro.textContent = 'Asistente Inteligente EFIMEX · ' + comp.nombre;

    var desc = document.createElement('p');
    desc.style.margin = '0';
    desc.textContent =
      'Conectado a los registros de ' + comp.ubicacion +
      ' (' + comp.almacenes + ' almacenes · ' + comp.insumos.join(', ') +
      '). Elige una pregunta rápida o escribe tu consulta.';

    msg.appendChild(intro);
    msg.appendChild(desc);
    chatHistory.appendChild(msg);
  }

  function resolveCopilotAnswer(questionText) {
    var comp = DATA.COMPANIES[activeCompanyId];
    var norm = normalizeText(questionText);

    if (/(sobrestock|exceso|inventario|stock)/.test(norm)) {
      return comp.copilot.sobrestock;
    }
    if (/(fuga|perdida|pierde|merma|capital|dinero)/.test(norm)) {
      return comp.copilot.fuga;
    }
    if (/(kaizen|plan|semana|mejora)/.test(norm)) {
      return comp.copilot.kaizen;
    }

    return {
      analisis: 'Estoy conectado en tiempo real a los datos de ' + comp.nombre + ' (' + comp.giro + ').',
      titulo: 'Puedo ayudarte con tres análisis rápidos',
      pasos: [
        'Cómo reducir el exceso de inventario y liberar dinero detenido en bodega.',
        'Dónde se está perdiendo más dinero hoy y cómo frenarlo en 30 días.',
        'Cómo armar un plan de mejora semanal (lunes a viernes) con tu equipo.'
      ],
      impacto: 'Sugerencia: toca una de las 3 preguntas rápidas o pregunta por exceso de inventario, pérdidas o plan semanal.'
    };
  }

  function buildAiResponseNode(answer) {
    var wrap = document.createElement('div');
    wrap.className = 'chat-msg chat-msg-ai';

    var analisis = document.createElement('p');
    analisis.className = 'chat-ai-analisis';
    analisis.textContent = answer.analisis;

    var title = document.createElement('p');
    title.className = 'chat-ai-title';
    title.textContent = answer.titulo;

    var list = document.createElement('ol');
    list.className = 'chat-ai-steps';
    answer.pasos.forEach(function (stepText) {
      var li = document.createElement('li');
      li.textContent = stepText;
      list.appendChild(li);
    });

    var impact = document.createElement('p');
    impact.className = 'chat-ai-impact';
    impact.textContent = answer.impacto;

    wrap.appendChild(analisis);
    wrap.appendChild(title);
    wrap.appendChild(list);
    wrap.appendChild(impact);
    return wrap;
  }

  function sendChatQuestion(rawText, fromForm) {
    var text = String(rawText || '').trim();
    if (!text || isChatThinking || !chatHistory) return;

    var comp = DATA.COMPANIES[activeCompanyId];

    var userBubble = document.createElement('div');
    userBubble.className = 'chat-msg chat-msg-user';
    userBubble.textContent = text;
    chatHistory.appendChild(userBubble);

    var typingBubble = document.createElement('div');
    typingBubble.className = 'chat-msg chat-msg-ai';
    var typingRow = document.createElement('div');
    typingRow.className = 'typing-row';

    var typingLabel = document.createElement('span');
    typingLabel.textContent = 'Analizando datos de ' + comp.nombre + '…';

    var dots = document.createElement('span');
    dots.className = 'typing-dots';
    dots.setAttribute('aria-hidden', 'true');
    for (var i = 0; i < 3; i++) {
      dots.appendChild(document.createElement('span'));
    }

    typingRow.appendChild(typingLabel);
    typingRow.appendChild(dots);
    typingBubble.appendChild(typingRow);
    chatHistory.appendChild(typingBubble);

    scrollChatBottom();
    isChatThinking = true;
    setChatDisabled(true);

    chatTimer = setTimeout(function () {
      var answer = resolveCopilotAnswer(text);
      var responseNode = buildAiResponseNode(answer);
      if (typingBubble.parentNode === chatHistory) {
        chatHistory.replaceChild(responseNode, typingBubble);
      } else {
        chatHistory.appendChild(responseNode);
      }
      isChatThinking = false;
      setChatDisabled(false);
      scrollChatBottom();
      if (fromForm && chatInput) {
        chatInput.focus();
      }
    }, 1200);
  }

  quickQuestionButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      sendChatQuestion(btn.getAttribute('data-question'), false);
    });
  });

  if (chatForm) {
    chatForm.addEventListener('submit', function (event) {
      event.preventDefault();
      if (!chatInput) return;
      var value = chatInput.value.trim();
      if (!value || isChatThinking) return;
      chatInput.value = '';
      sendChatQuestion(value, true);
    });
  }

  /* ===================== VISTA 2: RENDER GENERAL Y RESET ===================== */
  function renderDemoCompany(animateKpis) {
    var comp = DATA.COMPANIES[activeCompanyId];
    if (chartCompanyTag) chartCompanyTag.textContent = comp.nombre;
    if (copilotCompanyName) copilotCompanyName.textContent = comp.nombre;

    renderKpis(animateKpis);
    renderInsights();
    syncOptimizeButtonState();
    if (state[activeCompanyId].runs === 0) {
      resetOptimizeProgressUI();
    }
    resetChatForCompany();
    if (chartsReady) {
      updateChartsData();
    }
  }

  if (empresaSelect) {
    empresaSelect.addEventListener('change', function () {
      var selected = empresaSelect.value;
      if (!DATA.COMPANIES[selected]) return;
      clearPendingTimers();
      activeCompanyId = selected;
      renderDemoCompany(true);
    });
  }

  if (btnResetDemo) {
    btnResetDemo.addEventListener('click', function () {
      clearPendingTimers();
      state[activeCompanyId] = createFreshCompanyState(activeCompanyId);
      displayedKpis = Object.assign({}, state[activeCompanyId].kpis);
      resetOptimizeProgressUI();
      renderDemoCompany(false);
      showToast('Demo restablecida para ' + DATA.COMPANIES[activeCompanyId].nombre);
    });
  }

  /* ===================== INICIALIZACIÓN ===================== */
  updateGastoHelp();
  syncMermaDisplay(mermaInput ? mermaInput.value : 12);

  initCharts();
  renderDemoCompany(false);

  if (window.location.hash === '#demo-ia' || window.location.hash === '#demo') {
    setTimeout(function () {
      scrollToSection('demo-ia');
    }, 150);
  }
})();
