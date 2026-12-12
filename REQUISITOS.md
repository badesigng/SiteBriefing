# Documento de Especificação de Requisitos · Sistema de Briefing BADESIGN

Este documento descreve os **Requisitos Funcionais (RF)** e **Requisitos Não Funcionais (RNF)** extraídos diretamente da arquitetura e lógica implementada no sistema de briefing da BADESIGN.

---

## 1. Requisitos Funcionais (RF)

| Código | Nome | Descrição Detalhada |
| :--- | :--- | :--- |
| **RF01** | **Seleção Múltipla de Frentes** | O sistema deve permitir que o usuário selecione de 1 a 5 frentes de projeto (*Branding*, *Social Media*, *Videomaker/Edição*, *Design*, *Papelaria/Print*) na Etapa 01, exibindo um contador dinâmico e bloqueando o avanço caso nenhuma frente esteja marcada. |
| **RF02** | **Navegação Progressiva e Desbloqueio** | O sistema deve dividir o preenchimento em 4 etapas sequenciais (`01. Projeto`, `02. Negócio`, `03. Detalhes`, `04. Revisão`), desbloqueando botões no cabeçalho apenas para etapas já alcançadas e permitindo o retorno livre para edição. |
| **RF03** | **Validação de Campos Obrigatórios** | Na Etapa 02, o sistema deve exigir o preenchimento de: *Nome completo*, *Empresa/Marca*, *WhatsApp*, *E-mail*, *Por que agora*, *Carro-chefe* e *Critério de sucesso*, exibindo alerta visual e focando no campo pendente em caso de omissão. |
| **RF04** | **Validação e Máscara de Telefone Brasileiro** | O campo *WhatsApp* deve bloquear a digitação ou colagem de caracteres não numéricos (limitado a 13 dígitos) e validar a existência do DDD brasileiro (lista ANATEL), DDI 55 opcional e estrutura de 10 (fixo) ou 11 dígitos (celular iniciado por 9). |
| **RF05** | **Validação Sintática de E-mail** | O campo *E-mail* deve validar em tempo real (após perda de foco ou correção) o formato `local@domínio.tld`, impedindo espaços, pontos consecutivos ou domínios inválidos. |
| **RF06** | **Renderização Dinâmica da Etapa 03** | O sistema deve gerar dinamicamente apenas os blocos de perguntas referentes às frentes escolhidas na Etapa 01, preservando os valores já digitados caso o usuário navegue entre etapas. |
| **RF07** | **Atalhos Rápidos entre Frentes** | Quando 2 ou mais frentes forem selecionadas, o sistema deve exibir uma barra de navegação rápida no topo da Etapa 03 para rolagem suave até cada módulo. |
| **RF08** | **Controles Interativos de Branding** | Na frente *Branding*, o sistema deve disponibilizar 5 escalas deslizantes (*sliders* de 0% a 100%) de personalidade de marca e seleção múltipla de paletas cromáticas com pré-visualização de cores (*swatches*). |
| **RF09** | **Campo Condicional de Tom de Voz** | Na frente *Social Media*, ao selecionar `"Personalizado"` no campo *Tom de voz*, o sistema deve revelar um campo de texto obrigatório para descrição manual. |
| **RF10** | **Pré-visualização Consolidada do Briefing** | Na Etapa 04, o sistema deve compilar todas as respostas gerais e específicas em uma visualização tabular estruturada, atualizada em tempo real caso o usuário altere a faixa de investimento ou observações adicionais. |
| **RF11** | **Envio Assíncrono por E-mail** | O sistema deve enviar os dados consolidados via requisição HTTP `POST` (utilizando Google Apps Script quando configurado ou FormSubmit AJAX como padrão) para o e-mail da agência com cópia e resposta automática para o cliente, incluindo proteção *honeypot* contra spam. |
| **RF12** | **Exportação Local e Compartilhamento** | Na Etapa 04, o usuário deve poder: (a) baixar o briefing formatado em arquivo `.DOC`, (b) acionar a impressão/salvamento em `.PDF`, (c) copiar o conteúdo em texto simples para a área de transferência e (d) abrir o WhatsApp da BADESIGN com mensagem contextualizada. |

---

## 2. Requisitos Não Funcionais (RNF)

| Código | Categoria | Descrição Detalhada |
| :--- | :--- | :--- |
| **RNF01** | **Privacidade e Bloqueio de Indexação** | As páginas devem conter diretivas explícitas (`noindex, nofollow, noarchive, nosnippet, noimageindex`) em meta tags HTML e regras em `robots.txt` para impedir indexação por buscadores (Google, Bing) e coleta de dados por *crawlers* de Inteligência Artificial (GPTBot, Google-Extended, ClaudeBot, CCBot, etc.). |
| **RNF02** | **Conformidade com LGPD** | O sistema deve exibir aviso transparente na tela de envio informando que os dados coletados são confidenciais e usados exclusivamente para atendimento e elaboração de proposta comercial, orientando o usuário a não inserir senhas. |
| **RNF03** | **Segurança contra XSS** | Todo conteúdo inserido pelo usuário e reinjetado no DOM (inputs, seletores e tabela de pré-visualização) deve passar por sanitização (`escapeHtml`) para prevenir execução de scripts maliciosos. |
| **RNF04** | **Arquitetura Desacoplada e Zero Dependências** | O código deve ser separado em camadas distintas (`index.html`, `styles.css`, `script.js`), desenvolvido em JavaScript puro (ES6+) sem dependência de *frameworks* externos, permitindo hospedagem estática imediata. |
| **RNF05** | **Identidade Visual Editorial e Tipografia** | A interface deve seguir o padrão editorial minimalista da BADESIGN (paleta `#e5ece7`, `#171717` e destaque `#6841c1`), utilizando a fonte local `Artific` com carregamento assíncrono (`font-display: swap`) e *fallback* imediato para `Space Grotesk` e `Inter`. |
| **RNF06** | **Responsividade Mobile-First** | O layout deve adaptar grades de 2 colunas, tabelas de revisão e barras de ação para coluna única em telas inferiores a `820px` de largura. |
| **RNF07** | **Otimização para Impressão (`@media print`)** | Ao acionar a impressão ou exportação para PDF do navegador, cabeçalhos, botões de navegação e faixas escuras (`.no-print`) devem ser ocultados, exibindo apenas o documento consolidado em fundo branco de alto contraste. |
| **RNF08** | **Acessibilidade (WAI-ARIA)** | Elementos dinâmicos de alerta e contadores devem utilizar atributos `role="alert"`, `aria-live="polite"`, `aria-pressed` e associação explícita entre `<label>` e campos de formulário. |
