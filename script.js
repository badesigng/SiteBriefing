/* =========================================================================
   1. CONSTANTES DE CONFIGURAÇÃO E CATÁLOGO DE SERVIÇOS
   ========================================================================= */

/** E-mail oficial de destino dos briefings recebidos */
const TARGET_EMAIL = "badesign.g@gmail.com";

/** 
 * URL do Web App publicado no Google Apps Script.
 * Quando preenchida, ativa o envio automático com geração de anexos .DOCX e .PDF.
 * Quando vazia, o sistema utiliza o fallback FormSubmit AJAX.
 */
const APPS_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbzzLC3eueUZ_qiw74wA2J1n1-WKMmScjHC_jF7_5FtmLFyTLg_mB6spVGNac4SaipiokQ/exec";

/** Número de WhatsApp comercial da BADESIGN no formato internacional (DDI + DDD + Número) */
const WHATSAPP_NUMBER = "5531993436579";

/** Conjunto (Set) de DDDs válidos no território brasileiro (ANATEL) para validação telefônica */
const VALID_BR_DDDS = new Set([
  "11","12","13","14","15","16","17","18","19",
  "21","22","24","27","28",
  "31","32","33","34","35","37","38",
  "41","42","43","44","45","46","47","48","49",
  "51","53","54","55",
  "61","62","63","64","65","66","67","68","69",
  "71","73","74","75","77","79",
  "81","82","83","84","85","86","87","88","89",
  "91","92","93","94","95","96","97","98","99"
]);

/** Lista predefinida de opções para o seletor de Tom de Voz na frente de Social Media */
const VOICE_TONE_OPTIONS = [
  "Profissional e próximo",
  "Técnico e direto",
  "Editorial e sofisticado",
  "Acolhedor e humano",
  "Descontraído e bem-humorado",
  "Inspirador e motivacional",
  "Jovem e dinâmico",
  "Institucional e formal",
  "Personalizado"
];

/** Catálogo das 5 frentes de serviço disponíveis na Etapa 01 */
const SERVICES = [
  {
    id: "branding",
    num: "01",
    label: "Branding",
    desc: "Posicionamento, personalidade, universo visual e diretrizes de marca."
  },
  {
    id: "social_media",
    num: "02",
    label: "Social Media",
    desc: "Estratégia de conteúdo, tom de voz, canais prioritários e presença digital."
  },
  {
    id: "video",
    num: "03",
    label: "Videomaker / Edição de vídeo",
    desc: "Captação, direção, ritmo visual, narrativa e edição audiovisual."
  },
  {
    id: "design",
    num: "04",
    label: "Design",
    desc: "Direção de arte, hierarquia da informação e comunicação visual."
  },
  {
    id: "print",
    num: "05",
    label: "Papelaria / Print Designs",
    desc: "Experiência física da marca, materiais impressos e uso no ponto de contato."
  }
];

/** 
 * Objeto central de estado da aplicação (Single Source of Truth).
 * Armazena a etapa atual, progresso desbloqueado, frentes selecionadas,
 * dados gerais do negócio e respostas detalhadas de cada frente.
 */
const state = {
  step: 1,
  maxUnlockedStep: 1,
  selectedServices: [],
  budget: "A definir na reunião",
  business: {
    model: "B2C",
    reach: "Local / BH",
    priceTier: "Intermediário"
  },
  details: {
    branding: {
      moment: "Nova marca",
      nameOrigin: "",
      futureVision: "",
      preserve: "",
      sloganInpi: "",
      sliders: {
        classicaContemporanea: 60,
        sobriaExpressiva: 50,
        minimalistaElaborada: 35,
        acessivelExclusiva: 60,
        tecnicaAfetiva: 50
      },
      keywords: "",
      antiKeywords: "",
      palettes: [],
      competitorsRefs: "",
      avoid: ""
    },
    social_media: {
      platforms: ["Instagram"],
      goal: "Autoridade e atração de clientes",
      voiceTone: "Profissional e próximo",
      voiceToneCustom: "",
      currentScenario: "Tenho logo, mas sem padrão definido",
      seasonality: "",
      cameraOpenness: "Sim, tenho abertura",
      paidTraffic: "Pretendemos investir",
      salesSupport: "Atendimento rápido no Direct / WhatsApp",
      objections: "",
      history: "",
      topics: "",
      refProfiles: ""
    },
    video: {
      materialStatus: "Gravar do zero",
      channels: ["Instagram Reels / TikTok"],
      awareness: "Ambos",
      onCamera: "",
      cta: "",
      coreMessage: "",
      moodRhythm: "Dinâmico e direto",
      locationReality: "",
      restrictions: ""
    },
    design: {
      contextChannels: "",
      singleMessage: "",
      proofs: "",
      destination: "",
      audienceKnowledge: "Ambos",
      aestheticDirection: "Minimalista e editorial",
      availableAssets: "Logotipo em vetor e textos iniciais",
      objective: "",
      restrictions: ""
    },
    print: {
      physicalContexts: [],
      tactileFeel: "Minimalista e contemporâneo",
      printShop: "Preciso de orientação na reunião",
      printPriority: "Equilíbrio entre custo e acabamento",
      durability: [],
      vectorLogo: "Sim, tenho em vetor",
      legalData: "",
      oldMaterials: ""
    }
  }
};

/* =========================================================================
   2. REFERÊNCIAS DO DOM E FUNÇÕES UTILITÁRIAS
   ========================================================================= */

const alertBar = document.getElementById("alertBar");
const alertText = document.getElementById("alertText");
const headerStepNum = document.getElementById("headerStepNum");
const btnToStep2 = document.getElementById("btnToStep2");
const darkSubmitBand = document.getElementById("darkSubmitBand");

/**
 * Sanitiza strings para prevenir injeção de HTML (XSS) ao renderizar templates.
 * @param {string} str - Texto de entrada.
 * @returns {string} Texto com caracteres especiais escapados.
 */
const escapeHtml = (str) => String(str || "")
  .replace(/&/g, "&amp;")
  .replace(/</g, "&lt;")
  .replace(/>/g, "&gt;")
  .replace(/"/g, "&quot;");

/**
 * Exibe a barra de alerta no topo com uma mensagem de erro ou aviso.
 * @param {string} msg - Mensagem a ser exibida.
 */
function showAlert(msg) {
  alertText.textContent = msg;
  alertBar.hidden = false;
  alertBar.scrollIntoView({ behavior: "smooth", block: "center" });
}

/** Oculta a barra de alerta global. */
function hideAlert() {
  alertBar.hidden = true;
}

document.getElementById("alertCloseBtn").addEventListener("click", hideAlert);

/**
 * Retorna os objetos completos das frentes de serviço selecionadas na ordem oficial.
 * @returns {Array<Object>} Lista de objetos de serviço selecionados.
 */
function getSelectedServiceObjects() {
  return SERVICES.filter(s => state.selectedServices.includes(s.id));
}

/**
 * Componente genérico para renderizar grupos de botões de seleção única ou múltipla.
 * @param {HTMLElement} container - Elemento pai onde os botões serão injetados.
 * @param {Array<string>} options - Lista de rótulos das opções.
 * @param {string|Array<string>} currentVal - Valor atual selecionado (string ou array).
 * @param {boolean} isMulti - Define se permite múltipla seleção.
 * @param {Function} onChange - Callback executado ao alterar a seleção.
 */
function renderOptionButtons(container, options, currentVal, isMulti, onChange) {
  if (!container) return;
  container.innerHTML = options.map((opt) => {
    const active = isMulti ? currentVal.includes(opt) : currentVal === opt;
    return `<button type="button" class="opt-btn ${active ? "is-active" : ""}" data-opt="${escapeHtml(opt)}">${escapeHtml(opt)}</button>`;
  }).join("");

  container.querySelectorAll(".opt-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const val = btn.dataset.opt;
      if (isMulti) {
        const next = currentVal.includes(val)
          ? currentVal.filter(x => x !== val)
          : [...currentVal, val];
        onChange(next);
      } else {
        onChange(val);
      }
    });
  });
}

/* =========================================================================
   3. VALIDAÇÃO DE CONTATO E MÁSCARAS DE ENTRADA
   ========================================================================= */

/**
 * Valida se uma string numérica corresponde a um telefone fixo ou celular brasileiro válido.
 * Verifica código DDI (55 opcional), DDD existente, quantidade de dígitos (10 ou 11) e dígito 9.
 * @param {string} value - Número digitado.
 * @returns {boolean} Verdadeiro se válido.
 */
function isValidBrazilianPhone(value) {
  const raw = String(value || "").trim();
  if (!/^\d+$/.test(raw)) return false;

  let digits = raw;
  if ((digits.length === 12 || digits.length === 13) && digits.startsWith("55")) {
    digits = digits.slice(2);
  }

  if (digits.length !== 10 && digits.length !== 11) return false;
  if (/^(\d)+$/.test(digits)) return false; // Bloqueia repetições como 11111111111

  const ddd = digits.slice(0, 2);
  if (!VALID_BR_DDDS.has(ddd)) return false;

  const subscriber = digits.slice(2);
  if (/^(\d)+$/.test(subscriber)) return false;

  if (digits.length === 11) {
    return subscriber[0] === "9" && subscriber[1] !== "0";
  }
  return /^[2-5]/.test(subscriber);
}

/**
 * Valida sintaticamente um endereço de e-mail conforme regras RFC básicas.
 * @param {string} value - E-mail digitado.
 * @returns {boolean} Verdadeiro se válido.
 */
function isValidEmail(value) {
  const email = String(value || "").trim();
  if (!email || /\s/.test(email) || email.length > 254) return false;
  const parts = email.split("@");
  if (parts.length !== 2) return false;
  const [local, domain] = parts;
  if (!local || !domain || local.length > 64) return false;
  if (local.startsWith(".") || local.endsWith(".") || local.includes("..")) return false;
  if (!/^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+$/.test(local)) return false;
  if (domain.startsWith(".") || domain.endsWith(".") || domain.includes("..")) return false;
  const labels = domain.split(".");
  if (labels.length < 2) return false;
  const tld = labels[labels.length - 1];
  if (!/^[a-zA-Z]{2,}$/.test(tld)) return false;
  return labels.every(lbl => lbl.length > 0 && lbl.length <= 63 && /^[a-zA-Z0-9-]+$/.test(lbl) && !lbl.startsWith("-") && !lbl.endsWith("-"));
}

/**
 * Aplica ou remove estado visual de erro em campos específicos.
 * @param {string} inputId - ID do elemento input.
 * @param {string} errorId - ID do span de mensagem de erro.
 * @param {string} message - Mensagem de erro (vazia para limpar).
 */
function setFieldError(inputId, errorId, message) {
  const inputEl = document.getElementById(inputId);
  const errEl = document.getElementById(errorId);
  if (!inputEl || !errEl) return;
  if (message) {
    inputEl.classList.add("is-invalid");
    errEl.textContent = message;
    errEl.hidden = false;
  } else {
    inputEl.classList.remove("is-invalid");
    errEl.textContent = "";
    errEl.hidden = true;
  }
}

/** Valida o campo WhatsApp e exibe feedback inline se inválido. */
function validateWhatsappField() {
  const inputEl = document.getElementById("clientWhatsapp");
  if (!inputEl) return true;
  const cleaned = inputEl.value.replace(/\D/g, "").slice(0, 13);
  if (inputEl.value !== cleaned) inputEl.value = cleaned;

  if (!cleaned) {
    setFieldError("clientWhatsapp", "clientWhatsappError", "Informe o número de WhatsApp (apenas números, com DDD).");
    return false;
  }
  if (!isValidBrazilianPhone(cleaned)) {
    setFieldError("clientWhatsapp", "clientWhatsappError", "Telefone inválido. Use apenas números com DDD válido (ex.: 31999999999).");
    return false;
  }
  setFieldError("clientWhatsapp", "clientWhatsappError", "");
  return true;
}

/** Valida o campo E-mail e exibe feedback inline se inválido. */
function validateEmailField() {
  const inputEl = document.getElementById("clientEmail");
  if (!inputEl) return true;
  const val = inputEl.value.trim();

  if (!val) {
    setFieldError("clientEmail", "clientEmailError", "Informe seu endereço de e-mail.");
    return false;
  }
  if (!isValidEmail(val)) {
    setFieldError("clientEmail", "clientEmailError", "E-mail inválido. Verifique o formato (ex.: nome@empresa.com.br).");
    return false;
  }
  setFieldError("clientEmail", "clientEmailError", "");
  return true;
}

/** Configura bloqueios de caracteres não numéricos no WhatsApp e listeners de validação em tempo real. */
function setupContactFieldGuards() {
  const waInput = document.getElementById("clientWhatsapp");
  const emailInput = document.getElementById("clientEmail");

  if (waInput) {
    const allowedKeys = new Set([
      "Backspace", "Delete", "Tab", "Escape", "Enter",
      "ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End"
    ]);

    waInput.addEventListener("keydown", (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || allowedKeys.has(e.key)) return;
      if (!/^[0-9]$/.test(e.key)) {
        e.preventDefault();
      }
    });

    waInput.addEventListener("beforeinput", (e) => {
      if (e.data && /\D/.test(e.data)) {
        e.preventDefault();
      }
    });

    waInput.addEventListener("paste", (e) => {
      e.preventDefault();
      const pasted = (e.clipboardData || window.clipboardData).getData("text") || "";
      const digitsOnly = pasted.replace(/\D/g, "");
      const start = waInput.selectionStart || 0;
      const end = waInput.selectionEnd || 0;
      const next = (waInput.value.slice(0, start) + digitsOnly + waInput.value.slice(end)).replace(/\D/g, "").slice(0, 13);
      waInput.value = next;
      if (waInput.classList.contains("is-invalid") || next.length >= 10) {
        validateWhatsappField();
      }
    });

    waInput.addEventListener("input", () => {
      const digitsOnly = waInput.value.replace(/\D/g, "").slice(0, 13);
      if (waInput.value !== digitsOnly) {
        waInput.value = digitsOnly;
      }
      if (waInput.classList.contains("is-invalid")) {
        validateWhatsappField();
      }
    });

    waInput.addEventListener("blur", () => {
      if (waInput.value.trim()) validateWhatsappField();
    });
  }

  if (emailInput) {
    emailInput.addEventListener("blur", () => {
      if (emailInput.value.trim()) validateEmailField();
    });

    emailInput.addEventListener("input", () => {
      if (emailInput.classList.contains("is-invalid")) {
        validateEmailField();
      }
    });
  }
}

/* =========================================================================
   4. ETAPA 01 E ETAPA 02: RENDERIZAÇÃO DE CONTROLES ESTÁTICOS
   ========================================================================= */

/** Renderiza a lista de seleção múltipla de serviços na Etapa 01 e atualiza o resumo inferior. */
function renderServiceList() {
  const listEl = document.getElementById("serviceList");
  const summaryEl = document.getElementById("selectionSummary");

  listEl.innerHTML = SERVICES.map((svc) => {
    const selected = state.selectedServices.includes(svc.id);
    return `
      <button type="button" class="service-row ${selected ? "is-selected" : ""}" data-service-id="${svc.id}" aria-pressed="${selected}">
        <span class="service-num">${svc.num}</span>
        <span>
          <span class="service-name">${svc.label}</span>
          <span class="service-desc">${svc.desc}</span>
        </span>
        <span class="service-check" aria-hidden="true"></span>
      </button>
    `;
  }).join("");

  listEl.querySelectorAll(".service-row").forEach((row) => {
    row.addEventListener("click", () => {
      const id = row.dataset.serviceId;
      if (state.selectedServices.includes(id)) {
        state.selectedServices = state.selectedServices.filter(x => x !== id);
      } else {
        state.selectedServices = [...state.selectedServices, id];
      }
      hideAlert();
      renderServiceList();
    });
  });

  const selectedObjs = getSelectedServiceObjects();
  btnToStep2.disabled = selectedObjs.length === 0;
  if (selectedObjs.length === 0) {
    summaryEl.innerHTML = "Nenhuma frente selecionada.";
  } else {
    summaryEl.innerHTML = `Frentes selecionadas (<strong>${selectedObjs.length}</strong>): ${selectedObjs.map(s => s.label).join(" · ")}`;
  }
}

/** Renderiza os seletores de modelo, faixa de preço e abrangência na Etapa 02. */
function renderStep2Options() {
  renderOptionButtons(
    document.getElementById("optBusinessModel"),
    ["B2C", "B2B", "Ambos"],
    state.business.model,
    false,
    (v) => { state.business.model = v; renderStep2Options(); }
  );

  renderOptionButtons(
    document.getElementById("optPriceTier"),
    ["Acessível", "Intermediário", "Premium"],
    state.business.priceTier,
    false,
    (v) => { state.business.priceTier = v; renderStep2Options(); }
  );

  renderOptionButtons(
    document.getElementById("optReach"),
    ["Local / BH", "Regional", "Nacional", "Internacional"],
    state.business.reach,
    false,
    (v) => { state.business.reach = v; renderStep2Options(); }
  );
}

/** Renderiza as opções de faixa de investimento na Etapa 04. */
function renderBudgetOptions() {
  renderOptionButtons(
    document.getElementById("optBudget"),
    ["Até R$ 1.500", "R$ 1.500 a R$ 3.500", "R$ 3.500 a R$ 7.000", "Acima de R$ 7.000", "A definir na reunião"],
    state.budget,
    false,
    (v) => { state.budget = v; renderBudgetOptions(); renderDocumentPreview(); }
  );
}

/* =========================================================================
   5. ETAPA 03: RENDERIZAÇÃO DINÂMICA DOS MÓDULOS POR FRENTE
   ========================================================================= */

/** Constrói a estrutura da Etapa 03 com base nas frentes escolhidas e cria atalhos se houver 2+. */
function renderStep3Modules() {
  const selected = getSelectedServiceObjects();
  const quickNav = document.getElementById("quickNavBar");
  const container = document.getElementById("dynamicModules");

  if (selected.length >= 2) {
    quickNav.hidden = false;
    quickNav.innerHTML = `
      <span class="quick-nav-title">Atalhos:</span>
      ${selected.map((s, idx) => `
        <button type="button" class="quick-nav-link" data-scroll-front="${s.id}">
          0${idx + 1}. ${s.label}
        </button>
      `).join("")}
    `;
    quickNav.querySelectorAll("[data-scroll-front]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = document.getElementById(`front_${btn.dataset.scrollFront}`);
        if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });
  } else {
    quickNav.hidden = true;
    quickNav.innerHTML = "";
  }

  container.innerHTML = selected.map((svc, idx) => `
    <div id="front_${svc.id}" class="front-module">
      <div class="front-module-head">
        <h3 class="front-module-title">${svc.label}</h3>
        <span class="front-module-num">Frente 0${idx + 1} / 0${selected.length}</span>
      </div>
      <div id="frontBody_${svc.id}" class="fields-stack"></div>
    </div>
  `).join("");

  selected.forEach((svc) => {
    const bodyEl = document.getElementById(`frontBody_${svc.id}`);
    if (svc.id === "branding") renderBrandingModule(bodyEl);
    if (svc.id === "social_media") renderSocialMediaModule(bodyEl);
    if (svc.id === "video") renderVideoModule(bodyEl);
    if (svc.id === "design") renderDesignModule(bodyEl);
    if (svc.id === "print") renderPrintModule(bodyEl);
  });
}

/** Renderiza os campos específicos da frente Branding (incluindo sliders e paletas cromáticas). */
function renderBrandingModule(el) {
  const d = state.details.branding;
  const slidersMeta = [
    { key: "classicaContemporanea", left: "Clássica", right: "Contemporânea" },
    { key: "sobriaExpressiva", left: "Sóbria", right: "Expressiva" },
    { key: "minimalistaElaborada", left: "Minimalista", right: "Elaborada" },
    { key: "acessivelExclusiva", left: "Acessível", right: "Exclusiva" },
    { key: "tecnicaAfetiva", left: "Técnica", right: "Afetiva" }
  ];
  const palettes = [
    { name: "Neutro e arquitetônico", colors: ["#171717", "#e5ece7", "#8f9691"] },
    { name: "Terroso e natural", colors: ["#5c4636", "#b89b7a", "#e8dfd5"] },
    { name: "Escuro com ponto de cor", colors: ["#171717", "#6841c1", "#e5ece7"] },
    { name: "Claro e minimalista", colors: ["#f5f7f5", "#c7cec9", "#363636"] },
    { name: "Contraste alto e gráfico", colors: ["#171717", "#d9381e", "#f0efe9"] },
    { name: "Já possuo cores definidas", colors: ["#6841c1", "#171717", "#9b87d4"] }
  ];

  el.innerHTML = `
    <div class="field-group">
      <span class="field-label">Momento atual da marca</span>
      <div id="br_moment" class="options-grid"></div>
    </div>

    <div class="fields-grid-2">
      <div class="field-group">
        <label class="field-label" for="br_origin">Origem do nome</label>
        <textarea class="textarea-box" id="br_origin" placeholder="História, significado ou motivação por trás do nome">${escapeHtml(d.nameOrigin)}</textarea>
      </div>
      <div class="field-group">
        <label class="field-label" for="br_vision">Visão de 3 a 5 anos</label>
        <textarea class="textarea-box" id="br_vision" placeholder="Onde você projeta a empresa nos próximos anos">${escapeHtml(d.futureVision)}</textarea>
      </div>
    </div>

    <div class="fields-grid-2">
      <div class="field-group">
        <label class="field-label" for="br_preserve">O que preservar da marca atual</label>
        <input class="input-line" type="text" id="br_preserve" value="${escapeHtml(d.preserve)}" placeholder="Cor, símbolo ou traço existente, ou virada total" />
      </div>
      <div class="field-group">
        <label class="field-label" for="br_slogan">Slogan e situação de registro (INPI)</label>
        <input class="input-line" type="text" id="br_slogan" value="${escapeHtml(d.sloganInpi)}" placeholder="Possui slogan fixo? Nome já registrado ou em análise?" />
      </div>
    </div>

    <div class="field-group">
      <span class="field-label">Personalidade da marca</span>
      <div class="slider-list">
        ${slidersMeta.map((s) => `
          <div class="slider-item">
            <div class="slider-labels">
              <span>${s.left}</span>
              <span class="slider-val" id="val_${s.key}">${d.sliders[s.key]}%</span>
              <span>${s.right}</span>
            </div>
            <input type="range" min="0" max="100" value="${d.sliders[s.key]}" class="swiss-slider" data-br-slider="${s.key}" />
          </div>
        `).join("")}
      </div>
    </div>

    <div class="fields-grid-2">
      <div class="field-group">
        <label class="field-label" for="br_words">3 palavras-chave que definem a marca</label>
        <input class="input-line" type="text" id="br_words" value="${escapeHtml(d.keywords)}" placeholder="Ex.: Precisa, humana, contemporânea" />
      </div>
      <div class="field-group">
        <label class="field-label" for="br_anti">3 antipalavras (o que a marca nunca deve parecer)</label>
        <input class="input-line" type="text" id="br_anti" value="${escapeHtml(d.antiKeywords)}" placeholder="Ex.: Genérica, fria, improvisada" />
      </div>
    </div>

    <div class="field-group">
      <span class="field-label">Direção cromática</span>
      <div class="palette-grid">
        ${palettes.map((p) => {
          const active = d.palettes.includes(p.name);
          return `
            <button type="button" class="palette-card ${active ? "is-active" : ""}" data-br-pal="${escapeHtml(p.name)}">
              <span>${p.name}</span>
              <span class="swatches">
                ${p.colors.map(c => `<span class="swatch" style="background:${c}"></span>`).join("")}
              </span>
            </button>
          `;
        }).join("")}
      </div>
    </div>

    <div class="fields-grid-2">
      <div class="field-group">
        <label class="field-label" for="br_refs">Concorrentes e referências</label>
        <textarea class="textarea-box" id="br_refs" placeholder="Marcas do setor e referências externas que você admira">${escapeHtml(d.competitorsRefs)}</textarea>
      </div>
      <div class="field-group">
        <label class="field-label" for="br_avoid">O que evitar</label>
        <textarea class="textarea-box" id="br_avoid" placeholder="Clichês do segmento, cores ou símbolos que não fazem sentido">${escapeHtml(d.avoid)}</textarea>
      </div>
    </div>
  `;

  renderOptionButtons(
    el.querySelector("#br_moment"),
    ["Nova marca", "Reposicionamento / Rebranding", "Evolução visual"],
    d.moment,
    false,
    (v) => { d.moment = v; renderBrandingModule(el); }
  );

  el.querySelectorAll("[data-br-slider]").forEach((inp) => {
    inp.addEventListener("input", () => {
      const k = inp.dataset.brSlider;
      d.sliders[k] = Number(inp.value);
      const vEl = el.querySelector(`#val_${k}`);
      if (vEl) vEl.textContent = `${inp.value}%`;
    });
  });

  el.querySelectorAll("[data-br-pal]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const val = btn.dataset.brPal;
      d.palettes = d.palettes.includes(val) ? d.palettes.filter(x => x !== val) : [...d.palettes, val];
      renderBrandingModule(el);
    });
  });

  el.querySelector("#br_origin").addEventListener("input", e => d.nameOrigin = e.target.value);
  el.querySelector("#br_vision").addEventListener("input", e => d.futureVision = e.target.value);
  el.querySelector("#br_preserve").addEventListener("input", e => d.preserve = e.target.value);
  el.querySelector("#br_slogan").addEventListener("input", e => d.sloganInpi = e.target.value);
  el.querySelector("#br_words").addEventListener("input", e => d.keywords = e.target.value);
  el.querySelector("#br_anti").addEventListener("input", e => d.antiKeywords = e.target.value);
  el.querySelector("#br_refs").addEventListener("input", e => d.competitorsRefs = e.target.value);
  el.querySelector("#br_avoid").addEventListener("input", e => d.avoid = e.target.value);
}

/** Renderiza os campos específicos da frente Social Media (com suporte a tom de voz personalizado). */
function renderSocialMediaModule(el) {
  const d = state.details.social_media;
  const isCustomVoice = d.voiceTone === "Personalizado";

  el.innerHTML = `
    <div class="field-group">
      <span class="field-label">Plataformas prioritárias</span>
      <div id="sm_platforms" class="options-grid"></div>
    </div>

    <div class="fields-grid-2">
      <div class="field-group">
        <span class="field-label">Objetivo principal</span>
        <div id="sm_goal" class="options-grid"></div>
      </div>
      <div class="field-group">
        <label class="field-label" for="sm_voice_select">Tom de voz</label>
        <select class="select-line" id="sm_voice_select">
          ${VOICE_TONE_OPTIONS.map((opt) => `
            <option value="${escapeHtml(opt)}" ${d.voiceTone === opt ? "selected" : ""}>${escapeHtml(opt === "Personalizado" ? "Personalizado (escrever abaixo)" : opt)}</option>
          `).join("")}
        </select>
        <div id="sm_voice_custom_wrap" ${isCustomVoice ? "" : "hidden"} style="margin-top: 8px;">
          <input class="input-line" type="text" id="sm_voice_custom" value="${escapeHtml(d.voiceToneCustom)}" placeholder="Descreva o tom de voz desejado para sua marca" />
        </div>
      </div>
    </div>

    <div class="fields-grid-2">
      <div class="field-group">
        <span class="field-label">Cenário atual (identidade e acervo)</span>
        <div id="sm_scenario" class="options-grid"></div>
      </div>
      <div class="field-group">
        <label class="field-label" for="sm_season">Sazonalidade e datas fortes</label>
        <input class="input-line" type="text" id="sm_season" value="${escapeHtml(d.seasonality)}" placeholder="Meses de pico, datas comerciais ou baixa demanda" />
      </div>
    </div>

    <div class="fields-grid-2">
      <div class="field-group">
        <span class="field-label">Abertura para aparecer em câmera</span>
        <div id="sm_camera" class="options-grid"></div>
      </div>
      <div class="field-group">
        <span class="field-label">Uso de tráfego pago</span>
        <div id="sm_ads" class="options-grid"></div>
      </div>
    </div>

    <div class="field-group">
      <label class="field-label" for="sm_sales">Estrutura de atendimento comercial</label>
      <input class="input-line" type="text" id="sm_sales" value="${escapeHtml(d.salesSupport)}" placeholder="Quem responde Direct/WhatsApp e qual o tempo médio de retorno" />
    </div>

    <div class="fields-grid-2">
      <div class="field-group">
        <label class="field-label" for="sm_obj">3 principais dúvidas ou objeções dos clientes</label>
        <textarea class="textarea-box" id="sm_obj" placeholder="O que o cliente mais pergunta ou questiona antes de fechar">${escapeHtml(d.objections)}</textarea>
      </div>
      <div class="field-group">
        <label class="field-label" for="sm_hist">Histórico anterior em redes sociais</label>
        <textarea class="textarea-box" id="sm_hist" placeholder="O que já funcionou bem e o que não trouxe resultado">${escapeHtml(d.history)}</textarea>
      </div>
    </div>

    <div class="fields-grid-2">
      <div class="field-group">
        <label class="field-label" for="sm_topics">Temas prioritários</label>
        <textarea class="textarea-box" id="sm_topics" placeholder="Assuntos, serviços ou diferenciais que precisam de destaque">${escapeHtml(d.topics)}</textarea>
      </div>
      <div class="field-group">
        <label class="field-label" for="sm_refs">Perfis de referência</label>
        <textarea class="textarea-box" id="sm_refs" placeholder="@perfis que representam a linguagem que você admira">${escapeHtml(d.refProfiles)}</textarea>
      </div>
    </div>
  `;

  renderOptionButtons(el.querySelector("#sm_platforms"), ["Instagram", "TikTok", "LinkedIn", "YouTube Shorts", "Facebook"], d.platforms, true, v => { d.platforms = v; renderSocialMediaModule(el); });
  renderOptionButtons(el.querySelector("#sm_goal"), ["Autoridade e atração de clientes", "Vendas diretas", "Reconhecimento de marca"], d.goal, false, v => { d.goal = v; renderSocialMediaModule(el); });
  renderOptionButtons(el.querySelector("#sm_scenario"), ["Identidade e fotos prontas", "Tenho logo, mas sem padrão definido", "Sem identidade nem acervo"], d.currentScenario, false, v => { d.currentScenario = v; renderSocialMediaModule(el); });
  renderOptionButtons(el.querySelector("#sm_camera"), ["Sim, tenho abertura", "Equipe pode aparecer", "Sem rosto fixo"], d.cameraOpenness, false, v => { d.cameraOpenness = v; renderSocialMediaModule(el); });
  renderOptionButtons(el.querySelector("#sm_ads"), ["Já investimos", "Pretendemos investir", "Apenas orgânico"], d.paidTraffic, false, v => { d.paidTraffic = v; renderSocialMediaModule(el); });

  const voiceSelect = el.querySelector("#sm_voice_select");
  const customWrap = el.querySelector("#sm_voice_custom_wrap");
  const customInput = el.querySelector("#sm_voice_custom");

  voiceSelect.addEventListener("change", (e) => {
    d.voiceTone = e.target.value;
    const showCustom = d.voiceTone === "Personalizado";
    customWrap.hidden = !showCustom;
    if (showCustom) customInput.focus();
  });

  customInput.addEventListener("input", (e) => {
    d.voiceToneCustom = e.target.value;
  });

  el.querySelector("#sm_season").addEventListener("input", e => d.seasonality = e.target.value);
  el.querySelector("#sm_sales").addEventListener("input", e => d.salesSupport = e.target.value);
  el.querySelector("#sm_obj").addEventListener("input", e => d.objections = e.target.value);
  el.querySelector("#sm_hist").addEventListener("input", e => d.history = e.target.value);
  el.querySelector("#sm_topics").addEventListener("input", e => d.topics = e.target.value);
  el.querySelector("#sm_refs").addEventListener("input", e => d.refProfiles = e.target.value);
}

/** Renderiza os campos específicos da frente Videomaker / Edição de vídeo. */
function renderVideoModule(el) {
  const d = state.details.video;
  el.innerHTML = `
    <div class="fields-grid-2">
      <div class="field-group">
        <span class="field-label">Situação atual do material</span>
        <div id="vd_status" class="options-grid"></div>
      </div>
      <div class="field-group">
        <span class="field-label">Estágio de consciência do público</span>
        <div id="vd_aware" class="options-grid"></div>
      </div>
    </div>

    <div class="field-group">
      <span class="field-label">Canais de exibição</span>
      <div id="vd_channels" class="options-grid"></div>
    </div>

    <div class="fields-grid-2">
      <div class="field-group">
        <label class="field-label" for="vd_camera">Quem aparece ou fala em cena?</label>
        <input class="input-line" type="text" id="vd_camera" value="${escapeHtml(d.onCamera)}" placeholder="Você, equipe, clientes ou formato sem falas diretas" />
      </div>
      <div class="field-group">
        <label class="field-label" for="vd_cta">Ação imediata esperada (CTA)</label>
        <input class="input-line" type="text" id="vd_cta" value="${escapeHtml(d.cta)}" placeholder="O que a pessoa deve fazer ou pensar após assistir" />
      </div>
    </div>

    <div class="fields-grid-2">
      <div class="field-group">
        <label class="field-label" for="vd_msg">Mensagem central</label>
        <textarea class="textarea-box" id="vd_msg" placeholder="Ideia principal que precisa ficar clara no vídeo">${escapeHtml(d.coreMessage)}</textarea>
      </div>
      <div class="field-group">
        <label class="field-label" for="vd_mood">Atmosfera e ritmo visual</label>
        <textarea class="textarea-box" id="vd_mood" placeholder="Ex.: Dinâmico e direto, cinematográfico, documental, sóbrio">${escapeHtml(d.moodRhythm)}</textarea>
      </div>
    </div>

    <div class="fields-grid-2">
      <div class="field-group">
        <label class="field-label" for="vd_loc">Realidade do local de gravação</label>
        <textarea class="textarea-box" id="vd_loc" placeholder="Espaço próprio, ruído externo, horários, circulação ou necessidade de locação">${escapeHtml(d.locationReality)}</textarea>
      </div>
      <div class="field-group">
        <label class="field-label" for="vd_rest">Restrições de imagem ou sigilo</label>
        <textarea class="textarea-box" id="vd_rest" placeholder="Ambientes, processos, pessoas ou marcas que não podem aparecer">${escapeHtml(d.restrictions)}</textarea>
      </div>
    </div>
  `;

  renderOptionButtons(el.querySelector("#vd_status"), ["Gravar do zero", "Já tenho material bruto", "Ambos"], d.materialStatus, false, v => { d.materialStatus = v; renderVideoModule(el); });
  renderOptionButtons(el.querySelector("#vd_aware"), ["Público frio", "Público quente", "Ambos"], d.awareness, false, v => { d.awareness = v; renderVideoModule(el); });
  renderOptionButtons(el.querySelector("#vd_channels"), ["Instagram Reels / TikTok", "YouTube / Site", "Anúncios pagos", "LinkedIn / Comercial", "Evento / Telas"], d.channels, true, v => { d.channels = v; renderVideoModule(el); });

  el.querySelector("#vd_camera").addEventListener("input", e => d.onCamera = e.target.value);
  el.querySelector("#vd_cta").addEventListener("input", e => d.cta = e.target.value);
  el.querySelector("#vd_msg").addEventListener("input", e => d.coreMessage = e.target.value);
  el.querySelector("#vd_mood").addEventListener("input", e => d.moodRhythm = e.target.value);
  el.querySelector("#vd_loc").addEventListener("input", e => d.locationReality = e.target.value);
  el.querySelector("#vd_rest").addEventListener("input", e => d.restrictions = e.target.value);
}

/** Renderiza os campos específicos da frente Design. */
function renderDesignModule(el) {
  const d = state.details.design;
  el.innerHTML = `
    <div class="fields-grid-2">
      <div class="field-group">
        <label class="field-label" for="ds_ctx">Contexto de uso e canais</label>
        <input class="input-line" type="text" id="ds_ctx" value="${escapeHtml(d.contextChannels)}" placeholder="Onde a comunicação será aplicada (site, redes, anúncios, apresentações)" />
      </div>
      <div class="field-group">
        <label class="field-label" for="ds_dest">Destino final do clique ou leitura</label>
        <input class="input-line" type="text" id="ds_dest" value="${escapeHtml(d.destination)}" placeholder="WhatsApp, página de vendas, endereço físico, QR Code" />
      </div>
    </div>

    <div class="fields-grid-2">
      <div class="field-group">
        <label class="field-label" for="ds_msg">Mensagem única em 3 segundos</label>
        <textarea class="textarea-box" id="ds_msg" placeholder="A principal ideia ou benefício que precisa ser compreendido de imediato">${escapeHtml(d.singleMessage)}</textarea>
      </div>
      <div class="field-group">
        <label class="field-label" for="ds_proofs">Provas ou diferenciais tangíveis</label>
        <textarea class="textarea-box" id="ds_proofs" placeholder="Números reais, certificações, selos, prêmios ou depoimentos">${escapeHtml(d.proofs)}</textarea>
      </div>
    </div>

    <div class="fields-grid-2">
      <div class="field-group">
        <span class="field-label">Nível de conhecimento do público</span>
        <div id="ds_know" class="options-grid"></div>
      </div>
      <div class="field-group">
        <span class="field-label">Direção estética</span>
        <div id="ds_style" class="options-grid"></div>
      </div>
    </div>

    <div class="field-group">
      <label class="field-label" for="ds_assets">Ativos visuais e textos disponíveis hoje</label>
      <input class="input-line" type="text" id="ds_assets" value="${escapeHtml(d.availableAssets)}" placeholder="Logo em vetor, manual da marca, fotos próprias, textos revisados..." />
    </div>

    <div class="fields-grid-2">
      <div class="field-group">
        <label class="field-label" for="ds_obj">Objetivo principal</label>
        <textarea class="textarea-box" id="ds_obj" placeholder="O que essa comunicação precisa gerar para a marca">${escapeHtml(d.objective)}</textarea>
      </div>
      <div class="field-group">
        <label class="field-label" for="ds_rest">Restrições e o que evitar</label>
        <textarea class="textarea-box" id="ds_rest" placeholder="Regras de marca, cores ou estilos a evitar">${escapeHtml(d.restrictions)}</textarea>
      </div>
    </div>
  `;

  renderOptionButtons(el.querySelector("#ds_know"), ["Primeiro contato", "Já conhece a marca", "Ambos"], d.audienceKnowledge, false, v => { d.audienceKnowledge = v; renderDesignModule(el); });
  renderOptionButtons(el.querySelector("#ds_style"), ["Minimalista e editorial", "Direto e comercial", "Expressivo e gráfico"], d.aestheticDirection, false, v => { d.aestheticDirection = v; renderDesignModule(el); });

  el.querySelector("#ds_ctx").addEventListener("input", e => d.contextChannels = e.target.value);
  el.querySelector("#ds_dest").addEventListener("input", e => d.destination = e.target.value);
  el.querySelector("#ds_msg").addEventListener("input", e => d.singleMessage = e.target.value);
  el.querySelector("#ds_proofs").addEventListener("input", e => d.proofs = e.target.value);
  el.querySelector("#ds_assets").addEventListener("input", e => d.availableAssets = e.target.value);
  el.querySelector("#ds_obj").addEventListener("input", e => d.objective = e.target.value);
  el.querySelector("#ds_rest").addEventListener("input", e => d.restrictions = e.target.value);
}

/** Renderiza os campos específicos da frente Papelaria / Print Designs. */
function renderPrintModule(el) {
  const d = state.details.print;
  el.innerHTML = `
    <div class="field-group">
      <span class="field-label">Contextos de contato físico com o cliente</span>
      <div id="pr_ctx" class="options-grid"></div>
    </div>

    <div class="fields-grid-2">
      <div class="field-group">
        <span class="field-label">Sensação estética e tátil desejada</span>
        <div id="pr_feel" class="options-grid"></div>
      </div>
      <div class="field-group">
        <span class="field-label">Realidade de gráfica</span>
        <div id="pr_shop" class="options-grid"></div>
      </div>
    </div>

    <div class="fields-grid-2">
      <div class="field-group">
        <span class="field-label">Prioridade na impressão</span>
        <div id="pr_prio" class="options-grid"></div>
      </div>
      <div class="field-group">
        <span class="field-label">Situação atual do logotipo em vetor</span>
        <div id="pr_vec" class="options-grid"></div>
      </div>
    </div>

    <div class="field-group">
      <span class="field-label">Condições reais de uso e durabilidade</span>
      <div id="pr_dur" class="options-grid"></div>
    </div>

    <div class="fields-grid-2">
      <div class="field-group">
        <label class="field-label" for="pr_legal">Dados legais ou institucionais obrigatórios</label>
        <textarea class="textarea-box" id="pr_legal" placeholder="CNPJ, registro profissional (CRM, OAB, CRO), endereço, QR Code...">${escapeHtml(d.legalData)}</textarea>
      </div>
      <div class="field-group">
        <label class="field-label" for="pr_old">Convivência com materiais antigos</label>
        <textarea class="textarea-box" id="pr_old" placeholder="Impressos, fachadas ou embalagens que continuarão em uso">${escapeHtml(d.oldMaterials)}</textarea>
      </div>
    </div>
  `;

  renderOptionButtons(el.querySelector("#pr_ctx"), ["Espaço físico / loja / consultório", "Reuniões comerciais", "Envio e entrega de pedidos", "Restaurante / café", "Evento ou feira"], d.physicalContexts, true, v => { d.physicalContexts = v; renderPrintModule(el); });
  renderOptionButtons(el.querySelector("#pr_feel"), ["Minimalista e contemporâneo", "Clássico e sofisticado", "Artesanal e natural"], d.tactileFeel, false, v => { d.tactileFeel = v; renderPrintModule(el); });
  renderOptionButtons(el.querySelector("#pr_shop"), ["Já tenho gráfica de confiança", "Preciso de orientação na reunião", "Ainda não pesquisei"], d.printShop, false, v => { d.printShop = v; renderPrintModule(el); });
  renderOptionButtons(el.querySelector("#pr_prio"), ["Custo-benefício para volume", "Equilíbrio entre custo e acabamento", "Acabamento marcante"], d.printPriority, false, v => { d.printPriority = v; renderPrintModule(el); });
  renderOptionButtons(el.querySelector("#pr_vec"), ["Sim, tenho em vetor", "Apenas PNG / JPG", "Ainda não tenho logo"], d.vectorLogo, false, v => { d.vectorLogo = v; renderPrintModule(el); });
  renderOptionButtons(el.querySelector("#pr_dur"), ["Umidade / alimentos", "Manuseio diário constante", "Transporte / Correios", "Uso pontual em reuniões", "Área externa"], d.durability, true, v => { d.durability = v; renderPrintModule(el); });

  el.querySelector("#pr_legal").addEventListener("input", e => d.legalData = e.target.value);
  el.querySelector("#pr_old").addEventListener("input", e => d.oldMaterials = e.target.value);
}

/* =========================================================================
   6. COMPILAÇÃO DOS DADOS, PRÉ-VISUALIZAÇÃO E EXPORTAÇÃO
   ========================================================================= */

/**
 * Extrai e formata pares [pergunta, resposta] de uma frente específica para o relatório.
 * @param {string} id - Identificador da frente ('branding', 'social_media', 'video', 'design', 'print').
 * @returns {Array<Array<string>>} Matriz de linhas [rótulo, valor].
 */
function getFrontRows(id) {
  if (id === "branding") {
    const d = state.details.branding;
    return [
      ["Momento atual", d.moment],
      ["Origem do nome", d.nameOrigin || "Não informado"],
      ["Visão de 3 a 5 anos", d.futureVision || "Não informado"],
      ["O que preservar", d.preserve || "Não informado"],
      ["Slogan e INPI", d.sloganInpi || "Não informado"],
      ["Personalidade · Clássica / Contemporânea", `${d.sliders.classicaContemporanea}% Contemporânea`],
      ["Personalidade · Sóbria / Expressiva", `${d.sliders.sobriaExpressiva}% Expressiva`],
      ["Personalidade · Minimalista / Elaborada", `${d.sliders.minimalistaElaborada}% Elaborada`],
      ["Personalidade · Acessível / Exclusiva", `${d.sliders.acessivelExclusiva}% Exclusiva`],
      ["Personalidade · Técnica / Afetiva", `${d.sliders.tecnicaAfetiva}% Afetiva`],
      ["3 palavras-chave", d.keywords || "Não informado"],
      ["3 antipalavras", d.antiKeywords || "Não informado"],
      ["Direção cromática", d.palettes.length ? d.palettes.join(", ") : "A definir na reunião"],
      ["Concorrentes e referências", d.competitorsRefs || "Não informado"],
      ["O que evitar", d.avoid || "Não informado"]
    ];
  }
  if (id === "social_media") {
    const d = state.details.social_media;
    const resolvedVoice = d.voiceTone === "Personalizado"
      ? (d.voiceToneCustom.trim() ? `Personalizado: ${d.voiceToneCustom.trim()}` : "Personalizado")
      : (d.voiceTone || "Não informado");
    return [
      ["Plataformas prioritárias", d.platforms.length ? d.platforms.join(", ") : "Não informado"],
      ["Objetivo principal", d.goal],
      ["Tom de voz", resolvedVoice],
      ["Cenário atual", d.currentScenario],
      ["Sazonalidade e datas fortes", d.seasonality || "Não informado"],
      ["Abertura para câmera", d.cameraOpenness],
      ["Tráfego pago", d.paidTraffic],
      ["Atendimento comercial", d.salesSupport || "Não informado"],
      ["3 principais dúvidas/objeções", d.objections || "Não informado"],
      ["Histórico anterior", d.history || "Não informado"],
      ["Temas prioritários", d.topics || "Não informado"],
      ["Perfis de referência", d.refProfiles || "Não informado"]
    ];
  }
  if (id === "video") {
    const d = state.details.video;
    return [
      ["Situação do material", d.materialStatus],
      ["Canais de exibição", d.channels.length ? d.channels.join(", ") : "Não informado"],
      ["Consciência do público", d.awareness],
      ["Quem aparece/fala em cena", d.onCamera || "Não informado"],
      ["Ação imediata (CTA)", d.cta || "Não informado"],
      ["Mensagem central", d.coreMessage || "Não informado"],
      ["Atmosfera e ritmo visual", d.moodRhythm || "Não informado"],
      ["Realidade do local", d.locationReality || "Não informado"],
      ["Restrições de imagem/sigilo", d.restrictions || "Não informado"]
    ];
  }
  if (id === "design") {
    const d = state.details.design;
    return [
      ["Contexto de uso e canais", d.contextChannels || "Não informado"],
      ["Mensagem única (3s)", d.singleMessage || "Não informado"],
      ["Provas/diferenciais tangíveis", d.proofs || "Não informado"],
      ["Destino final", d.destination || "Não informado"],
      ["Conhecimento do público", d.audienceKnowledge],
      ["Direção estética", d.aestheticDirection],
      ["Ativos e textos disponíveis", d.availableAssets || "Não informado"],
      ["Objetivo principal", d.objective || "Não informado"],
      ["Restrições", d.restrictions || "Não informado"]
    ];
  }
  if (id === "print") {
    const d = state.details.print;
    return [
      ["Contextos de contato físico", d.physicalContexts.length ? d.physicalContexts.join(", ") : "A definir na reunião"],
      ["Sensação estética e tátil", d.tactileFeel],
      ["Realidade de gráfica", d.printShop],
      ["Prioridade na impressão", d.printPriority],
      ["Condições de uso/durabilidade", d.durability.length ? d.durability.join(", ") : "A definir na reunião"],
      ["Logotipo em vetor", d.vectorLogo],
      ["Dados legais/institucionais", d.legalData || "Não informado"],
      ["Convivência com materiais antigos", d.oldMaterials || "Não informado"]
    ];
  }
  return [];
}

/**
 * Consolida todos os dados preenchidos no formulário em um único objeto estruturado.
 * @returns {Object} Objeto contendo data, metadados, linhas gerais e seções das frentes.
 */
function collectData() {
  const selected = getSelectedServiceObjects();
  return {
    date: new Date().toLocaleString("pt-BR"),
    servicesLabel: selected.map(s => s.label).join(" · "),
    generalRows: [
      ["Frentes selecionadas", selected.map(s => s.label).join(", ") || "Nenhuma"],
      ["Nome completo", document.getElementById("clientName").value.trim() || "Não informado"],
      ["Empresa / Marca", document.getElementById("brandName").value.trim() || "Não informado"],
      ["WhatsApp", document.getElementById("clientWhatsapp").value.trim() || "Não informado"],
      ["E-mail", document.getElementById("clientEmail").value.trim() || "Não informado"],
      ["Instagram ou site", document.getElementById("brandLinks").value.trim() || "Não informado"],
      ["Por que agora", document.getElementById("whyNow").value.trim() || "Não informado"],
      ["Carro-chefe", document.getElementById("flagship").value.trim() || "Não informado"],
      ["Modelo / Abrangência / Preço", `${state.business.model} · ${state.business.reach} · ${state.business.priceTier}`],
      ["Onde fecha a compra", document.getElementById("salesProcess").value.trim() || "Não informado"],
      ["Aprovação final", document.getElementById("approvers").value.trim() || "Não informado"],
      ["Regras legais ou de conselho", document.getElementById("legalRules").value.trim() || "Nenhuma"],
      ["Critério de sucesso", document.getElementById("successCriteria").value.trim() || "Não informado"],
      ["Faixa de investimento prevista", state.budget],
      ["Observações adicionais", document.getElementById("extraNotes").value.trim() || "Nenhuma"]
    ],
    frontSections: selected.map(s => ({
      label: s.label,
      rows: getFrontRows(s.id)
    })),
    meta: {
      brandName: document.getElementById("brandName").value.trim() || "Cliente",
      clientEmail: document.getElementById("clientEmail").value.trim()
    }
  };
}

/** Renderiza o documento consolidado na tela (Etapa 04) e atualiza o link do WhatsApp. */
function renderDocumentPreview() {
  const data = collectData();
  const previewEl = document.getElementById("docPreview");

  previewEl.innerHTML = `
    <div class="doc-head">
      <div>
        <div class="section-meta-label" style="margin-bottom:6px; color:var(--accent);">BADESIGN · Documento de Briefing</div>
        <h3>${escapeHtml(data.meta.brandName)}</h3>
      </div>
      <div class="doc-meta">
        <div>${escapeHtml(data.date)}</div>
        <div>Destino: ${TARGET_EMAIL}</div>
      </div>
    </div>

    <div class="doc-section">
      <h4 class="doc-section-title">01 · Resumo Geral e Negócio</h4>
      <table class="doc-table">
        <tbody>
          ${data.generalRows.map(([k, v]) => `<tr><th>${escapeHtml(k)}</th><td>${escapeHtml(v)}</td></tr>`).join("")}
        </tbody>
      </table>
    </div>

    ${data.frontSections.map((sec, idx) => `
      <div class="doc-section">
        <h4 class="doc-section-title">0${idx + 2} · ${escapeHtml(sec.label)}</h4>
        <table class="doc-table">
          <tbody>
            ${sec.rows.map(([k, v]) => `<tr><th>${escapeHtml(k)}</th><td>${escapeHtml(v)}</td></tr>`).join("")}
          </tbody>
        </table>
      </div>
    `).join("")}
  `;

  const waMsg = encodeURIComponent(`Olá. Acabei de preencher o briefing da marca ${data.meta.brandName} (${data.servicesLabel}) no site da BADESIGN.`);
  document.getElementById("btnWhatsApp").href = `https://wa.me/${WHATSAPP_NUMBER}?text=${waMsg}`;
}

/**
 * Converte o objeto consolidado do briefing em texto puro formatado (para área de transferência e e-mail).
 * @param {Object} data - Objeto retornado por collectData().
 * @returns {string} Documento em texto simples.
 */
function buildPlainText(data) {
  const lines = [
    "BADESIGN · DOCUMENTO DE BRIEFING",
    `Data: ${data.date}`,
    `Marca: ${data.meta.brandName}`,
    `Frentes: ${data.servicesLabel}`,
    "",
    "01. RESUMO GERAL E NEGOCIO",
    ...data.generalRows.map(([k, v]) => `${k}: ${v}`)
  ];

  data.frontSections.forEach((sec, idx) => {
    lines.push("", `0${idx + 2}. ${sec.label.toUpperCase()}`);
    sec.rows.forEach(([k, v]) => lines.push(`${k}: ${v}`));
  });

  return lines.join("\n");
}

/**
 * Gera uma estrutura HTML compatível com Microsoft Word (.doc) contendo o briefing formatado.
 * @param {Object} data - Objeto retornado por collectData().
 * @returns {string} String HTML completa com namespaces Office.
 */
function buildDocumentHtml(data) {
  return `
    <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">
    <head><meta charset="utf-8"><title>Briefing BADESIGN</title>
    <style>
      body { font-family: Arial, sans-serif; color: #171717; font-size: 10.5pt; line-height: 1.45; }
      h1 { font-size: 16pt; border-bottom: 2px solid #171717; padding-bottom: 6pt; }
      h2 { font-size: 11pt; color: #6841c1; text-transform: uppercase; margin-top: 16pt; border-bottom: 1px solid #cccccc; padding-bottom: 3pt; }
      table { width: 100%; border-collapse: collapse; margin-top: 6pt; }
      th, td { text-align: left; vertical-align: top; padding: 6pt; border-bottom: 1px solid #e0e0e0; }
      th { width: 34%; color: #444444; }
    </style></head>
    <body>
      <h1>BADESIGN · Briefing: ${escapeHtml(data.meta.brandName)}</h1>
      <p>Data: ${escapeHtml(data.date)} | Frentes: ${escapeHtml(data.servicesLabel)}</p>
      <h2>01. Resumo Geral e Negócio</h2>
      <table>${data.generalRows.map(([k, v]) => `<tr><th>${escapeHtml(k)}</th><td>${escapeHtml(v).replace(/\n/g, "<br/>")}</td></tr>`).join("")}</table>
      ${data.frontSections.map((sec, idx) => `
        <h2>0${idx + 2}. ${escapeHtml(sec.label)}</h2>
        <table>${sec.rows.map(([k, v]) => `<tr><th>${escapeHtml(k)}</th><td>${escapeHtml(v).replace(/\n/g, "<br/>")}</td></tr>`).join("")}</table>
      `).join("")}
    </body></html>
  `;
}

/**
 * Dispara o download local de um arquivo .doc gerado via Blob em memória.
 * @param {Object} data - Objeto retornado por collectData().
 */
function downloadDocFile(data) {
  const safeName = data.meta.brandName.toLowerCase().replace(/[^a-z0-9]+/g, "_") || "cliente";
  const html = buildDocumentHtml(data);
  const blob = new Blob(["\ufeff", html], { type: "application/msword" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `Briefing_BADESIGN_${safeName}.doc`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/* =========================================================================
   7. VALIDAÇÃO DE ETAPAS E NAVEGAÇÃO
   ========================================================================= */

/**
 * Executa as regras de validação obrigatórias de uma etapa específica antes de avançar.
 * @param {number} stepNum - Número da etapa (1, 2 ou 3).
 * @returns {boolean} Verdadeiro se todos os critérios da etapa forem atendidos.
 */
function validateStep(stepNum) {
  hideAlert();
  if (stepNum === 1 && state.selectedServices.length === 0) {
    showAlert("Selecione pelo menos uma frente de projeto para continuar.");
    return false;
  }
  if (stepNum === 2) {
    const required = [
      ["clientName", "o nome completo"],
      ["brandName", "o nome da empresa ou marca"],
      ["clientWhatsapp", "o WhatsApp"],
      ["clientEmail", "o e-mail"],
      ["whyNow", "o motivo de buscar este projeto agora"],
      ["flagship", "o produto ou serviço carro-chefe"],
      ["successCriteria", "o critério de sucesso do projeto"]
    ];
    for (const [id, label] of required) {
      const el = document.getElementById(id);
      if (!el.value.trim()) {
        showAlert(`Preencha ${label} antes de avançar.`);
        el.focus();
        return false;
      }
    }
    if (!validateWhatsappField()) {
      showAlert("Informe um número de WhatsApp ou telefone brasileiro válido (apenas números, com DDD).");
      document.getElementById("clientWhatsapp").focus();
      return false;
    }
    if (!validateEmailField()) {
      showAlert("Informe um endereço de e-mail válido.");
      document.getElementById("clientEmail").focus();
      return false;
    }
  }
  if (stepNum === 3) {
    if (
      state.selectedServices.includes("social_media") &&
      state.details.social_media.voiceTone === "Personalizado" &&
      !state.details.social_media.voiceToneCustom.trim()
    ) {
      showAlert("Escreva o tom de voz personalizado na frente Social Media antes de avançar.");
      const customInput = document.getElementById("sm_voice_custom");
      if (customInput) customInput.focus();
      return false;
    }
  }
  return true;
}

/**
 * Controla a transição entre etapas, validando etapas intermediárias ao avançar,
 * atualizando barra superior, visibilidade das seções e renderização dinâmica.
 * @param {number} target - Número da etapa de destino (1 a 4).
 */
function goToStep(target) {
  if (target > state.step) {
    for (let s = state.step; s < target; s++) {
      if (!validateStep(s)) return;
    }
  }

  state.step = target;
  if (target > state.maxUnlockedStep) state.maxUnlockedStep = target;
  hideAlert();

  [1, 2, 3, 4].forEach((n) => {
    document.getElementById(`step${n}`).hidden = n !== target;
  });

  darkSubmitBand.hidden = target !== 4;
  headerStepNum.textContent = `0${target}`;

  document.querySelectorAll(".step-nav-btn").forEach((btn) => {
    const n = Number(btn.dataset.jump);
    btn.disabled = n > state.maxUnlockedStep;
    btn.classList.toggle("is-active", n === target);
    btn.classList.toggle("is-done", n < target);
  });

  if (target === 3) renderStep3Modules();
  if (target === 4) renderDocumentPreview();

  window.scrollTo({ top: 0, behavior: "smooth" });
}

/* Listeners de navegação entre etapas */
btnToStep2.addEventListener("click", () => goToStep(2));
document.getElementById("btnToStep3").addEventListener("click", () => goToStep(3));
document.getElementById("btnToStep4").addEventListener("click", () => goToStep(4));

document.querySelectorAll("[data-back]").forEach((btn) => {
  btn.addEventListener("click", () => goToStep(Number(btn.dataset.back)));
});

document.querySelectorAll(".step-nav-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const n = Number(btn.dataset.jump);
    if (n <= state.maxUnlockedStep) goToStep(n);
  });
});

document.getElementById("extraNotes").addEventListener("input", () => {
  if (state.step === 4) renderDocumentPreview();
});

/* =========================================================================
   8. AÇÕES FINAIS (DOWNLOAD DOC, PDF, COPIAR TEXTO E ENVIO ASSÍNCRONO)
   ========================================================================= */

document.getElementById("btnDownloadDoc").addEventListener("click", () => {
  downloadDocFile(collectData());
});

document.getElementById("btnPrintPdf").addEventListener("click", () => {
  window.print();
});

document.getElementById("btnCopyText").addEventListener("click", () => {
  const btn = document.getElementById("btnCopyText");
  const text = buildPlainText(collectData());
  const ta = document.createElement("textarea");
  ta.value = text;
  ta.style.position = "fixed";
  ta.style.opacity = "0";
  document.body.appendChild(ta);
  ta.select();
  try {
    document.execCommand("copy");
    btn.textContent = "Texto copiado";
  } catch (e) {
    btn.textContent = "Erro ao copiar";
  }
  document.body.removeChild(ta);
  setTimeout(() => { btn.textContent = "Copiar texto"; }, 2200);
});

/** Submete o briefing via Google Apps Script (se configurado) ou FormSubmit AJAX. */
document.getElementById("btnSubmitBriefing").addEventListener("click", async () => {
  if (!validateStep(1) || !validateStep(2) || !validateStep(3)) return;

  const btn = document.getElementById("btnSubmitBriefing");
  const statusBox = document.getElementById("submitStatusBox");
  btn.disabled = true;
  btn.textContent = "Enviando...";
  statusBox.hidden = true;
  statusBox.classList.remove("is-success");

  const data = collectData();
  const subject = `[Briefing BADESIGN] ${data.meta.brandName} · ${data.servicesLabel}`;
  const documentHtml = buildDocumentHtml(data);
  const documentText = buildPlainText(data);

  try {
    if (APPS_SCRIPT_URL) {
      const appsScriptPayload = {
        targetEmail: TARGET_EMAIL,
        clientEmail: data.meta.clientEmail,
        brandName: data.meta.brandName,
        servicesLabel: data.servicesLabel,
        date: data.date,
        subject,
        documentHtml,
        documentText,
        generalRows: data.generalRows,
        frontSections: data.frontSections
      };

      const res = await fetch(APPS_SCRIPT_URL, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(appsScriptPayload)
      });

      if (!res.ok) {
        throw new Error("Status HTTP não autorizado");
      }

      let result = { ok: true };
      try {
        result = await res.json();
      } catch (parseErr) {
        // Caso o navegador não leia o corpo por redirecionamento, segue como enviado
      }

      if (result && result.ok === false) {
        throw new Error(result.error || "Falha no processamento do Apps Script");
      }

      statusBox.textContent = `Briefing enviado com sucesso para ${TARGET_EMAIL} e cópia em DOCX e PDF enviada para ${data.meta.clientEmail}.`;
      statusBox.classList.add("is-success");
      statusBox.hidden = false;
      btn.textContent = "Briefing enviado";
      return;
    }

    const payload = {
      _honey: document.getElementById("honeyField").value,
      _subject: subject,
      _replyto: data.meta.clientEmail,
      _cc: data.meta.clientEmail,
      _autoresponse: `Recebemos o seu briefing na BADESIGN.\n\n${documentText}`,
      _template: "table",
      _captcha: "false"
    };

    data.generalRows.forEach(([k, v], i) => {
      payload[`01.${i + 1} ${k}`] = v;
    });

    data.frontSections.forEach((sec, sIdx) => {
      sec.rows.forEach(([k, v], rIdx) => {
        payload[`0${sIdx + 2}.${rIdx + 1} [${sec.label}] ${k}`] = v;
      });
    });

    const res = await fetch(`https://formsubmit.co/ajax/${TARGET_EMAIL}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Accept": "application/json" },
      body: JSON.stringify(payload)
    });
    if (res.ok) {
      statusBox.textContent = `Briefing enviado para ${TARGET_EMAIL} com cópia para ${data.meta.clientEmail}. Para ativar anexos automáticos em .DOCX e .PDF por e-mail, configure a constante APPS_SCRIPT_URL; você também pode baixar agora nos botões Baixar .DOC e Salvar PDF abaixo.`;
      statusBox.classList.add("is-success");
      statusBox.hidden = false;
      btn.textContent = "Briefing enviado";
    } else {
      throw new Error("Status HTTP não autorizado");
    }
  } catch (err) {
    statusBox.textContent = `Não foi possível concluir o envio automático neste ambiente. Utilize "Baixar .DOC" ou "Copiar texto" abaixo e encaminhe para ${TARGET_EMAIL}.`;
    statusBox.hidden = false;
    btn.disabled = false;
    btn.textContent = "Tentar enviar novamente";
  }
});

/* =========================================================================
   9. INICIALIZAÇÃO DA APLICAÇÃO
   ========================================================================= */
setupContactFieldGuards();
renderServiceList();
renderStep2Options();
renderBudgetOptions();
