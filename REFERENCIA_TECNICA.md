# Documento Unificado de Referência Técnica · BADESIGN Briefing

Este documento cataloga e explica todas as **constantes**, **variáveis de estado/DOM** e **funções** essenciais presentes no arquivo `script.js` para facilitar a manutenção e evolução do sistema.

---

## 1. Constantes Globais de Configuração

| Identificador | Tipo | Valor / Estrutura | Finalidade no Código |
| :--- | :--- | :--- | :--- |
| `TARGET_EMAIL` | `string` | `"badesign.g@gmail.com"` | Define o endereço de e-mail oficial da BADESIGN que recebe os briefings submetidos e é exibido no cabeçalho da pré-visualização do documento. |
| `APPS_SCRIPT_URL` | `string` | `""` (vazio por padrão) | Armazena a URL de um Web App do Google Apps Script. Se preenchida, o envio utiliza esse endpoint para gerar anexos `.DOCX` e `.PDF`. Se vazia, aciona automaticamente o envio via FormSubmit AJAX. |
| `WHATSAPP_NUMBER` | `string` | `"5531993436579"` | Número comercial da BADESIGN (DDI + DDD + número) utilizado para construir dinamicamente o link `https://wa.me/...` na Etapa 04. |
| `VALID_BR_DDDS` | `Set<string>` | Conjunto de 67 códigos DDD | Lista oficial dos DDDs brasileiros ativos (11 a 99) usada pela validação telefônica para rejeitar códigos de área inexistentes (ex.: `00`, `23`, `36`). |
| `VOICE_TONE_OPTIONS` | `Array<string>` | 9 opções de tom de voz | Lista que alimenta o elemento `<select>` de Tom de Voz no módulo de *Social Media*, incluindo a opção `"Personalizado"`. |
| `SERVICES` | `Array<Object>` | 5 objetos `{id, num, label, desc}` | Catálogo mestre das frentes de serviço exibidas na Etapa 01 (`branding`, `social_media`, `video`, `design`, `print`). Controla a ordem de exibição e os títulos em todo o sistema. |

---

## 2. Variáveis de Estado e Referências do DOM

| Identificador | Tipo | Escopo / Papel | Explicação Detalhada |
| :--- | :--- | :--- | :--- |
| `state` | `Object` | Estado Global da Aplicação | **Fonte única da verdade (*Single Source of Truth*)**. Armazena:<br>• `step` (`number`): etapa atual visível (1 a 4).<br>• `maxUnlockedStep` (`number`): maior etapa já alcançada pelo usuário.<br>• `selectedServices` (`Array<string>`): IDs das frentes selecionadas.<br>• `budget` (`string`): faixa de investimento escolhida na Etapa 04.<br>• `business` (`Object`): modelo (`B2C`/`B2B`), abrangência e faixa de preço.<br>• `details` (`Object`): sub-objetos (`branding`, `social_media`, `video`, `design`, `print`) que guardam todas as respostas específicas da Etapa 03. |
| `alertBar` | `HTMLElement` | Referência DOM (`#alertBar`) | Container da faixa superior de alertas de validação. |
| `alertText` | `HTMLElement` | Referência DOM (`#alertText`) | Elemento de texto interno onde as mensagens de erro são injetadas. |
| `headerStepNum` | `HTMLElement` | Referência DOM (`#headerStepNum`) | Indicador numérico (`01` a `04`) no canto superior direito do cabeçalho. |
| `btnToStep2` | `HTMLButtonElement` | Referência DOM (`#btnToStep2`) | Botão de avanço da Etapa 01 para a Etapa 02 (permanece `disabled` enquanto `selectedServices` estiver vazio). |
| `darkSubmitBand` | `HTMLElement` | Referência DOM (`#darkSubmitBand`) | Faixa escura inferior contendo o botão de envio final e ferramentas de exportação (visível apenas na Etapa 04). |

---

## 3. Funções do Sistema

### 3.1. Utilitários e Componentes de Interface

- **`escapeHtml(str)`**
  - **Parâmetros:** `str` (*string*) — texto bruto digitado pelo usuário.
  - **Retorno:** *string* sanitizada.
  - **Função:** Converte caracteres críticos (`&`, `<`, `>`, `"`) em entidades HTML seguras antes de inserir textos em `innerHTML`, prevenindo vulnerabilidades de Cross-Site Scripting (XSS).
- **`showAlert(msg)` e `hideAlert()`**
  - **Parâmetros:** `msg` (*string*) — texto do aviso.
  - **Função:** Exibe a barra de alerta no topo da tela com rolagem suave até ela (`showAlert`) ou a oculta (`hideAlert`).
- **`getSelectedServiceObjects()`**
  - **Retorno:** `Array<Object>` — subconjunto de `SERVICES`.
  - **Função:** Filtra o catálogo `SERVICES` retornando apenas os objetos completos das frentes cujos `id`s estão presentes em `state.selectedServices`, garantindo ordenação consistente.
- **`renderOptionButtons(container, options, currentVal, isMulti, onChange)`**
  - **Parâmetros:** `container` (*HTMLElement*), `options` (*Array*), `currentVal` (*string | Array*), `isMulti` (*boolean*), `onChange` (*Function*).
  - **Função:** Componente reutilizável que gera grupos de botões de seleção (estilo *chip* arquitetônico). Suporta tanto seleção única (rádio visual) quanto múltipla (checkbox visual), disparando o callback `onChange` a cada clique.

### 3.2. Validação e Segurança de Entrada

- **`isValidBrazilianPhone(value)`**
  - **Parâmetros:** `value` (*string*) — dígitos do telefone.
  - **Retorno:** *boolean*.
  - **Função:** Remove DDI `55` (se presente), verifica comprimento (10 ou 11 dígitos), bloqueia sequências repetidas (ex.: `99999999999`), valida se os 2 primeiros dígitos pertencem a `VALID_BR_DDDS` e exige o dígito `9` inicial para celulares de 11 dígitos ou dígitos `2–5` para fixos de 10 dígitos.
- **`isValidEmail(value)`**
  - **Parâmetros:** `value` (*string*) — endereço de e-mail.
  - **Retorno:** *boolean*.
  - **Função:** Verifica tamanho máximo (254 caracteres), ausência de espaços, presença única de `@`, validade da parte local e estrutura de domínio com TLD de pelo menos 2 letras.
- **`setFieldError(inputId, errorId, message)`**
  - **Função:** Adiciona ou remove a classe CSS `.is-invalid` no campo de entrada e exibe/oculta a mensagem de erro específica abaixo dele.
- **`validateWhatsappField()` e `validateEmailField()`**
  - **Retorno:** *boolean*.
  - **Função:** Orquestram a limpeza, validação e exibição de mensagens de erro específicas para os campos `#clientWhatsapp` e `#clientEmail`.
- **`setupContactFieldGuards()`**
  - **Função:** Anexa *event listeners* (`keydown`, `beforeinput`, `paste`, `input`, `blur`) aos campos de contato para impedir a digitação de letras no WhatsApp e validar os campos de forma reativa.

### 3.3. Renderização das Etapas e Módulos

- **`renderServiceList()`**
  - **Função:** Renderiza os 5 cartões clicáveis de serviço na Etapa 01, atualiza o resumo textual de frentes selecionadas e habilita/desabilita o botão `btnToStep2`.
- **`renderStep2Options()` e `renderBudgetOptions()`**
  - **Função:** Inicializam os grupos de botões de seleção única da Etapa 02 (*Modelo de atuação*, *Posicionamento de preço*, *Abrangência*) e da Etapa 04 (*Faixa de investimento*).
- **`renderStep3Modules()`**
  - **Função:** Constrói dinamicamente o conteúdo da Etapa 03 com base nas frentes escolhidas. Se houver 2 ou mais frentes, gera a barra `#quickNavBar` com botões de rolagem suave e invoca as funções específicas de cada módulo:
    - `renderBrandingModule(el)`: Renderiza campos de marca, 5 *sliders* de personalidade (atualizando `state.details.branding.sliders`) e 6 cartões de paletas cromáticas.
    - `renderSocialMediaModule(el)`: Renderiza plataformas, objetivos, seletor de tom de voz com lógica de exibição condicional para o campo `#sm_voice_custom`, tráfego pago e perguntas estratégicas.
    - `renderVideoModule(el)`: Renderiza status do material bruto, estágio de consciência, canais e diretrizes de gravação.
    - `renderDesignModule(el)`: Renderiza canais de aplicação, mensagem única, provas tangíveis e direção estética.
    - `renderPrintModule(el)`: Renderiza contextos físicos, sensação tátil, realidade de gráfica, durabilidade e situação do logotipo em vetor.

### 3.4. Consolidação, Navegação e Exportação

- **`getFrontRows(id)`**
  - **Parâmetros:** `id` (*string*) — identificador da frente.
  - **Retorno:** `Array<[string, string]>` — pares `[rótulo, valor]`.
  - **Função:** Traduz o estado interno de uma frente específica em linhas legíveis para exibição na tabela de revisão, e-mail e arquivo `.DOC`.
- **`collectData()`**
  - **Retorno:** `Object`.
  - **Função:** Lê todos os inputs da Etapa 02, etapa 04 e estado global, retornando um objeto consolidado contendo `date`, `servicesLabel`, `generalRows`, `frontSections` e `meta`.
- **`renderDocumentPreview()`**
  - **Função:** Injeta o HTML tabular completo do briefing dentro de `#docPreview` na Etapa 04 e atualiza o parâmetro `?text=` do botão `#btnWhatsApp`.
- **`buildPlainText(data)` e `buildDocumentHtml(data)`**
  - **Função:** Formatam o objeto retornado por `collectData()` em texto puro (`buildPlainText`, usado na cópia e corpo de auto-resposta) ou em HTML estruturado com namespaces XML do Microsoft Office (`buildDocumentHtml`, usado para gerar o arquivo Word).
- **`downloadDocFile(data)`**
  - **Função:** Cria um objeto `Blob` UTF-8 com BOM (`\ufeff`) e MIME type `application/msword`, gerando o download imediato do arquivo `Briefing_BADESIGN_<marca>.doc`.
- **`validateStep(stepNum)` e `goToStep(target)`**
  - **Função:** `validateStep` verifica se a etapa atual cumpre todos os requisitos antes de permitir o avanço. `goToStep` gerencia a transição visual entre as seções `#step1` a `#step4`, atualiza os indicadores do cabeçalho e dispara a renderização das etapas 03 e 04.
