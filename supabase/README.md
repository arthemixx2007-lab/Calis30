# Conta do Calis30 (piloto)

A conta é opcional. Sem configuração, nenhuma requisição de login é feita e o treino segue como visitante. O piloto não altera o site de produção.

- O Supabase Auth envia e valida um código de uso único; o app não recebe nem guarda senhas. A sessão desta versão fica na aba do navegador (recarregar preserva, fechar a aba encerra a sessão local).
- Só sessões de treino concluídas entram na nuvem. O XP é recalculado a partir delas. Peso, IMC, circunferências, fotos, perfil, ajustes e treino em andamento ficam fora da sincronização.
- O primeiro login mantém separado o histórico visitante. **Importar treinos deste aparelho** copia o histórico explícita e individualmente para a conta selecionada, sem apagar a cópia visitante.
- Cada sessão tem uma impressão digital estável. O banco aceita somente os próprios treinos de cada conta; sincronizações simultâneas ou repetidas não substituem treinos nem os duplicam. Treinos feitos offline numa conta logada ficam pendentes no aparelho até a conexão voltar.

## Habilitar em um projeto de teste

1. Crie ou selecione um projeto Supabase **separado** de produção. Aplique a migração em `migrations/202612030001_calis30_workouts.sql` e deixe a **Data API** habilitada para a tabela. A migração concede leitura e inserção só à conta dona de cada linha.
2. Habilite autenticação por e-mail. Configure os modelos **Confirm signup** e **Magic Link** com `{{ .Token }}` (sem usar `{{ .ConfirmationURL }}`), conforme [a documentação para código por e-mail](https://supabase.com/docs/guides/auth/auth-email-passwordless). Para destinatários fora da equipe do projeto, [configure um remetente SMTP próprio](https://supabase.com/docs/guides/auth/auth-smtp).
3. Preencha `account-config.json` com a origem HTTPS do projeto e sua chave pública `sb_publishable_…`. Nunca use chaves secretas, senhas SMTP ou `service_role` no Git, no arquivo de configuração ou no navegador. Publique a pasta apenas no ambiente de teste.
4. Confira o recebimento real do e-mail numa caixa de teste autorizada, login em dois aparelhos, sincronização offline e separação de contas. Antes de abrir a contas públicas, revise as políticas de privacidade e retenção, o processo de exclusão de registros e contas, os limites de envio e os controles antiabuso.

## Rodar os testes localmente

O teste do navegador usa e-mails fictícios e um provedor simulado local, sem enviar e-mails reais. O teste SQL executa a migração em PostgreSQL via PGlite, com duas contas fictícias.

Em uma cópia de trabalho, instale `playwright` e `@electric-sql/pglite` (por exemplo, no diretório pai do checkout), execute `npx playwright install chromium` e rode:

    node --test tests/account-model.cjs tests/account-sql.cjs
    node tests/account-browser.cjs
