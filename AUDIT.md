# Auditoria do site — 28 de outubro de 2026

## Resultado

O site está tecnicamente consistente para uma presença institucional informativa e, na versão auditada, não apresenta promessas de resultado, divulgação de preços, comparação com outros profissionais, relatos de êxito, linguagem de urgência ou chamadas incompatíveis com a sobriedade esperada da publicidade jurídica. Testes automatizados e navegação em Chrome real, nos tamanhos desktop e celular, não identificaram erros de JavaScript, recursos ausentes, falhas nas interações principais ou estouro horizontal.

Esta análise é uma revisão técnica e editorial baseada nas regras públicas vigentes. Ela não substitui parecer jurídico formal nem validação do Tribunal de Ética e Disciplina da OAB.

## Pontos verificados

- Identificação da sociedade sob registro OAB/SP nº 8.870 e das profissionais com suas respectivas inscrições.
- Caráter informativo das áreas de atuação, do ICosta Atlas e do ICosta Lente.
- Avisos de que o conteúdo não constitui consulta jurídica e de que resultados dependem do caso concreto.
- Um único contato principal no cabeçalho, sem pressão, promessa ou captação indevida.
- Ausência de preços, gratuidade promocional, comparações, rankings, garantias e exposição de casos concretos.
- Endereço, CEP, horário de atendimento, telefone do escritório e demais canais de contato consistentes.
- Aviso de privacidade com finalidades, retenção, acesso restrito e canal para exercício de direitos previstos na LGPD.
- Estrutura de títulos, descrição, dados estruturados, indexação, compartilhamento social e SEO local.
- Navegação por teclado, foco visível, painéis identificados e diálogos com rótulos acessíveis.
- Layout responsivo em tela ampla e celular.
- Recursos visuais e fontes servidos pelo próprio site, reduzindo dependências externas.
- Ausência de formulários, banco de dados, autenticação própria, dependências de terceiros e conteúdo inserido pelo visitante, mantendo pequena a superfície de ataque.
- JavaScript sem `eval`, `innerHTML`, `document.write` ou outros pontos comuns de injeção de código.
- Links externos abertos com isolamento `noopener noreferrer`.

## Melhorias aplicadas nesta auditoria

- Título e metadados ajustados para advocacia em São José dos Campos.
- Dados estruturados enriquecidos com mapa, imagem e identificador da organização.
- Domínio definitivo `https://icosta.adv.br/` preparado no canonical, Open Graph, Twitter Card, JSON-LD, sitemap, robots e `security.txt`, sem publicação ou alteração de DNS.
- Cartão social próprio em 1200 × 630 pixels, com identidade da marca e texto legível em compartilhamentos.
- Dados estruturados ampliados com área atendida em São José dos Campos e vínculo das profissionais com o escritório.
- Fontes passaram a ser hospedadas localmente, com as respectivas licenças.
- Painéis interativos e janelas receberam identificação semântica para tecnologias assistivas.
- Navegação móvel e janelas laterais receberam contenção de foco.
- Aviso de privacidade foi ampliado com finalidade, retenção e direitos do titular.
- Verificação automatizada passou a detectar mais alegações de risco na publicidade jurídica.
- JavaScript inicial do tema foi movido para arquivo externo, permitindo bloquear scripts inline com CSP.
- Política de Segurança de Conteúdo restrita a recursos do próprio site, sem `unsafe-inline` ou `unsafe-eval`.
- Entrega migrada de hospedagem estática para um Worker mínimo que aplica cabeçalhos contra clickjacking, MIME sniffing, vazamento de referência e acesso a recursos sensíveis do navegador em todas as respostas.
- Canal padronizado `.well-known/security.txt` criado para comunicação responsável de vulnerabilidades.
- Verificação automatizada ampliada para barrar regressões de CSP, cabeçalhos, scripts inline e pontos de injeção no DOM.
- Build do Worker normalizado para produzir o mesmo conteúdo com quebras de linha Windows ou Unix.
- Regras de final de linha e arquivos binários documentadas em `.gitattributes`.

## Informações ainda pendentes

Os itens abaixo não impedem o funcionamento do site, mas aumentariam confiança, autoridade institucional e precisão comercial quando confirmados:

- Mini-biografias das profissionais.
- Foto profissional da Dra. Simone da Costa e Silva.
- Histórico confirmado pelo proprietário em 15/12/2026: o escritório foi fundado em 2005 (referências a 1982 removidas do site).
- Confirmação se “ICosta Advocacia e Consultoria Jurídica” corresponde ao nome empresarial registrado ou apenas à assinatura de marca.
- Confirmação de eventual atendimento fora de São José dos Campos e disponibilidade de atendimento on-line.
- Link direto do perfil oficial no Google Maps/Google Business.
- Vinculação futura do domínio `icosta.adv.br` ao projeto Sites e configuração dos registros web no DNS; em 28/10/2026 o domínio não possuía registro A/AAAA, e `www.icosta.adv.br` não existia. Os registros de e-mail permaneciam configurados.
- Decisão e autorização expressa para tornar o site público. Nesta revisão, por solicitação do proprietário, o projeto não foi publicado.
- Nova confirmação dos cabeçalhos de segurança depois de qualquer mudança de plataforma ou domínio.
- Validação manual final com teclado e leitor de tela no endereço público.

## Risco residual

Nenhum site pode ser declarado “totalmente seguro”. A versão atual foi endurecida para o seu perfil estático e não identificamos vulnerabilidades exploráveis no código revisado. A segurança final também depende da plataforma de hospedagem, do DNS, das contas administrativas e da aplicação efetiva dos cabeçalhos pelo servidor. Recomenda-se manter autenticação multifator nas contas de domínio e hospedagem, usar acesso mínimo e refazer a varredura após qualquer integração, formulário, analytics ou código de terceiros.

## Referências oficiais consultadas

- [Provimento OAB nº 205/2021 — publicidade e informação da advocacia](https://www.oab.org.br/leisnormas/legislacao/provimentos/205-2021)
- [Código de Ética e Disciplina da OAB — Resolução nº 02/2015](https://www.oab.org.br/leisnormas/legislacao/resolucoes/02-2015)
- [Guia orientativo da ANPD sobre cookies e proteção de dados pessoais](https://www.gov.br/anpd/pt-br/centrais-de-conteudo/materiais-educativos-e-publicacoes/guia_orientativo_cookies_e_protecao_de_dados_pessoais)
