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

export const es: {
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
        title: "Inicio",
      },
      about: {
        title: "Acerca de",
      },
      fallback: {
        title: "Página",
      },
    },
    shell: {
      skipLink: "Saltar al contenido principal",
      productLabel: "Frontend estándar",
      navigation: {
        main: "Navegación principal",
        footer: "Navegación del pie de página",
      },
      nav: {
        home: "Inicio",
        about: "Acerca de",
      },
      language: {
        switch: "Cambiar idioma",
      },
      theme: {
        switchTo: "Cambiar a {{mode}}",
        group: "Tema",
        system: "Automático",
        light: "Claro",
        dark: "Oscuro",
      },
      loading: "Cargando página…",
      footerLabel: "Plantilla de frontend estándar",
      routeAnnouncer: {
        loaded: "Página {{title}} cargada",
      },
    },
    error: {
      traceId: {
        copy: "Copiar identificador de traza",
        copyFailed: "No se pudo copiar",
        copied: "Copiado",
      },
      genericTitle: "Algo salió mal",
      genericMessage: "Ocurrió un error inesperado.",
      statusTitle: "Error {{status}}",
      routeFallbackMessage: "No se pudo cargar la página solicitada.",
      dataFetchTitle: "No se pudieron cargar los datos",
      retry: "Reintentar",
      family: {
        request: "No se pudo completar la operación.",
        server: "Ocurrió un error del servidor. Probá de nuevo.",
      },
      ua: {
        "UA-COM-001": "Ocurrió un problema de nuestro lado. Probá de nuevo.",
        "UA-COM-002": "El elemento solicitado no existe.",
        "UA-COM-003": "Ese nombre ya está en uso.",
        "UA-COM-004": "Ese email ya está en uso.",
        "UA-COM-005": "Algunos campos necesitan atención.",
        "UA-APP-001": "Ocurrió un error de la aplicación.",
        "UA-APP-002": "La versión solicitada no existe.",
        "UA-APP-003": "Un servicio no está disponible por el momento. Probá de nuevo en un rato.",
        "UA-USR-001": "Ese usuario no existe.",
        "UA-USR-002": "Ese usuario ya fue eliminado.",
        "UA-USR-003": "La contraseña actual es incorrecta.",
        "UA-USR-004": "Ese email ya está registrado.",
        "UA-USR-005": "Ese formato de archivo no está permitido. Usa una imagen JPG, PNG o WebP.",
        "UA-USR-006": "El archivo pesa demasiado. Debe pesar 2 MB o menos.",
        "UA-RBAC-001": "Este rol está asignado a uno o más usuarios y no puede eliminarse.",
        "UA-AUTH-001": "Ese email o nombre de usuario ya está en uso.",
        "UA-AUTH-002": "Email o contraseña incorrectos.",
        "UA-AUTH-003":
          "La cuenta quedó bloqueada temporalmente por intentos fallidos. Probá de nuevo más tarde.",
        "UA-AUTH-004": "Esta cuenta está inactiva. Contactá a un administrador.",
        "UA-AUTH-005": "El enlace para restablecer la contraseña no es válido o expiró.",
        "UA-AUTH-006": "El enlace de verificación no es válido o expiró.",
        "UA-AUTH-007": "El enlace de confirmación no es válido o expiró.",
        "UA-AUTH-008": "No hay un cambio de email pendiente.",
        "UA-AUTH-009": "Tu sesión expiró. Iniciá sesión de nuevo.",
        "UA-AUTH-010": "El código de cambio de email no es válido o expiró.",
        "UA-AUTH-011": "El plazo para revertir el cambio de email expiró.",
        "UA-AUTH-012": "No hay un enrolamiento de segundo factor pendiente.",
        "UA-AUTH-013": "El código de segundo factor no es válido.",
        "UA-AUTH-014": "Tu challenge de segundo factor expiró. Iniciá sesión de nuevo.",
        "UA-SEC-001": "Tu sesión no es válida o expiró. Iniciá sesión de nuevo.",
        "UA-SEC-002": "No tenés permiso para hacer esto.",
        "UA-EML-001": "Ya existe una plantilla con ese slug.",
        "UA-EML-002": "Esa plantilla no existe.",
        "UA-EML-003": "No se encontró el archivo de la plantilla predeterminada.",
        "UA-PAR-001": "Ese parámetro no existe.",
        "UA-PAR-002": "Este parámetro está definido por el entorno y no puede cambiarse aquí.",
        "UA-PAR-003": "El valor de este parámetro no es válido.",
      },
    },
    sample: {
      initialized: "La internacionalización está lista.",
    },
    audit: {
      viewerPending: "El visor de auditoría estará disponible próximamente.",
      empty: "Sin actividad de auditoría.",
      forbidden: "Sin permiso para ver la auditoría.",
    },
    ui: {
      close: "Cerrar",
      breadcrumb: {
        label: "Ruta de navegación",
        more: "Más",
      },
      pagination: {
        label: "Paginación",
        previous: "Anterior",
        next: "Siguiente",
        morePages: "Más páginas",
      },
      list: {
        filters: {
          all: "Todos",
        },
        pending: "Pendiente de implementación",
        refresh: "Actualizar",
        clear: "Limpiar filtros",
        empty: "No hay resultados",
        sort: {
          by: "Ordenar por {{column}}",
        },
        pagination: {
          summary: "Mostrando {{from}} - {{to}} de {{total}}",
          previous: "Página anterior",
          next: "Página siguiente",
          page: "Ir a la página {{page}}",
        },
      },
    },
  },
  landing: {
    title: "Countergank User",
    subtitle:
      "Una consola open source para gestionar los usuarios, roles y permisos de una API de countergank.",
    nav: {
      label: "Navegación pública",
      home: "Inicio",
      product: "Producto",
      capabilities: "Capacidades",
      security: "Seguridad",
      sectionsLabel: "Secciones",
      about: "Acerca de",
      signIn: "Iniciar sesión",
    },
    footer: {
      docs: "Documentación",
      repository: "Repositorio",
      license: "Licencia",
      copyright: "© {{year}} Countergank · Argentina",
      github: "GitHub",
    },
    about: {
      title: "Acerca de",
      standards: {
        title: "Cómo se construye el proyecto",
        body: "El repositorio lleva escritas las reglas que sigue. Leelas antes de contribuir.",
        adr: "Decisiones de arquitectura",
        patterns: "Patrones de componentes",
        accessibility: "Accesibilidad",
        testing: "Testing",
      },
      contribute: {
        title: "Contribuir",
        body: "Los issues y pull requests son bienvenidos. El flujo de ramas, las convenciones de commit y el gate de review están documentados en el repositorio.",
        cta: "Abrir un issue",
      },
      body: "Countergank User es parte del stack open source de countergank: el frontend de la API de usuarios, construido con el molde estándar de frontend (React 19, Vite, TypeScript estricto). Este repositorio también guarda los estándares que sigue el proyecto — ADRs, patrones de componentes, accesibilidad, manejo de errores y reglas de testing — en docs/.",
    },
    capabilities: {
      eyebrow: "Capacidades",
      heading: "Lo que el backend ya resuelve",
      lead: "Nada de esto es una maqueta: son endpoints en producción",
      items: {
        rbac: {
          title: "RBAC granular",
          description:
            "22 permisos en 2 categorías y roles editables. Cada acción se autoriza por permiso, no por rol hardcodeado.",
        },
        audit: {
          title: "Auditoría trazable",
          description:
            "Cada request deja correlationId, usuario, método, endpoint, status y duración. Con before/after del cambio.",
        },
        sessions: {
          title: "Sesiones revocables",
          description:
            "sessionEpoch monotónico: cerrar todas las sesiones invalida cada refresh token emitido antes, sin TTL.",
        },
        email: {
          title: "Email transaccional",
          description:
            "Plantillas con slug, variables y estado. Envío por plantilla o directo, con log por proveedor.",
        },
        i18n: {
          title: "i18n en caliente",
          description:
            "Traducciones recargables sin reiniciar el servicio (nestjs-i18n), con mensajes de error localizados.",
        },
        params: {
          title: "Parámetros vivos",
          description:
            "SMTP, proveedor de email, resend y throttler configurables por grupo y clave, sin redeploy.",
        },
      },
    },
    security: {
      eyebrow: "Seguridad",
      heading: "El modelo de amenaza está en el diseño, no en el README.",
      lead: "Access corto, refresh con epoch verificable.",
      items: {
        jwt: {
          title: "JWT + refresh",
          description: "Access corto, refresh con epoch verificable.",
        },
        lockout: {
          title: "Lockout por intentos",
          description: "lockedUntil por cuenta ante fuerza bruta.",
        },
        emailChange: {
          title: "Cambio de email en 2 pasos",
          description: "Token de confirmación y reversión.",
        },
      },
    },
    cta: {
      heading: "¿Empezamos por tus usuarios?",
      lead: "Iniciá sesión con tu cuenta de administrador o pedí acceso al equipo.",
    },
    hero: {
      eyebrow: "Plataforma de administración de usuarios",
      headline: "Permisos reales, sesiones controladas, todo auditado.",
      lead: "Un backend de gestión de usuarios con RBAC de 22 permisos, revocación de sesiones y auditoría por request. Esta aplicación es su consola de administración.",
      ctaCapabilities: "Ver capacidades",
      chips: {
        jwt: "JWT + refresh",
        rbac: "RBAC 22 permisos",
        audit: "Auditoría por request",
      },
    },
    mock: {
      sidebar: {
        label: "GESTIÓN",
        users: "Usuarios",
        roles: "Roles y permisos",
        audit: "Auditoría",
        settings: "Parámetros",
      },
      search: {
        placeholder: "Buscar usuario…",
      },
      actions: {
        newUser: "Nuevo usuario",
      },
      kpi: {
        total: "TOTAL",
        totalValue: "1.248",
        active: "ACTIVOS",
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
        active: "activo",
        blocked: "bloqueado",
      },
    },
  },
  auth: {
    login: {
      title: "Iniciá sesión",
      subtitle: "Accedé con tu cuenta de administrador.",
      fields: {
        email: "Email",
        password: "Contraseña",
      },
      remember: "Recordarme",
      forgotPassword: "¿Olvidaste tu contraseña?",
      orDivider: "o",
      submit: "Iniciar sesión",
      createAccount: "Crear una cuenta",
      createAccountHint: "El registro público todavía no está disponible.",
      legal: {
        prefix: "Al continuar aceptás los",
        terms: "términos",
        middle: "y la",
        privacy: "política de privacidad",
      },
      footer: {
        copyright: "© {{year}} Countergank · Argentina",
        backToSite: "Volver al sitio",
      },
      brand: {
        eyebrow: "CONSOLA DE ADMINISTRACIÓN",
        status: "API · healthy",
        headline: "Administrá usuarios sin perder el rastro de nada.",
        lead: "Cada alta, cada permiso y cada sesión cerrada queda registrada con su correlationId.",
        bullets: {
          rbac: "RBAC de 22 permisos con roles editables",
          audit: "Auditoría por request con correlationId",
          revocation: "Revocación de sesiones por epoch",
          templates: "Plantillas de email y parámetros en caliente",
        },
        services: "MongoDB replica set · Redis · v1.1.0",
      },
      showPassword: "Mostrar contraseña",
      hidePassword: "Ocultar contraseña",
      errors: {
        invalidCredentials: "El email o la contraseña son incorrectos.",
        locked: "Esta cuenta está bloqueada. Probá más tarde.",
        inactive: "Esta cuenta está inactiva.",
        rateLimited: "Demasiados intentos. Esperá un momento y volvé a intentar.",
        emailRequired: "Ingresá tu email.",
        emailInvalid: "Ingresá un email válido.",
        passwordRequired: "Ingresá tu contraseña.",
      },
    },
    challenge: {
      title: "Verificación de segundo factor",
      subtitle:
        "Ingresá el código de 6 dígitos de tu app autenticadora o un código de recuperación.",
      fields: {
        code: "Código de verificación",
      },
      codeHint:
        "El código se renueva cada 30 segundos. El challenge expira a los 5 minutos. También podés usar un código de recuperación de 10 caracteres.",
      emailLink: "No tengo mi dispositivo",
      emailSent: "Te enviamos un código de 6 dígitos a tu email. Ingresalo en el campo de arriba.",
      emailResend: "Enviar el código por email de nuevo",
      emailResendIn: "Enviar de nuevo en {{seconds}} s",
      emailWait: "El servidor todavía no acepta otro envío. Probá de nuevo en unos segundos.",
      submit: "Verificar e iniciar sesión",
      backToLogin: "Volver al inicio de sesión",
      backConfirm: "¿Volver? El código que escribiste se va a perder.",
      expiredNotice: "Tu sesión de verificación expiró. Iniciá sesión de nuevo con tu contraseña.",
      errors: {
        codeRequired: "Ingresá el código de verificación.",
        codeInvalid:
          "Ingresá el código de 6 dígitos de tu app o un código de recuperación de 10 caracteres.",
      },
    },
    forgot: {
      title: "¿Olvidaste tu contraseña?",
      subtitle: "Ingresá tu email y te enviaremos un enlace para restablecerla.",
      fields: {
        email: "Email",
      },
      submit: "Enviar enlace",
      success:
        "Si el email está registrado, vas a recibir en breve un enlace para restablecer la contraseña. Revisá tu bandeja de entrada y el spam.",
      backToLogin: "Volver a iniciar sesión",
      errors: {
        rateLimited: "Demasiados intentos. Esperá un momento y volvé a intentarlo.",
        emailRequired: "Ingresá tu email.",
        emailInvalid: "Ingresá un email válido.",
      },
    },
    reset: {
      title: "Restablecer contraseña",
      subtitle: "Elegí una nueva contraseña para tu cuenta.",
      fields: {
        password: "Nueva contraseña",
        confirm: "Confirmar contraseña",
      },
      passwordRules: {
        label: "La contraseña debe:",
        length: "Tener entre 8 y 64 caracteres",
        lowercase: "Tener al menos una letra minúscula",
        uppercase: "Tener al menos una letra mayúscula",
        digit: "Tener al menos un número",
        special: "Tener al menos un carácter especial",
        unique: "No repetir caracteres seguidos ni usar secuencias comunes",
      },
      submit: "Restablecer contraseña",
      success: "Tu contraseña fue restablecida. Ya podés iniciar sesión con la nueva.",
      backToLogin: "Ir a iniciar sesión",
      requestNewLink: "Solicitar un nuevo enlace",
      invalidTokenTitle: "Enlace inválido",
      errors: {
        invalidToken: "El enlace para restablecer la contraseña es inválido o ya expiró.",
        expiredToken: "El enlace para restablecer la contraseña ya expiró. Solicitá uno nuevo.",
        mismatch: "Las contraseñas no coinciden.",
      },
    },
    emailChange: {
      title: "Confirmar cambio de correo electrónico",
      success:
        "Tu correo electrónico fue cambiado. Se cerraron todas tus sesiones; iniciá sesión con la nueva dirección.",
      goToLogin: "Ir a iniciar sesión",
      invalidTokenTitle: "Enlace inválido",
      errors: {
        invalidToken: "El enlace de confirmación es inválido o ya expiró.",
      },
    },
    emailRevert: {
      title: "Revertir cambio de correo electrónico",
      success:
        "El cambio de correo electrónico fue revertido. Se cerraron todas tus sesiones; iniciá sesión con tu dirección anterior.",
      goToLogin: "Ir a iniciar sesión",
      invalidTokenTitle: "Enlace inválido",
      windowExpiredTitle: "Ventana de reversión expirada",
      errors: {
        invalidToken: "El enlace de reversión es inválido o ya fue usado.",
        windowExpired:
          "La ventana de reversión de 72 horas expiró. El cambio de correo electrónico se mantiene; contactá a un administrador si necesitás revertirlo.",
      },
    },
  },
  console: {
    nav: {
      label: "Secciones de la consola",
      home: "Inicio",
      users: "Usuarios",
      roles: "Roles y permisos",
      sessions: "Sesiones",
      audit: "Auditoría",
      emailTemplates: "Plantillas de email",
      deliveries: "Envíos",
      parameters: "Parámetros",
      i18n: "i18n",
      group: {
        management: "Gestión",
        system: "Sistema",
      },
      pending: "Próximamente",
    },
    shell: {
      title: "Consola Countergank",
      expandSidebar: "Expandir la navegación",
      collapseSidebar: "Colapsar la navegación",
      notifications: "Notificaciones",
      searchLabel: "Búsqueda global",
      searchPlaceholder: "Buscar nombre, email o @usuario",
      openMenu: "Abrir el menú de navegación",
      userMenu: "Menú de usuario",
      profile: "Mi perfil",
      signOut: "Cerrar sesión",
    },
    placeholder: {
      title: "Todavía no está construida",
      body: "El shell de la consola está listo. Esta sección llega con su propio ticket.",
    },
    forbidden: {
      title: "Acceso denegado",
      message:
        "Tu rol no incluye esta sección. Si creés que debería, pedile a un administrador que revise tus permisos.",
    },
  },
  users: {
    list: {
      side: {
        roles: {
          title: "Distribución por rol",
          footnote: "Roles de sistema · editables en Roles y permisos",
        },
        audit: {
          title: "Auditoría reciente",
          seeAll: "Ver todo",
          loading: "Cargando auditoría…",
          error: "No se pudo cargar la auditoría.",
          refresh: "Actualizar auditoría",
        },
      },
      pageShort: "pág",
      pageSize: "Elementos por página",
      title: "Usuarios",
      subtitle: "{{count}} cuentas · {{roles}} roles de sistema · {{permissions}} permisos",
      footer: {
        range: "Mostrando {{from}} a {{to}} de {{total}}",
      },
      exportLabel: "Exportar CSV",
      exportError: "No se pudo exportar el CSV.",
      metrics: {
        loading: "Cargando métricas…",
        error: "No se pudieron cargar las métricas.",
      },
      countersError: "No se pudieron cargar los contadores de roles y permisos.",
      countersErrorRoles: "No se pudo cargar el contador de roles.",
      countersErrorPermissions: "No se pudo cargar el contador de permisos.",
      subtitleNoPermissions: "{{count}} cuentas · {{roles}} roles de sistema",
      kpi: {
        total: "Usuarios totales",
        active: "Usuarios activos",
        blocked: "Usuarios bloqueados",
        unverified: "Email sin verificar",
        totalHint: "+4,2% vs mes anterior",
        activeHint: "95,1% del total",
        blockedHint: "lockout por intentos",
        unverifiedHint: "reenviar verificación",
      },
      columns: {
        user: "Usuario",
        verification: "Email",
        name: "Nombre",
        email: "Email",
        userName: "Usuario",
        role: "Rol",
        status: "Estado",
        createdAt: "Creado",
        actions: "Acciones",
      },
      filters: {
        roles: "Roles",
        all: "Todos",
        search: "Buscar usuarios",
        role: "Rol",
        status: "Estado",
        clear: "Limpiar filtros",
      },
      empty: "No hay usuarios",
      actions: {
        create: "Nuevo usuario",
        edit: "Editar",
        more: "Más acciones",
        view: "Ver detalle",
        activate: "Activar",
        deactivate: "Desactivar",
        unlock: "Desbloquear",
        delete: "Eliminar",
      },
      status: {
        blocked: "Bloqueado",
        active: "Activo",
        inactive: "Inactivo",
      },
      verification: {
        verified: "Verificado",
        pending: "Pendiente",
      },
    },
    active: {
      confirmTitle: "Confirmar cambio de estado",
      confirmBody: "Esta acción cambiará de inmediato el acceso de {{name}}.",
      deactivate: "Desactivar",
      activate: "Activar",
      success: "Estado del usuario actualizado.",
      selfBlocked: "No podés desactivar tu propio usuario.",
    },
    unlock: {
      action: "Desbloquear",
      confirmTitle: "Confirmar desbloqueo de cuenta",
      confirmBody:
        "Esta acción restablecerá de inmediato el acceso de {{name}} tras los intentos fallidos de inicio de sesión.",
      success: "Cuenta desbloqueada.",
      lockedSince: "Bloqueada",
      attempts: "Intentos fallidos",
    },
    resetPassword: {
      action: "Restablecer contraseña",
      confirmTitle: "Confirmar restablecimiento de contraseña",
      confirmBody:
        "Se enviará a {{name}} un enlace para restablecer la contraseña por email; la actual sigue vigente hasta que se use.",
      success: "Restablecimiento de contraseña enviado.",
    },
    twoFactorReset: {
      title: "Quitar el segundo factor",
      description:
        "Se borran el secreto TOTP y todos los códigos de recuperación de {{name}}: solo un enrolamiento nuevo los restituye. El API le envía un aviso por email al afectado. No cierra sus sesiones.",
      passwordLabel: "Tu contraseña de administrador",
      passwordHint: "Se pide como step-up: no viaja ningún código del usuario afectado.",
      passwordRequired: "Ingresá tu contraseña para habilitar la confirmación.",
      confirm: "Quitar segundo factor",
      cancel: "Cancelar",
      removing: "Quitando…",
      success: "Segundo factor dado de baja. Le enviamos un aviso por email a {{name}}.",
      selfBlocked: "No podés quitar tu propio segundo factor desde acá: hacelo desde Mi perfil.",
      notActive: "Este usuario no tiene el segundo factor activo.",
      errors: {
        passwordInvalid: "La contraseña del administrador no es correcta.",
        selfTarget: "No podés quitar el segundo factor de tu propia cuenta.",
        permission: "No tenés permiso para quitar el segundo factor.",
        network: "No pudimos conectar con el servidor. Intentá de nuevo.",
      },
    },
    resendVerification: {
      action: "Reenviar verificación",
      confirmTitle: "Confirmar reenvío de verificación",
      confirmBody: "Se enviará a {{name}} ({{email}}) un nuevo email de verificación de cuenta.",
      success: "Email de verificación reenviado.",
    },
    delete: {
      action: "Eliminar usuario",
      confirmTitle: "Eliminar este usuario",
      confirmBody:
        "Esta acción es irreversible: se elimina la cuenta de {{name}} y no se puede deshacer. Para confirmar, escribí su email o su nombre de usuario.",
      confirmPhrase: "Email o nombre de usuario del usuario",
      useEmail: "Usar este email para confirmar",
      useUserName: "Usar este nombre de usuario para confirmar",
      clickHint: "Tocá el email o el usuario para completar la confirmación.",
      success: "Usuario eliminado.",
      selfBlocked: "No podés eliminar tu propio usuario.",
      errors: {
        notFound: "Este usuario no existe o ya fue eliminado.",
        forbidden: "No tenés el permiso user:delete para eliminar usuarios.",
      },
    },
    changeEmail: {
      action: "Cambiar email",
      confirmTitle: "Cambiar el email de la cuenta",
      confirmBody:
        "El nuevo email reemplazará a {{email}} recién cuando la persona lo confirme desde su bandeja; hasta entonces el actual sigue vigente.",
      label: "Nuevo email",
      fieldRequired: "Ingresá el nuevo email.",
      emailInvalid: "El email no tiene un formato válido.",
      success: "Cambio de email solicitado.",
      pendingTitle: "Cambio pendiente de confirmación",
      pendingBody: "Este usuario tiene un cambio de email pendiente de confirmación por email.",
      cancelPending: "Cancelar cambio pendiente",
      cancelSuccess: "Cambio de email pendiente cancelado.",
    },
    detail: {
      title: "Detalle de usuario",
      subtitle: "Ficha, permisos y acciones administrativas",
      loading: "Cargando usuario…",
      fields: {
        name: "Nombre",
        lastName: "Apellido",
        email: "Email",
        userName: "Usuario",
        role: "Rol",
        createdAt: "Creado",
        updatedAt: "Actualizado",
      },
      status: {
        active: "Activo",
        inactive: "Inactivo",
      },
      actions: {
        more: "Más acciones",
        edit: "Editar",
      },
      pending: "Pendiente de implementación",
      back: "Volver al listado",
      notFound: "Este usuario no existe o fue eliminado.",
      profile: {
        title: "Perfil",
        updated: "actualizado {{value}}",
      },
      permissions: {
        title: "Permisos efectivos",
        count_one: "{{count}} permiso",
        count_other: "{{count}} permisos",
        empty: "Este usuario no tiene permisos efectivos.",
        all: "Todos los permisos",
        resourceWildcard: "Todos los permisos de {{resource}}",
      },
      sessions: {
        title: "Sesiones y seguridad",
        hint: "GET /admin/users/:id/sessions",
        lastAccess: "Último acceso",
        activeDevices: "Sesiones activas",
        deviceCount_one: "{{count}} dispositivo",
        deviceCount_other: "{{count}} dispositivos",
        lock: "Bloqueo",
        noLock: "sin bloqueo",
        failedAttempts: "Intentos fallidos",
        loading: "Cargando sesiones…",
        error: "No se pudieron cargar las sesiones.",
        forbidden: "No tenés el permiso session:read para ver las sesiones de este usuario.",
        empty: "Este usuario no tiene sesiones activas.",
        listCaption: "Sesiones activas del usuario",
        columns: {
          device: "Dispositivo",
          ip: "IP",
          lastAccess: "Última actividad",
          action: "Acción",
        },
        startedAt: "Iniciada el {{date}}",
        expiresAt: "Vence el {{date}}",
        actions: {
          revoke: "Revocar",
          revoking: "Revocando…",
          cancel: "Cancelar",
        },
        confirm: {
          revoke: {
            title: "Revocar esta sesión",
            description:
              "El dispositivo revocado tendrá que iniciar sesión de nuevo para entrar a la cuenta de este usuario.",
            action: "Revocar sesión",
          },
          closeAll: {
            title: "Cerrar todas las sesiones",
            description:
              "Se invalida cada refresh token de este usuario; todos sus dispositivos tendrán que iniciar sesión de nuevo.",
            action: "Cerrar todas",
          },
        },
        success: {
          revoked: "Sesión revocada.",
          closedAll: "Se cerraron todas las sesiones.",
        },
        errors: {
          revokeFailure: "No se pudo revocar la sesión. Intentá de nuevo.",
          closeAllFailure: "No se pudieron cerrar las sesiones. Intentá de nuevo.",
        },
        closeAll: "Cerrar todas las sesiones",
        closeAllHint: "POST /admin/users/:id/logout-all · invalida todos los refresh",
      },
      adminActions: {
        title: "Acciones de administración",
        unlock: "Desbloquear cuenta",
        deactivate: "Desactivar usuario",
        resetPassword: "Restablecer contraseña",
        resendVerification: "Reenviar verificación",
        resendVerificationDisabled: "El email ya está verificado",
        changeEmail: "Cambiar email (2 pasos)",
        removeSecondFactor: "Quitar segundo factor",
        delete: "Eliminar usuario",
      },
      accountStatus: {
        title: "Estado de la cuenta",
        pendingEmail: "Email pendiente",
        passwordReset: "Reset de contraseña",
        verification: "Verificación",
        secondFactor: "Segundo factor",
        secondFactorActive: "Activo",
        secondFactorInactive: "Inactivo",
        yes: "Sí",
        no: "No",
      },
      activity: {
        title: "Actividad del usuario",
        viewAll: "Ver todo",
        loading: "Cargando actividad…",
        error: "No se pudo cargar la actividad.",
        refresh: "Actualizar actividad",
      },
    },
    create: {
      title: "Nuevo usuario",
      subtitle: "Registra un nuevo usuario y asigna su rol.",
      groups: {
        identity: "Identidad",
        access: "Acceso",
      },
      fields: {
        name: "Nombre",
        lastName: "Apellido",
        email: "Email",
        userName: "Usuario",
        password: "Contraseña",
        confirmPassword: "Confirmar contraseña",
        role: "Rol",
      },
      submit: "Guardar",
      cancel: "Cancelar",
      success: "Usuario creado.",
      showPassword: "Mostrar contraseña",
      hidePassword: "Ocultar contraseña",
      errors: {
        fieldRequired: "Este campo es obligatorio.",
        emailInvalid: "Ingresá un email válido.",
        emailTaken: "Ese email ya está registrado.",
        userNameTaken: "Ese nombre de usuario ya está en uso.",
        weakPassword:
          "Usá entre 8 y 64 caracteres con al menos una minúscula, una mayúscula, un dígito y un carácter no alfanumérico (por ejemplo #, - o ñ), sin caracteres repetidos consecutivos ni secuencias comunes.",
        passwordMismatch: "Las contraseñas no coinciden.",
      },
      passwordStrength: {
        label: "Fortaleza de la contraseña: {{strength}}",
        weak: "Débil",
        medium: "Media",
        strong: "Fuerte",
      },
    },
    edit: {
      title: "Editar usuario",
      subtitle: "Actualiza el perfil y el rol de este usuario.",
      loading: "Cargando usuario…",
      groups: {
        identity: "Identidad",
        access: "Acceso",
      },
      fields: {
        name: "Nombre",
        lastName: "Apellido",
        email: "Email",
        userName: "Usuario",
        role: "Rol",
      },
      roleImpact: "Cambiar el rol puede cambiar los permisos efectivos de este usuario.",
      submit: "Guardar",
      cancel: "Cancelar",
      success: "Usuario actualizado.",
      errors: {
        fieldRequired: "Este campo es obligatorio.",
        emailInvalid: "Ingresá un email válido.",
      },
    },
  },
  email: {
    templates: {
      title: "Plantillas de email",
      subtitle: "{{count}} plantillas en el catálogo",
      columns: {
        name: "Plantilla",
        subject: "Asunto",
        status: "Estado",
        version: "Versión",
        updatedAt: "Actualizada",
        actions: "Acciones",
      },
      filters: {
        status: "Estado",
        all: "Todas",
        active: "Activas",
        inactive: "Inactivas",
        clear: "Limpiar filtros",
      },
      empty: "No se encontraron plantillas",
      actions: {
        create: "Nueva plantilla",
        edit: "Editar",
        preview: "Previsualizar",
        test: "Envío de prueba",
        delete: "Eliminar",
      },
      status: {
        active: "Activa",
        inactive: "Inactiva",
      },
      editor: {
        createTitle: "Nueva plantilla",
        editTitle: "Editar plantilla",
        name: "Nombre",
        slug: "Slug",
        slugHint: "Identificador en minúsculas que usa el API, p. ej. password-reset.",
        subject: "Asunto",
        body: "Cuerpo",
        variables: "Variables",
        variablesHint: "Usalas en el asunto o el cuerpo como {{variable}}.",
        variablesEmpty: "No hay variables declaradas.",
        addVariable: "Agregar variable",
        active: "Activa",
        save: "Guardar",
        saving: "Guardando…",
        cancel: "Cancelar",
        preview: "Previsualizar",
      },
      preview: {
        title: "Previsualización",
        sampleNote: "Renderizada con datos de ejemplo.",
        close: "Cerrar",
      },
      test: {
        title: "Enviar email de prueba",
        description:
          "La plantilla se renderiza con valores de ejemplo y se envía a un destinatario.",
        to: "Destinatario",
        toPlaceholder: "nombre@example.com",
        send: "Enviar",
        sending: "Enviando…",
        success: "Email de prueba enviado a {{to}}.",
        emailInvalid: "Ingresá un email válido.",
      },
      delete: {
        title: "Eliminar plantilla",
        body: "Esto elimina definitivamente la plantilla {{name}}. Los emails que la usen dejan de enviarse.",
        confirm: "Eliminar",
        cancel: "Cancelar",
      },
      success: "Plantilla guardada.",
      deleteSuccess: "Plantilla eliminada.",
      errors: {
        fieldRequired: "Este campo es obligatorio.",
        slugInvalid: "Usá minúsculas, números y guiones.",
        subjectRequired: "El asunto es obligatorio.",
        bodyRequired: "El cuerpo es obligatorio.",
      },
    },
  },
  profile: {
    view: {
      heading: "Mi perfil",
      title: "Datos personales",
      subtitle: "Tu información personal de la cuenta.",
      loading: "Cargando perfil…",
    },
    fields: {
      name: "Nombre",
      lastName: "Apellido",
      email: "Correo electrónico",
      readOnly: "Solo lectura",
    },
    actions: {
      changePhoto: "Cambiar foto de perfil",
      edit: "Editar",
      save: "Guardar",
      cancel: "Cancelar",
    },
    success: {
      updated: "Perfil actualizado",
    },
    email: {
      title: "Cambiar correo electrónico",
      description:
        "El cambio solo surte efecto cuando lo confirmás desde el correo que enviamos a la nueva dirección.",
      fields: {
        newEmail: "Nuevo correo electrónico",
        code: "Código",
        codeHint: "Código de 6 dígitos enviado a tu correo electrónico actual.",
      },
      actions: {
        sendCode: "Enviar código",
        sendingCode: "Enviando código…",
        resendCode: "Reenviar código",
      },
      codeSent:
        "Enviamos un código a tu correo electrónico actual. Ingresalo abajo para confirmar el cambio.",
      submit: "Enviar confirmación",
      successPending:
        "Enviamos un correo de confirmación. Revisá tu bandeja para completar el cambio.",
      errors: {
        invalid: "Ingresá un correo electrónico válido.",
        taken: "Este correo electrónico ya está en uso.",
        sameEmail: "Esta ya es tu dirección de correo. Ingresá una diferente.",
        codeInvalid: "El código es inválido o venció. Pedí uno nuevo.",
        sendCodeFailure: "No se pudo enviar el código. Intentá de nuevo.",
      },
    },
    password: {
      title: "Cambiar contraseña",
      description: "Elegí una nueva contraseña para tu cuenta.",
      fields: {
        current: "Contraseña actual",
        new: "Nueva contraseña",
        confirm: "Confirmar contraseña",
      },
      rules: {
        label: "La contraseña debe:",
        length: "Tener entre 8 y 64 caracteres",
        lowercase: "Tener al menos una letra minúscula",
        uppercase: "Tener al menos una letra mayúscula",
        digit: "Tener al menos un número",
        special: "Tener al menos un carácter especial",
        unique: "No repetir caracteres seguidos ni usar secuencias comunes",
      },
      submit: "Cambiar contraseña",
      success: "Contraseña actualizada.",
      errors: {
        currentIncorrect: "La contraseña actual es incorrecta.",
        mismatch: "Las contraseñas no coinciden.",
        changeFailure: "No se pudo cambiar la contraseña. Intentá de nuevo.",
      },
    },
    photo: {
      title: "Cargar foto de perfil",
      description: "Tu nueva foto aparece donde se muestre tu avatar.",
      file: "Archivo de foto",
      hint: "JPG, PNG o WebP, hasta 2 MB.",
      selected: "Seleccionado: {{name}}",
      upload: "Subir foto",
      uploading: "Subiendo…",
      success: "Foto de perfil actualizada.",
    },
    twoFactor: {
      title: "Autenticación de dos factores",
      status: {
        active: "Segundo factor activo.",
        inactive: "Segundo factor inactivo.",
      },
      actions: {
        enroll: "Configurar segundo factor",
        checkingState: "Consultando el estado…",
        enrolling: "Configurando…",
        retry: "Reintentar",
        continue: "Continuar",
        back: "Volver",
        activate: "Confirmar código",
        activating: "Confirmando…",
        reenroll: "Empezar de nuevo",
        title: "Acciones del segundo factor",
      },
      qrLabel: "Código QR para escanear con tu app de autenticación",
      qrHint: "Escanealo con tu app de autenticación para agregar la cuenta.",
      secretLabel: "Código de configuración manual",
      steps: {
        ariaLabel: "Progreso del enrolamiento",
        scan: "Escaneá el código",
        confirm: "Confirmá con tu app",
      },
      secretWarning: "Guardá este código ahora: no se volverá a mostrar.",
      copy: "Copiar código",
      copied: "Copiado",
      copyFailed: "No se pudo copiar",
      fields: {
        code: "Código de 6 dígitos",
        codeHint: "Ingresá el código que muestra tu app de autenticación.",
      },
      activated: "Segundo factor activado.",
      activatedDescription: "Desde ahora, iniciar sesión pide el código de tu app.",
      reenrollHint: "Iniciá el enrolamiento de nuevo para obtener un código nuevo.",
      enrollOffer:
        "Sumá un segundo factor para pedir el código de tu app cada vez que inicies sesión.",
      stateUnavailable: "No pudimos verificar el estado del segundo factor.",
      recovery: {
        title: "Códigos de recuperación",
        warning: "Guardá estos códigos ahora: no se volverán a mostrar.",
        description:
          "Si perdés tu dispositivo de autenticación, cada código te deja iniciar sesión una única vez.",
        copyCode: "Copiar código",
        copyAll: "Copiar todos",
        copied: "Copiado",
        copyFailed: "No se pudo copiar",
        savedLabel: "Guardé mis códigos en un lugar seguro",
        continue: "Continuar",
        remaining_one: "Te queda {{count}} código de recuperación.",
        remaining_other: "Te quedan {{count}} códigos de recuperación.",
        regenerate: "Regenerar códigos",
        regenerating: "Regenerando…",
        confirm: {
          title: "Regenerar códigos de recuperación",
          description:
            "Los códigos actuales dejan de funcionar de inmediato y vas a recibir un set nuevo que se muestra una única vez.",
          passwordLabel: "Contraseña actual",
          passwordRequired: "Ingresá tu contraseña actual.",
          action: "Regenerar",
          cancel: "Cancelar",
        },
      },
      disable: {
        hint: "Podés darlo de baja cuando quieras: la cuenta vuelve a pedir solo la contraseña.",
        action: "Dar de baja",
        title: "Dar de baja el segundo factor",
        description:
          "Para darlo de baja confirmá tu contraseña actual y un código válido de tu app o uno de tus códigos de recuperación. Se borran el secreto y todos los códigos.",
        passwordLabel: "Contraseña actual",
        codeLabel: "Código de la app o de recuperación",
        codeHint: "6 dígitos de tu app, o uno de los códigos de recuperación de 10 caracteres.",
        passwordRequired: "Ingresá tu contraseña actual.",
        codeRequired: "Ingresá el código de tu app o un código de recuperación.",
        confirm: "Confirmar baja",
        cancel: "Cancelar",
        disabling: "Dando de baja…",
        emailNotice: "Segundo factor desactivado. Te enviamos un email avisando la desactivación.",
        errors: {
          passwordInvalid: "La contraseña actual es incorrecta.",
        },
      },
      errors: {
        codeInvalid: "Ingresá el código de 6 dígitos de tu app.",
      },
    },
    errors: {
      saveFailure: "No se pudo guardar el perfil. Intentá de nuevo.",
      fieldRequired: "Este campo es obligatorio.",
    },
  },
  sessions: {
    view: {
      heading: "Mis sesiones",
      subtitle: "Dispositivos donde tu cuenta está conectada. Cerrá los que no reconozcas.",
      loading: "Cargando sesiones…",
    },
    list: {
      title: "Sesiones activas",
      hint: "GET /auth/sessions",
      columns: {
        device: "Dispositivo",
        ip: "IP",
        lastAccess: "Última actividad",
        action: "Acción",
      },
      currentBadge: "Este dispositivo",
      currentHint: "Sesión con la que estás conectado ahora.",
      startedAt: "Iniciada el {{date}}",
      expiresAt: "Vence el {{date}}",
      footer: "{{count}} dispositivos activos · revocar cierra el refresh token de esa sesión",
      empty: "No hay sesiones activas con tu cuenta.",
    },
    actions: {
      revoke: "Cerrar sesión",
      revoking: "Cerrando…",
      closeAll: "Cerrar todas",
      cancel: "Cancelar",
    },
    confirm: {
      revoke: {
        title: "Cerrar esta sesión",
        description:
          "El dispositivo cerrado tendrá que iniciar sesión de nuevo para entrar a tu cuenta.",
        action: "Cerrar sesión",
      },
      current: {
        title: "Cerrar tu sesión actual",
        description:
          "Vas a salir de tu cuenta en este dispositivo y volverás a la pantalla de inicio de sesión.",
        action: "Cerrar sesión",
      },
      closeAll: {
        title: "Cerrar todas las sesiones",
        description:
          "Vas a salir de tu cuenta en todos los dispositivos, incluida esta sesión, y volverás a la pantalla de inicio de sesión.",
        action: "Cerrar todas",
      },
    },
    success: {
      revoked: "Sesión cerrada",
    },
    errors: {
      fetchFailure: "No se pudieron cargar las sesiones. Intentá de nuevo.",
      revokeFailure: "No se pudo cerrar la sesión. Intentá de nuevo.",
      closeAllFailure: "No se pudieron cerrar todas las sesiones. Intentá de nuevo.",
    },
  },
};
