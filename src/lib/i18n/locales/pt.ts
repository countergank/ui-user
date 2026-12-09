import type {
  AuthTranslationTree,
  ConsoleTranslationTree,
  EmailTranslationTree,
  LandingTranslationTree,
  ProfileTranslationTree,
  SessionsTranslationTree,
  TranslationTree,
  UsersTranslationTree,
} from "./en";

export const pt: {
  common: TranslationTree;
  auth: AuthTranslationTree;
  landing: LandingTranslationTree;
  console: ConsoleTranslationTree;
  users: UsersTranslationTree;
  email: EmailTranslationTree;
  profile: ProfileTranslationTree;
  sessions: SessionsTranslationTree;
} = {
  common: {
    meta: {
      productName: "Countergank User",
    },
    routes: {
      home: {
        title: "Início",
      },
      about: {
        title: "Sobre",
      },
      fallback: {
        title: "Página",
      },
    },
    shell: {
      skipLink: "Pular para o conteúdo principal",
      productLabel: "Frontend padrão",
      navigation: {
        main: "Navegação principal",
        footer: "Navegação do rodapé",
      },
      nav: {
        home: "Início",
        about: "Sobre",
      },
      language: {
        switch: "Mudar idioma",
      },
      theme: {
        switchTo: "Mudar para {{mode}}",
        group: "Tema",
        system: "Automático",
        light: "Claro",
        dark: "Escuro",
      },
      loading: "Carregando página…",
      footerLabel: "Modelo de frontend padrão",
      routeAnnouncer: {
        loaded: "Página {{title}} carregada",
      },
    },
    error: {
      traceId: {
        copy: "Copiar identificador de rastreio",
        copyFailed: "Falha ao copiar",
        copied: "Copiado",
      },
      genericTitle: "Algo deu errado",
      genericMessage: "Ocorreu um erro inesperado.",
      statusTitle: "Erro {{status}}",
      routeFallbackMessage: "Não foi possível carregar a página solicitada.",
      dataFetchTitle: "Não foi possível carregar os dados",
      retry: "Tentar novamente",
      family: {
        request: "Não foi possível concluir a operação.",
        server: "Ocorreu um erro do servidor. Tente novamente.",
      },
      ua: {
        "UA-COM-001": "Algo deu errado do nosso lado. Tente novamente.",
        "UA-COM-002": "O item solicitado não existe.",
        "UA-COM-003": "Este nome já está em uso.",
        "UA-COM-004": "Este e-mail já está em uso.",
        "UA-COM-005": "Alguns campos precisam de atenção.",
        "UA-APP-001": "Ocorreu um erro do aplicativo.",
        "UA-APP-002": "A versão solicitada não existe.",
        "UA-APP-003": "Um serviço está temporariamente indisponível. Tente novamente em instantes.",
        "UA-USR-001": "Esse usuário não existe.",
        "UA-USR-002": "Esse usuário já foi excluído.",
        "UA-USR-003": "A senha atual está incorreta.",
        "UA-USR-004": "Esse e-mail já está registrado.",
        "UA-USR-005": "Esse formato de arquivo não é permitido. Use uma imagem JPG, PNG ou WebP.",
        "UA-USR-006": "O arquivo é grande demais. Ele deve ter 2 MB ou menos.",
        "UA-RBAC-001": "Este perfil está atribuído a um ou mais usuários e não pode ser removido.",
        "UA-AUTH-001": "Este e-mail ou nome de usuário já está em uso.",
        "UA-AUTH-002": "E-mail ou senha incorretos.",
        "UA-AUTH-003":
          "A conta foi temporariamente bloqueada após várias tentativas. Tente novamente mais tarde.",
        "UA-AUTH-004": "Esta conta está inativa. Contate um administrador.",
        "UA-AUTH-005": "O link de redefinição de senha é inválido ou expirou.",
        "UA-AUTH-006": "O link de verificação é inválido ou expirou.",
        "UA-AUTH-007": "O link de confirmação é inválido ou expirou.",
        "UA-AUTH-008": "Não há troca de e-mail pendente.",
        "UA-AUTH-009": "Sua sessão expirou. Entre novamente.",
        "UA-AUTH-010": "O código de troca de e-mail é inválido ou expirou.",
        "UA-AUTH-011": "O prazo para reverter a troca de e-mail expirou.",
        "UA-AUTH-012": "Não há um registro de segundo fator pendente.",
        "UA-AUTH-013": "O código de segundo fator é inválido.",
        "UA-AUTH-014": "Seu desafio de segundo fator expirou. Entre novamente.",
        "UA-SEC-001": "Sua sessão é inválida ou expirou. Entre novamente.",
        "UA-SEC-002": "Você não tem permissão para fazer isso.",
        "UA-EML-001": "Já existe um modelo com esse slug.",
        "UA-EML-002": "Esse modelo não existe.",
        "UA-EML-003": "O arquivo do modelo padrão não foi encontrado.",
        "UA-PAR-001": "Esse parâmetro não existe.",
        "UA-PAR-002": "Este parâmetro é definido pelo ambiente e não pode ser alterado aqui.",
        "UA-PAR-003": "O valor deste parâmetro é inválido.",
      },
    },
    sample: {
      initialized: "A internacionalização está pronta.",
    },
    ui: {
      close: "Fechar",
      breadcrumb: {
        label: "Trilha de navegação",
        more: "Mais",
      },
      pagination: {
        label: "Paginação",
        previous: "Anterior",
        next: "Próxima",
        morePages: "Mais páginas",
      },
      list: {
        filters: {
          all: "Todos",
        },
        pending: "Pendente de implementação",
        refresh: "Atualizar",
        clear: "Limpar filtros",
        empty: "Nenhum resultado",
        sort: {
          by: "Ordenar por {{column}}",
        },
        pagination: {
          summary: "Mostrando {{from}} - {{to}} de {{total}}",
          previous: "Página anterior",
          next: "Página seguinte",
          page: "Ir para a página {{page}}",
        },
      },
    },
  },
  landing: {
    title: "Countergank User",
    subtitle:
      "Um console open source para gerenciar os usuários, papéis e permissões de uma API da countergank.",
    nav: {
      label: "Navegação pública",
      home: "Início",
      product: "Produto",
      capabilities: "Capacidades",
      security: "Segurança",
      sectionsLabel: "Seções",
      about: "Sobre",
      signIn: "Entrar",
    },
    footer: {
      docs: "Documentação",
      repository: "Repositório",
      license: "Licença",
      copyright: "© {{year}} Countergank · Argentina",
      github: "GitHub",
    },
    about: {
      title: "Sobre",
      standards: {
        title: "Como este projeto é construído",
        body: "O repositório carrega as regras que segue. Leia antes de contribuir.",
        adr: "Decisões de arquitetura",
        patterns: "Padrões de componentes",
        accessibility: "Acessibilidade",
        testing: "Testes",
      },
      contribute: {
        title: "Contribuir",
        body: "Issues e pull requests são bem-vindos. O fluxo de branches, as convenções de commit e o gate de review estão documentados no repositório.",
        cta: "Abrir uma issue",
      },
      body: "Countergank User faz parte do stack open source da countergank: o frontend da API de usuários, construído com o molde padrão de frontend (React 19, Vite, TypeScript estrito). Este repositório também guarda os padrões que o projeto segue — ADRs, padrões de componentes, acessibilidade, tratamento de erros e regras de testes — em docs/.",
    },
    capabilities: {
      eyebrow: "Capacidades",
      heading: "O que o backend já resolve",
      lead: "Nada disso é uma maquete: são endpoints em produção",
      items: {
        rbac: {
          title: "RBAC granular",
          description:
            "22 permissões em 2 categorias e papéis editáveis. Cada ação é autorizada por permissão, não por papel hardcoded.",
        },
        audit: {
          title: "Auditoria rastreável",
          description:
            "Cada request deixa correlationId, usuário, método, endpoint, status e duração. Com before/after da mudança.",
        },
        sessions: {
          title: "Sessões revogáveis",
          description:
            "sessionEpoch monotônico: encerrar todas as sessões invalida cada refresh token emitido antes, sem TTL.",
        },
        email: {
          title: "E-mail transacional",
          description:
            "Modelos com slug, variáveis e estado. Envio por modelo ou direto, com log por provedor.",
        },
        i18n: {
          title: "i18n a quente",
          description:
            "Traduções recarregáveis sem reiniciar o serviço (nestjs-i18n), com mensagens de erro localizadas.",
        },
        params: {
          title: "Parâmetros vivos",
          description:
            "SMTP, provedor de e-mail, resend e throttler configuráveis por grupo e chave, sem redeploy.",
        },
      },
    },
    security: {
      eyebrow: "Segurança",
      heading: "O modelo de ameaça está no design, não no README.",
      lead: "Access curto, refresh com epoch verificável.",
      items: {
        jwt: {
          title: "JWT + refresh",
          description: "Access curto, refresh verificável por epoch.",
        },
        lockout: {
          title: "Lockout por tentativas",
          description: "lockedUntil por conta contra força bruta.",
        },
        emailChange: {
          title: "Troca de e-mail em 2 etapas",
          description: "Token de confirmação e reversão.",
        },
      },
    },
    cta: {
      heading: "Começamos pelos seus usuários?",
      lead: "Entre com sua conta de administrador ou peça acesso ao time.",
    },
    hero: {
      eyebrow: "Plataforma de administração de usuários",
      headline: "Permissões reais, sessões controladas, tudo auditado.",
      lead: "Um backend de gestão de usuários com RBAC de 22 permissões, revogação de sessões e auditoria por request. Este aplicativo é o console de administração.",
      ctaCapabilities: "Ver capacidades",
      chips: {
        jwt: "JWT + refresh",
        rbac: "RBAC 22 permissões",
        audit: "Auditoria por request",
      },
    },
    mock: {
      sidebar: {
        label: "GESTÃO",
        users: "Usuários",
        roles: "Papéis e permissões",
        audit: "Auditoria",
        settings: "Parâmetros",
      },
      search: {
        placeholder: "Buscar usuário…",
      },
      actions: {
        newUser: "Novo usuário",
      },
      kpi: {
        total: "TOTAL",
        totalValue: "1.248",
        active: "ATIVOS",
        activeValue: "1.187",
        blocked: "BLOQUEADOS",
        blockedValue: "12",
      },
      users: {
        ana: {
          name: "Ana Duarte",
          role: "admin",
        },
        marta: {
          name: "Marta Gómez",
          role: "user",
        },
        julian: {
          name: "Julián Pérez",
          role: "viewer",
        },
        diego: {
          name: "Diego Sosa",
        },
      },
      status: {
        active: "ativo",
        blocked: "bloqueado",
      },
    },
  },
  auth: {
    login: {
      title: "Entrar",
      subtitle: "Acesse com sua conta de administrador.",
      fields: {
        email: "Email",
        password: "Senha",
      },
      remember: "Lembrar de mim",
      forgotPassword: "Esqueceu sua senha?",
      orDivider: "ou",
      submit: "Entrar",
      createAccount: "Criar uma conta",
      createAccountHint: "O registro público ainda não está disponível.",
      legal: {
        prefix: "Ao continuar você aceita os",
        terms: "termos",
        middle: "e a",
        privacy: "política de privacidade",
      },
      footer: {
        copyright: "© {{year}} Countergank · Argentina",
        backToSite: "Voltar ao site",
      },
      brand: {
        eyebrow: "CONSOLE DE ADMINISTRAÇÃO",
        status: "API · operacional",
        headline: "Gerencie usuários sem perder o rastro de nada.",
        lead: "Cada cadastro, cada permissão e cada sessão encerrada fica registrada com seu correlationId.",
        bullets: {
          rbac: "RBAC de 22 permissões com papéis editáveis",
          audit: "Auditoria por request com correlationId",
          revocation: "Revogação de sessões por epoch",
          templates: "Modelos de e-mail e parâmetros editáveis em tempo real",
        },
        services: "MongoDB replica set · Redis · v1.1.0",
      },
      showPassword: "Mostrar senha",
      hidePassword: "Ocultar senha",
      errors: {
        invalidCredentials: "O email ou a senha estão incorretos.",
        locked: "Esta conta está bloqueada. Tente mais tarde.",
        inactive: "Esta conta está inativa.",
        rateLimited: "Muitas tentativas. Aguarde um momento e tente novamente.",
        emailRequired: "Informe seu e-mail.",
        emailInvalid: "Informe um e-mail válido.",
        passwordRequired: "Informe sua senha.",
      },
    },
    challenge: {
      title: "Verificação de segundo fator",
      subtitle:
        "Informe o código de 6 dígitos do seu app autenticador ou um código de recuperação.",
      fields: {
        code: "Código de verificação",
      },
      codeHint:
        "O código é renovado a cada 30 segundos. O desafio expira em 5 minutos. Você também pode usar um código de recuperação de 10 caracteres.",
      emailLink: "Não tenho meu dispositivo",
      emailSent: "Enviamos um código de 6 dígitos para o seu e-mail. Informe-o no campo acima.",
      emailResend: "Enviar o código por e-mail novamente",
      emailResendIn: "Enviar novamente em {{seconds}} s",
      emailWait: "O servidor ainda não aceita outro envio. Tente novamente em alguns segundos.",
      submit: "Verificar e entrar",
      backToLogin: "Voltar ao início de sessão",
      backConfirm: "Voltar? O código que você digitou será perdido.",
      expiredNotice: "Sua sessão de verificação expirou. Entre novamente com sua senha.",
      errors: {
        codeRequired: "Informe o código de verificação.",
        codeInvalid:
          "Informe o código de 6 dígitos do seu app ou um código de recuperação de 10 caracteres.",
      },
    },
    forgot: {
      title: "Esqueceu sua senha?",
      subtitle: "Informe seu e-mail e enviaremos um link para redefini-la.",
      fields: {
        email: "E-mail",
      },
      submit: "Enviar link",
      success:
        "Se o e-mail estiver registrado, você receberá em breve um link para redefinir a senha. Verifique sua caixa de entrada e o spam.",
      backToLogin: "Voltar para o login",
      errors: {
        rateLimited: "Muitas tentativas. Aguarde um momento e tente novamente.",
        emailRequired: "Informe seu e-mail.",
        emailInvalid: "Informe um e-mail válido.",
      },
    },
    reset: {
      title: "Redefinir senha",
      subtitle: "Escolha uma nova senha para a sua conta.",
      fields: {
        password: "Nova senha",
        confirm: "Confirmar senha",
      },
      passwordRules: {
        label: "A senha deve:",
        length: "Ter entre 8 e 64 caracteres",
        lowercase: "Ter pelo menos uma letra minúscula",
        uppercase: "Ter pelo menos uma letra maiúscula",
        digit: "Ter pelo menos um número",
        special: "Ter pelo menos um caractere especial",
        unique: "Evitar caracteres repetidos seguidos e sequências comuns",
      },
      submit: "Redefinir senha",
      success: "Sua senha foi redefinida. Agora você pode entrar com a nova.",
      backToLogin: "Ir para o login",
      requestNewLink: "Solicitar um novo link",
      invalidTokenTitle: "Link inválido",
      errors: {
        invalidToken: "O link para redefinir a senha é inválido ou já expirou.",
        expiredToken: "O link para redefinir a senha expirou. Solicite um novo.",
        mismatch: "As senhas não coincidem.",
      },
    },
    emailChange: {
      title: "Confirmar alteração de e-mail",
      success:
        "Seu e-mail foi alterado. Todas as suas sessões foram encerradas; entre com o novo endereço.",
      goToLogin: "Ir para entrar",
      invalidTokenTitle: "Link inválido",
      errors: {
        invalidToken: "O link de confirmação é inválido ou já expirou.",
      },
    },
    emailRevert: {
      title: "Reverter alteração de e-mail",
      success:
        "A alteração de e-mail foi revertida. Todas as suas sessões foram encerradas; entre com seu endereço anterior.",
      goToLogin: "Ir para entrar",
      invalidTokenTitle: "Link inválido",
      windowExpiredTitle: "Janela de reversão expirada",
      errors: {
        invalidToken: "O link de reversão é inválido ou já foi usado.",
        windowExpired:
          "A janela de reversão de 72 horas expirou. A alteração de e-mail permanece; contate um administrador se precisar desfazê-la.",
      },
    },
  },
  console: {
    nav: {
      label: "Seções do console",
      home: "Início",
      users: "Usuários",
      roles: "Papéis e permissões",
      sessions: "Sessões",
      audit: "Auditoria",
      emailTemplates: "Modelos de e-mail",
      deliveries: "Envios",
      parameters: "Parâmetros",
      i18n: "i18n",
      group: {
        management: "Gestão",
        system: "Sistema",
      },
      pending: "Em breve",
    },
    shell: {
      title: "Console Countergank",
      expandSidebar: "Expandir a navegação",
      collapseSidebar: "Recolher a navegação",
      notifications: "Notificações",
      searchLabel: "Busca global",
      searchPlaceholder: "Buscar nome, email ou @usuário",
      openMenu: "Abrir o menu de navegação",
      userMenu: "Menu do usuário",
      profile: "Meu perfil",
      signOut: "Sair",
    },
    placeholder: {
      title: "Ainda não construída",
      body: "O shell do console está pronto. Esta seção chega com o seu próprio ticket.",
    },
    forbidden: {
      title: "Acesso negado",
      message:
        "Seu papel não inclui esta seção. Se você acredita que deveria, peça a um administrador para revisar suas permissões.",
    },
  },
  users: {
    list: {
      side: {
        roles: {
          title: "Distribuição por papel",
          footnote: "Papéis de sistema · editáveis em Papéis e permissões",
        },
        audit: {
          title: "Auditoria recente",
          seeAll: "Ver tudo",
          m2: "há 2 min",
          m6: "há 6 min",
          m14: "há 14 min",
          m21: "há 21 min",
          m38: "há 38 min",
          m45: "há 45 min",
        },
      },
      pageShort: "pág",
      pageSize: "Itens por página",
      title: "Usuários",
      subtitle: "{{count}} contas · {{roles}} papéis de sistema · {{permissions}} permissões",
      footer: {
        range: "Mostrando {{from}} a {{to}} de {{total}}",
      },
      exportLabel: "Exportar CSV",
      pendingFeature: "Aguardando COU-347",
      kpi: {
        total: "Usuários totais",
        active: "Usuários ativos",
        blocked: "Usuários bloqueados",
        unverified: "Email sem verificar",
        totalHint: "+4,2% vs mês anterior",
        activeHint: "95,1% do total",
        blockedHint: "lockout por tentativas",
        unverifiedHint: "reenviar verificação",
      },
      columns: {
        user: "Usuário",
        verification: "Email",
        name: "Nome",
        email: "Email",
        userName: "Usuário",
        role: "Papel",
        status: "Status",
        createdAt: "Criado",
        actions: "Ações",
      },
      filters: {
        roles: "Papéis",
        all: "Todos",
        search: "Buscar usuários",
        role: "Papel",
        status: "Status",
        clear: "Limpar filtros",
      },
      empty: "Nenhum usuário encontrado",
      actions: {
        create: "Novo usuário",
        edit: "Editar",
        more: "Mais ações",
        view: "Ver detalhes",
        activate: "Ativar",
        deactivate: "Desativar",
        unlock: "Desbloquear",
        delete: "Excluir",
      },
      status: {
        blocked: "Bloqueado",
        active: "Ativo",
        inactive: "Inativo",
      },
      verification: {
        verified: "Verificado",
        pending: "Pendente",
      },
    },
    active: {
      confirmTitle: "Confirmar mudança de estado",
      confirmBody: "Esta ação alterará imediatamente o acesso de {{name}}.",
      deactivate: "Desativar",
      activate: "Ativar",
      success: "Estado do usuário atualizado.",
      selfBlocked: "Você não pode desativar o seu próprio usuário.",
    },
    unlock: {
      action: "Desbloquear",
      confirmTitle: "Confirmar desbloqueio de conta",
      confirmBody:
        "Esta ação restabelecerá imediatamente o acesso de {{name}} após as tentativas de login malsucedidas.",
      success: "Conta desbloqueada.",
      lockedSince: "Bloqueada",
      attempts: "Tentativas malsucedidas",
    },
    resetPassword: {
      action: "Redefinir senha",
      confirmTitle: "Confirmar redefinição de senha",
      confirmBody:
        "{{name}} receberá um email com um link para redefinir a senha; a atual permanece válida até que seja usada.",
      success: "Redefinição de senha enviada.",
    },
    resendVerification: {
      action: "Reenviar verificação",
      confirmTitle: "Confirmar reenvio de verificação",
      confirmBody: "{{name}} ({{email}}) receberá um novo email de verificação de conta.",
      success: "Email de verificação reenviado.",
    },
    delete: {
      action: "Excluir usuário",
      confirmTitle: "Excluir este usuário",
      confirmBody:
        "Esta ação é irreversível: a conta de {{name}} é excluída e não pode ser restaurada. Para confirmar, digite o email ou o nome de usuário dele.",
      confirmPhrase: "Email ou nome de usuário do usuário",
      useEmail: "Usar este email para confirmar",
      useUserName: "Usar este nome de usuário para confirmar",
      clickHint: "Toque no email ou no usuário para preencher a confirmação.",
      success: "Usuário excluído.",
      selfBlocked: "Você não pode excluir o seu próprio usuário.",
      errors: {
        notFound: "Este usuário não existe ou já foi excluído.",
        forbidden: "Você não tem a permissão user:delete para excluir usuários.",
      },
    },
    changeEmail: {
      action: "Alterar email",
      confirmTitle: "Alterar o email da conta",
      confirmBody:
        "O novo email substituirá {{email}} somente quando a pessoa o confirmar na sua caixa de entrada; até lá, o atual permanece válido.",
      label: "Novo email",
      fieldRequired: "Informe o novo email.",
      emailInvalid: "O email não tem um formato válido.",
      success: "Alteração de email solicitada.",
      pendingTitle: "Alteração pendente de confirmação",
      pendingBody: "Este usuário tem uma alteração de email pendente de confirmação por email.",
      cancelPending: "Cancelar alteração pendente",
      cancelSuccess: "Alteração de email pendente cancelada.",
    },
    detail: {
      title: "Detalhe do usuário",
      subtitle: "Ficha, permissões e ações administrativas",
      loading: "Carregando usuário…",
      fields: {
        name: "Nome",
        lastName: "Sobrenome",
        email: "Email",
        userName: "Usuário",
        role: "Papel",
        createdAt: "Criado",
        updatedAt: "Atualizado",
      },
      status: {
        active: "Ativo",
        inactive: "Inativo",
      },
      actions: {
        more: "Mais ações",
        edit: "Editar",
      },
      pending: "Pendente de implementação",
      back: "Voltar para a lista",
      notFound: "Este usuário não existe ou foi excluído.",
      profile: {
        title: "Perfil",
        updated: "atualizado {{value}}",
      },
      permissions: {
        title: "Permissões efetivas",
        count_one: "{{count}} permissão",
        count_other: "{{count}} permissões",
        empty: "Este usuário não tem permissões efetivas.",
        all: "Todas as permissões",
        resourceWildcard: "Todas as permissões de {{resource}}",
      },
      sessions: {
        title: "Sessões e segurança",
        hint: "GET /admin/users/:id/sessions",
        lastAccess: "Último acesso",
        activeDevices: "Sessões ativas",
        deviceCount_one: "{{count}} dispositivo",
        deviceCount_other: "{{count}} dispositivos",
        lock: "Bloqueio",
        noLock: "sem bloqueio",
        failedAttempts: "Tentativas malsucedidas",
        loading: "Carregando sessões…",
        error: "Não foi possível carregar as sessões.",
        forbidden: "Você não tem a permissão session:read para ver as sessões deste usuário.",
        empty: "Este usuário não tem sessões ativas.",
        listCaption: "Sessões ativas do usuário",
        columns: {
          device: "Dispositivo",
          ip: "IP",
          lastAccess: "Última atividade",
          action: "Ação",
        },
        startedAt: "Iniciada em {{date}}",
        expiresAt: "Expira em {{date}}",
        actions: {
          revoke: "Revogar",
          revoking: "Revogando…",
          cancel: "Cancelar",
        },
        confirm: {
          revoke: {
            title: "Revogar esta sessão",
            description:
              "O dispositivo revogado terá de iniciar sessão novamente para acessar a conta deste usuário.",
            action: "Revogar sessão",
          },
          closeAll: {
            title: "Encerrar todas as sessões",
            description:
              "Cada refresh token deste usuário é invalidado; todos os dispositivos dele terão de iniciar sessão novamente.",
            action: "Encerrar todas",
          },
        },
        success: {
          revoked: "Sessão revogada.",
          closedAll: "Todas as sessões foram encerradas.",
        },
        errors: {
          revokeFailure: "Não foi possível revogar a sessão. Tente novamente.",
          closeAllFailure: "Não foi possível encerrar as sessões. Tente novamente.",
        },
        closeAll: "Encerrar todas as sessões",
        closeAllHint: "POST /admin/users/:id/logout-all · invalida todos os refresh",
      },
      adminActions: {
        title: "Ações administrativas",
        unlock: "Desbloquear conta",
        deactivate: "Desativar usuário",
        resetPassword: "Redefinir senha",
        resendVerification: "Reenviar verificação",
        resendVerificationDisabled: "O email já está verificado",
        changeEmail: "Alterar email (2 passos)",
        delete: "Excluir usuário",
      },
      accountStatus: {
        title: "Estado da conta",
        pendingEmail: "Email pendente",
        passwordReset: "Reset de senha",
        verification: "Verificação",
        yes: "Sim",
        no: "Não",
      },
      activity: {
        title: "Atividade do usuário",
        viewAll: "Ver tudo",
      },
    },
    create: {
      title: "Novo usuário",
      subtitle: "Cadastra um novo usuário e atribui o papel dele.",
      groups: {
        identity: "Identidade",
        access: "Acesso",
      },
      fields: {
        name: "Nome",
        lastName: "Sobrenome",
        email: "Email",
        userName: "Usuário",
        password: "Senha",
        confirmPassword: "Confirmar senha",
        role: "Papel",
      },
      submit: "Salvar",
      cancel: "Cancelar",
      success: "Usuário criado.",
      showPassword: "Mostrar senha",
      hidePassword: "Ocultar senha",
      errors: {
        fieldRequired: "Este campo é obrigatório.",
        emailInvalid: "Informe um email válido.",
        emailTaken: "Esse email já está registrado.",
        userNameTaken: "Esse nome de usuário já está em uso.",
        weakPassword:
          "Use de 8 a 64 caracteres com pelo menos uma letra minúscula, uma maiúscula, um dígito e um caractere não alfanumérico (por exemplo #, - ou ñ), sem caracteres repetidos consecutivos nem sequências comuns.",
        passwordMismatch: "As senhas não coincidem.",
      },
      passwordStrength: {
        label: "Força da senha: {{strength}}",
        weak: "Fraca",
        medium: "Média",
        strong: "Forte",
      },
    },
    edit: {
      title: "Editar usuário",
      subtitle: "Atualiza o perfil e o papel deste usuário.",
      loading: "Carregando usuário…",
      groups: {
        identity: "Identidade",
        access: "Acesso",
      },
      fields: {
        name: "Nome",
        lastName: "Sobrenome",
        email: "Email",
        userName: "Usuário",
        role: "Papel",
      },
      roleImpact: "Alterar o papel pode alterar as permissões efetivas deste usuário.",
      submit: "Salvar",
      cancel: "Cancelar",
      success: "Usuário atualizado.",
      errors: {
        fieldRequired: "Este campo é obrigatório.",
        emailInvalid: "Informe um email válido.",
      },
    },
  },
  email: {
    templates: {
      title: "Modelos de email",
      subtitle: "{{count}} modelos no catálogo",
      columns: {
        name: "Modelo",
        subject: "Assunto",
        status: "Estado",
        version: "Versão",
        updatedAt: "Atualizado",
        actions: "Ações",
      },
      filters: {
        status: "Estado",
        all: "Todos",
        active: "Ativos",
        inactive: "Inativos",
        clear: "Limpar filtros",
      },
      empty: "Nenhum modelo encontrado",
      actions: {
        create: "Novo modelo",
        edit: "Editar",
        preview: "Pré-visualizar",
        test: "Envio de teste",
        delete: "Excluir",
      },
      status: {
        active: "Ativo",
        inactive: "Inativo",
      },
      editor: {
        createTitle: "Novo modelo",
        editTitle: "Editar modelo",
        name: "Nome",
        slug: "Slug",
        slugHint: "Identificador em minúsculas que a API usa, ex.: password-reset.",
        subject: "Assunto",
        body: "Corpo",
        variables: "Variáveis",
        variablesHint: "Use-as no assunto ou no corpo como {{variable}}.",
        variablesEmpty: "Nenhuma variável declarada.",
        addVariable: "Adicionar variável",
        active: "Ativo",
        save: "Salvar",
        saving: "Salvando…",
        cancel: "Cancelar",
        preview: "Pré-visualizar",
      },
      preview: {
        title: "Pré-visualização",
        sampleNote: "Renderizado com dados de exemplo.",
        close: "Fechar",
      },
      test: {
        title: "Enviar email de teste",
        description: "O modelo é renderizado com valores de exemplo e enviado a um destinatário.",
        to: "Destinatário",
        toPlaceholder: "nome@example.com",
        send: "Enviar",
        sending: "Enviando…",
        success: "Email de teste enviado para {{to}}.",
        emailInvalid: "Informe um email válido.",
      },
      delete: {
        title: "Excluir modelo",
        body: "Isso exclui definitivamente o modelo {{name}}. Os emails que o usam deixam de ser enviados.",
        confirm: "Excluir",
        cancel: "Cancelar",
      },
      success: "Modelo salvo.",
      deleteSuccess: "Modelo excluído.",
      errors: {
        fieldRequired: "Este campo é obrigatório.",
        slugInvalid: "Use minúsculas, números e hífens.",
        subjectRequired: "O assunto é obrigatório.",
        bodyRequired: "O corpo é obrigatório.",
      },
    },
  },
  profile: {
    view: {
      heading: "Meu perfil",
      title: "Dados pessoais",
      subtitle: "Suas informações pessoais da conta.",
      loading: "Carregando perfil…",
    },
    fields: {
      name: "Nome",
      lastName: "Sobrenome",
      email: "E-mail",
      readOnly: "Somente leitura",
    },
    actions: {
      changePhoto: "Alterar foto do perfil",
      edit: "Editar",
      save: "Salvar",
      cancel: "Cancelar",
    },
    success: {
      updated: "Perfil atualizado",
    },
    email: {
      title: "Alterar e-mail",
      description:
        "A alteração só surte efeito quando você a confirma pelo e-mail que enviamos ao novo endereço.",
      fields: {
        newEmail: "Novo e-mail",
        code: "Código",
        codeHint: "Código de 6 dígitos enviado ao seu e-mail atual.",
      },
      actions: {
        sendCode: "Enviar código",
        sendingCode: "Enviando código…",
        resendCode: "Reenviar código",
      },
      codeSent:
        "Enviamos um código ao seu e-mail atual. Digite-o abaixo para confirmar a alteração.",
      submit: "Enviar confirmação",
      successPending:
        "Enviamos um e-mail de confirmação. Verifique sua caixa de entrada para concluir a alteração.",
      errors: {
        invalid: "Informe um e-mail válido.",
        taken: "Este e-mail já está em uso.",
        sameEmail: "Este já é o seu e-mail. Informe um diferente.",
        codeInvalid: "O código é inválido ou expirou. Solicite um novo.",
        sendCodeFailure: "Não foi possível enviar o código. Tente novamente.",
      },
    },
    password: {
      title: "Alterar senha",
      description: "Escolha uma nova senha para a sua conta.",
      fields: {
        current: "Senha atual",
        new: "Nova senha",
        confirm: "Confirmar senha",
      },
      rules: {
        label: "A senha deve:",
        length: "Ter entre 8 e 64 caracteres",
        lowercase: "Ter pelo menos uma letra minúscula",
        uppercase: "Ter pelo menos uma letra maiúscula",
        digit: "Ter pelo menos um número",
        special: "Ter pelo menos um caractere especial",
        unique: "Evitar caracteres repetidos seguidos e sequências comuns",
      },
      submit: "Alterar senha",
      success: "Senha alterada.",
      errors: {
        currentIncorrect: "A senha atual está incorreta.",
        mismatch: "As senhas não coincidem.",
        changeFailure: "Não foi possível alterar a senha. Tente novamente.",
      },
    },
    photo: {
      title: "Enviar foto de perfil",
      description: "Sua nova foto aparece onde seu avatar for exibido.",
      file: "Arquivo de foto",
      hint: "JPG, PNG ou WebP, até 2 MB.",
      selected: "Selecionado: {{name}}",
      upload: "Enviar foto",
      uploading: "Enviando…",
      success: "Foto do perfil atualizada.",
    },
    twoFactor: {
      title: "Autenticação de dois fatores",
      status: {
        active: "Segundo fator ativo.",
        inactive: "Segundo fator inativo.",
      },
      actions: {
        enroll: "Configurar segundo fator",
        checkingState: "Verificando o estado…",
        enrolling: "Configurando…",
        retry: "Tentar novamente",
        continue: "Continuar",
        back: "Voltar",
        activate: "Confirmar código",
        activating: "Confirmando…",
        reenroll: "Começar de novo",
        title: "Ações do segundo fator",
      },
      qrLabel: "QR code para escanear com seu app autenticador",
      qrHint: "Escaneie-o com seu app autenticador para adicionar a conta.",
      secretLabel: "Código de configuração manual",
      steps: {
        ariaLabel: "Progresso do cadastramento",
        scan: "Escaneie o código",
        confirm: "Confirme com seu app",
      },
      secretWarning: "Salve este código agora: ele não será mostrado novamente.",
      copy: "Copiar código",
      copied: "Copiado",
      copyFailed: "Falha ao copiar",
      fields: {
        code: "Código de 6 dígitos",
        codeHint: "Digite o código exibido pelo seu app autenticador.",
      },
      activated: "Segundo fator ativado.",
      activatedDescription: "De agora em diante, entrar pedirá o código do seu app.",
      reenrollHint: "Inicie o registro novamente para obter um código novo.",
      enrollOffer: "Adicione um segundo fator para pedir o código do seu app a cada login.",
      stateUnavailable: "Não foi possível verificar o estado do segundo fator.",
      recovery: {
        title: "Códigos de recuperação",
        warning: "Guarde estes códigos agora: eles não serão exibidos novamente.",
        description:
          "Se você perder seu dispositivo autenticador, cada código permite entrar exatamente uma vez.",
        copyCode: "Copiar código",
        copyAll: "Copiar todos",
        copied: "Copiado",
        copyFailed: "Não foi possível copiar",
        savedLabel: "Guardei meus códigos em um lugar seguro",
        continue: "Continuar",
        remaining_one: "Você tem {{count}} código de recuperação restante.",
        remaining_other: "Você tem {{count}} códigos de recuperação restantes.",
        regenerate: "Regenerar códigos",
        regenerating: "Regenerando…",
        confirm: {
          title: "Regenerar códigos de recuperação",
          description:
            "Seus códigos atuais deixam de funcionar imediatamente e você receberá um conjunto novo exibido uma única vez.",
          passwordLabel: "Senha atual",
          passwordRequired: "Informe sua senha atual.",
          action: "Regenerar",
          cancel: "Cancelar",
        },
      },
      disable: {
        hint: "Você pode desativá-lo quando quiser: a conta volta a pedir apenas a senha.",
        action: "Desativar",
        title: "Desativar o segundo fator",
        description:
          "Para desativar, confirme sua senha atual e um código válido do seu app ou um dos seus códigos de recuperação. O segredo e todos os códigos são apagados.",
        passwordLabel: "Senha atual",
        codeLabel: "Código do app ou de recuperação",
        codeHint: "6 dígitos do seu app, ou um dos códigos de recuperação de 10 caracteres.",
        passwordRequired: "Informe sua senha atual.",
        codeRequired: "Informe o código do seu app ou um código de recuperação.",
        confirm: "Confirmar desativação",
        cancel: "Cancelar",
        disabling: "Desativando…",
        emailNotice: "Segundo fator desativado. Enviamos um email avisando a desativação.",
        errors: {
          passwordInvalid: "A senha atual está incorreta.",
        },
      },
      errors: {
        codeInvalid: "Digite o código de 6 dígitos do seu app.",
      },
    },
    errors: {
      saveFailure: "Não foi possível salvar o perfil. Tente novamente.",
      fieldRequired: "Este campo é obrigatório.",
    },
  },
  sessions: {
    view: {
      heading: "Minhas sessões",
      subtitle: "Dispositivos onde sua conta está conectada. Feche os que não reconhecer.",
      loading: "Carregando sessões…",
    },
    list: {
      title: "Sessões ativas",
      hint: "GET /auth/sessions",
      columns: {
        device: "Dispositivo",
        ip: "IP",
        lastAccess: "Última atividade",
        action: "Ação",
      },
      currentBadge: "Este dispositivo",
      currentHint: "A sessão com a qual você está conectado agora.",
      startedAt: "Iniciada em {{date}}",
      expiresAt: "Expira em {{date}}",
      footer: "{{count}} dispositivos ativos · revogar encerra o refresh token dessa sessão",
      empty: "Não há sessões ativas com sua conta.",
    },
    actions: {
      revoke: "Encerrar sessão",
      revoking: "Encerrando…",
      closeAll: "Encerrar todas",
      cancel: "Cancelar",
    },
    confirm: {
      revoke: {
        title: "Encerrar esta sessão",
        description:
          "O dispositivo encerrado terá que iniciar sessão novamente para acessar sua conta.",
        action: "Encerrar sessão",
      },
      current: {
        title: "Encerrar sua sessão atual",
        description:
          "Você será desconectado neste dispositivo e voltará à tela de início de sessão.",
        action: "Encerrar sessão",
      },
      closeAll: {
        title: "Encerrar todas as sessões",
        description:
          "Você será desconectado em todos os dispositivos, incluindo este, e voltará à tela de início de sessão.",
        action: "Encerrar todas",
      },
    },
    success: {
      revoked: "Sessão encerrada",
    },
    errors: {
      fetchFailure: "Não foi possível carregar as sessões. Tente novamente.",
      revokeFailure: "Não foi possível encerrar a sessão. Tente novamente.",
      closeAllFailure: "Não foi possível encerrar todas as sessões. Tente novamente.",
    },
  },
};
