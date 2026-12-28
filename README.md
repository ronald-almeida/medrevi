# Extensive R1

Extraia o ZIP e envie o conteúdo para a raiz de um repositório GitHub. Na Vercel, importe o repositório com o preset Other, sem comando de build ou diretório de saída personalizado. Use Node.js 22 ou 24.

Em Settings → Environment Variables, configure no ambiente de produção e faça um novo deploy se necessário.

- NEXUM_CHAT_ID — ID da conta para X-API-Chat-Id.
- NEXUM_CREDENTIAL — credencial fixa X-API-Credential. Nunca publique no GitHub.
- NEXUM_ORIGIN — origem HTTPS exata autorizada pela Nexum Pay, sem caminho ou barra final. Solicite a inclusão do domínio ao provedor se necessário.

Acesse / ou /r1/obrigado-extensive-r1/. Antes da divulgação, valide os preços, o termo de adesão, a política de privacidade e a garantia de sete dias. Faça um teste controlado com dados autorizados e confira o recebedor e o valor no banco. Configure limite de requisições para POST /api/pix no firewall da Vercel.

O telefone é validado localmente. Nome, CPF e e-mail seguem para o provedor. O projeto não mantém banco de pedidos nem histórico de aceite. A referência externa começa com o plano. Confira a liquidação no painel Nexum Pay antes de liberar o curso manualmente. Gerar o QR não confirma pagamento. Para automatizar matrículas será necessário integrar o sistema de alunos e verificar a liquidação.

Documentação https://app.botnexumpay.com/api/index.html
