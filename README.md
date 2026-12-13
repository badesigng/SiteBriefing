Sistema de Briefing Editorial · BADESIGN
Aplicação web front-end (HTML5, CSS3 e JavaScript Vanilla) desenvolvida para coleta estruturada de briefings criativos e estratégicos da BADESIGN. O sistema opera de forma dinâmica em 4 etapas, adaptando o formulário de acordo com as frentes de serviço selecionadas pelo cliente e consolidando as respostas em um documento pronto para envio por e-mail ou exportação local.
---
📁 Estrutura de Arquivos
```text
badesign_briefing_project/
├── index.html                  # Estrutura semântica HTML5, meta tags de privacidade/anti-IA e containers das 4 etapas
├── styles.css                  # Design tokens (estética editorial suíça), layout responsivo e regras de impressão (@media print)
├── script.js                   # Gerenciamento de estado, validação de dados, renderização dinâmica e exportação/envio
├── robots.txt                  # Diretivas complementares para bloqueio de rastreadores de busca e modelos de IA
├── README.md                   # Documentação geral de funcionamento e guia de uso
├── REQUISITOS.md               # Especificação de Requisitos Funcionais (RF) e Não Funcionais (RNF)
└── REFERENCIA_TECNICA.md       # Dicionário unificado de constantes, variáveis de estado e funções do sistema
```
---
🚀 Funcionalidades Principais
Seleção Múltipla de Frentes (Etapa 01):
Permite escolher simultaneamente entre 5 áreas: Branding, Social Media, Videomaker / Edição de vídeo, Design e Papelaria / Print Designs.
Diagnóstico Estratégico e Validação Rigorosa (Etapa 02):
Coleta dados de contato com máscara numérica em tempo real para WhatsApp (validando DDI 55, DDDs brasileiros ativos da ANATEL e formato de celular/fixo) e validação sintática de e-mail.
Formulários Dinâmicos Especializados (Etapa 03):
Renderiza apenas os módulos correspondentes às frentes escolhidas na Etapa 01.
Inclui sliders de personalidade de marca e seletor visual de paletas cromáticas (Branding), campo condicional para tom de voz personalizado (Social Media) e barra de atalhos rápida quando 2 ou mais frentes são selecionadas.
Revisão Consolidada, Envio Oficial e Exportação (Etapa 04):
Gera uma pré-visualização tabular completa do briefing.
Envio Oficial: Suporta integração dupla — via Google Apps Script (envio com anexos `.DOCX` e `.PDF` automáticos) ou fallback nativo via FormSubmit AJAX (envio direto para `badesign.g@gmail.com` com cópia automática para o cliente).
Exportação Local: Permite baixar arquivo `.DOC` (compatível com Microsoft Word), imprimir/salvar `.PDF` limpo via `@media print`, copiar o texto estruturado ou notificar via WhatsApp com mensagem pré-preenchida.
Privacidade e Bloqueio de Indexação:
Inclui meta tags (`noindex, nofollow, noarchive, nosnippet, noimageindex`) direcionadas a buscadores tradicionais (Google, Bing) e crawlers de treinamento de Inteligência Artificial (`GPTBot`, `Google-Extended`, `ClaudeBot`, `CCBot`, `Bytespider`, `PerplexityBot`), reforçadas pelo arquivo `robots.txt`.
---
🛠️ Como Usar e Configurar
1. Execução Local ou Hospedagem Estática
Como o projeto não possui dependências externas de build (Node/Webpack), basta hospedar todos os arquivos no mesmo diretório em qualquer servidor web estático (GitHub Pages, Vercel, Netlify, Hostinger, etc.) ou abrir o arquivo `index.html` diretamente em um navegador moderno.
2. Configuração do Envio Automático (Opcional)
No início do arquivo `script.js`:
`TARGET_EMAIL`: Já configurado como `"badesign.g@gmail.com"`. Altere caso deseje redirecionar os briefings para outro endereço.
`WHATSAPP_NUMBER`: Configurado como `"5531993436579"` (DDI + DDD + Número, apenas dígitos).
`APPS_SCRIPT_URL`: Por padrão está vazio (`""`), ativando automaticamente o envio via FormSubmit. Caso publique um Web App no Google Apps Script para gerar arquivos `.DOCX` e `.PDF` em nuvem, cole a URL gerada dentro desta constante.
3. Fontes Institucionais
O CSS busca localmente pela família tipográfica `"Artific"` na pasta `./fonts/` (`Artific-Regular.woff2`, `Artific-Medium.woff2`, `Artific-Bold.woff2`). Caso a pasta `./fonts/` não esteja presente no servidor, o sistema aplica automaticamente o fallback `"Space Grotesk"` carregado via Google Fonts sem perda visual.

---
✉️ Configuração do Google Apps Script (`Codigo.gs`)
O arquivo `Codigo.gs` incluído no repositório permite receber o briefing enviado pelo site, gerar automaticamente um documento formatado no Google Docs, exportá-lo em `.PDF` e `.DOCX` reais e enviá-los por e-mail para `badesign.g@gmail.com` e para o e-mail do cliente.
Passo a passo para ativar:
Acesse script.google.com logado na conta `badesign.g@gmail.com` e clique em Novo projeto.
Apague o código inicial e cole todo o conteúdo do arquivo `Codigo.gs`.
Clique em Implantar → Nova implantação.
Em Selecionar tipo, escolha App da Web.
Configure:
Executar como: `Eu (badesign.g@gmail.com)`
Quem pode acessar: `Qualquer pessoa`
Clique em Implantar, autorize as permissões do Google Docs, Drive e Gmail (avançar → acessar projeto) e copie a URL do app da Web gerada.
Abra o arquivo `script.js`, cole a URL dentro da constante `APPS_SCRIPT_URL` e faça o push para o GitHub (a Vercel atualizará o site automaticamente):
```javascript
   const APPS_SCRIPT_URL = "https://script.google.com/macros/s/SEU_ID_AQUI/exec";
   ```
