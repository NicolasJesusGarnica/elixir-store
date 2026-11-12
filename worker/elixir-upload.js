/**
 * ============================================================================
 * WORKER DE CLOUDFLARE: ELIXIR PERFUMERÍA — CORE DE SEGURIDAD & PROXY EDGE
 * ============================================================================
 *
 * Responsabilidades:
 *  1. Validación criptográfica de tokens Firebase ID (JWT) con claves públicas
 *     de Google (JWKS, RSASSA-PKCS1-v1_5, SHA-256).
 *  2. Control de Acceso Basado en Roles (RBAC) para operaciones administrativas.
 *  3. Almacenamiento seguro en Cloudflare R2 con validación estricta de formato WebP y tamaño.
 *  4. Proxy seguro para Google Gemini (Sommelier Virtual) con API Key oculta en
 *     variables de entorno de Cloudflare, rate-limiting, sanitización y cascada de modelos.
 *  5. Política de CORS dinámico con allowlist estricta para evitar uso no autorizado.
 *
 * Configuración en Cloudflare Dashboard:
 *  - Workers & Pages -> tu Worker -> Settings:
 *      * Bindings: R2 bucket "IMAGENES" -> bucket "elixir-images"
 *      * Variables de entorno (texto):
 *          - PUBLICO_URL: https://pub-0ebf947f5aae4640acf31cf3822fa62a.r2.dev
 *          - FIREBASE_PROJECT_ID: elixir-store
 *          - ADMIN_EMAILS: elixir_perfumeria@nixus.es,nixus_admin@nixus.es
 *          - ALLOWED_ORIGINS: https://elixir-store.web.app,https://elixir-store.firebaseapp.com
 *      * Variables secretas (encriptadas):
 *          - GEMINI_API_KEY: <tu-clave-secreta-de-gemini>
 * ============================================================================
 */

const JWKS_URL = 'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com';

const DEFAULT_PROJECT_ID = 'elixir-store';

const DEFAULT_ADMIN_EMAILS = [
  'elixir_perfumeria@nixus.es',
  'nixus_admin@nixus.es',
];

const DEFAULT_ALLOWED_ORIGINS = [
  'https://elixir-store.web.app',
  'https://elixir-store.firebaseapp.com',
  'http://localhost:4200',
  'http://localhost:4201',
  'http://127.0.0.1:4200',
  'http://127.0.0.1:4201',
];

// ============================================================================
// RATE LIMITING EN MEMORIA (POR IP)
// ============================================================================
const IP_RATE_LIMIT = new Map();

function verificarRateLimit(ip, maxPeticiones = 15, ventanaMs = 60000) {
  const ahora = Date.now();
  const registro = IP_RATE_LIMIT.get(ip);

  // Limpieza periódica si el mapa crece demasiado
  if (IP_RATE_LIMIT.size > 2000) {
    for (const [k, v] of IP_RATE_LIMIT.entries()) {
      if (ahora > v.resetTime) IP_RATE_LIMIT.delete(k);
    }
  }

  if (!registro || ahora > registro.resetTime) {
    IP_RATE_LIMIT.set(ip, { count: 1, resetTime: ahora + ventanaMs });
    return true;
  }

  if (registro.count >= maxPeticiones) {
    return false;
  }

  registro.count++;
  return true;
}

/**
 * Valida si el origen o referer pertenece a la lista blanca oficial de Elixir.
 */
function esOrigenAutorizado(request, env) {
  const origin = request.headers.get('Origin') || '';
  const referer = request.headers.get('Referer') || '';
  const cabecera = origin || referer;
  if (!cabecera) return false;

  const configurados = (env?.ALLOWED_ORIGINS || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  const permitidos = [...DEFAULT_ALLOWED_ORIGINS, ...configurados];

  return (
    permitidos.some((p) => cabecera.startsWith(p)) ||
    /^https:\/\/[a-z0-9-]+--elixir-store\.(web\.app|firebaseapp\.com)/.test(cabecera) ||
    /^https:\/\/[a-z0-9-]+--elixir-store\.vercel\.app/.test(cabecera) ||
    /^https:\/\/elixir-store(-[a-z0-9-]+)?\.vercel\.app/.test(cabecera)
  );
}

/**
 * Genera cabeceras CORS dinámicas basadas en la lista blanca de orígenes autorizados.
 */
function obtenerCorsHeaders(request, env) {
  const origin = request.headers.get('Origin') || '';
  const configurados = (env?.ALLOWED_ORIGINS || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  const permitidos = [...DEFAULT_ALLOWED_ORIGINS, ...configurados];

  let allowOrigin = 'https://elixir-store.web.app';
  if (origin) {
    const esValido =
      permitidos.includes(origin) ||
      /^https:\/\/[a-z0-9-]+--elixir-store\.(web\.app|firebaseapp\.com)$/.test(origin) ||
      /^https:\/\/[a-z0-9-]+--elixir-store\.vercel\.app$/.test(origin) ||
      /^https:\/\/elixir-store(-[a-z0-9-]+)?\.vercel\.app$/.test(origin);

    if (esValido) {
      allowOrigin = origin;
    }
  }

  return {
    'Access-Control-Allow-Origin': allowOrigin,
    'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Max-Age': '86400',
    'Vary': 'Origin',
  };
}

/**
 * Convierte una cadena codificada en Base64URL a Uint8Array sin dependencias externas.
 */
function b64urlABytes(texto) {
  const limpio = texto.replace(/-/g, '+').replace(/_/g, '/');
  const relleno = limpio.length % 4 ? '='.repeat(4 - (limpio.length % 4)) : '';
  const binario = atob(limpio + relleno);
  return Uint8Array.from(binario, (c) => c.charCodeAt(0));
}

/**
 * Obtiene las claves públicas de Google Firebase (JWKS).
 * Utiliza la caché del borde de Cloudflare (caches.default) para minimizar latencia,
 * con soporte para forzar recarga en caso de rotación reciente de claves por Google.
 */
async function clavesPublicas(forzarRecarga = false) {
  const cache = typeof caches !== 'undefined' ? caches.default : null;
  if (cache && !forzarRecarga) {
    const enCache = await cache.match(JWKS_URL);
    if (enCache) {
      try {
        return await enCache.json();
      } catch {
        // En caso de respuesta corrupta en caché, continuar a fetch fresco
      }
    }
  }

  const res = await fetch(JWKS_URL, {
    cf: { cacheTtl: 3600, cacheEverything: true },
  });

  if (!res.ok) {
    throw new Error(`Error al consultar claves públicas de Firebase (${res.status})`);
  }

  if (cache) {
    await cache.put(JWKS_URL, res.clone());
  }

  return res.json();
}

/**
 * Valida criptográficamente un Firebase ID Token (JWT) usando WebCrypto API nativa.
 * Verifica:
 *  - Algoritmo RS256 en cabecera
 *  - Existencia del ID de clave pública (kid) en JWKS de Google
 *  - Firma digital criptográfica (RSASSA-PKCS1-v1_5 con SHA-256)
 *  - Audiencia (aud == FIREBASE_PROJECT_ID)
 *  - Emisor (iss == https://securetoken.google.com/<FIREBASE_PROJECT_ID>)
 *  - Expiración (exp > ahora)
 *  - Emisión (iat <= ahora + tolerancia de desfase)
 *  - Identificador único de usuario (sub no vacío)
 */
async function verificarIdToken(idToken, env) {
  if (!idToken || typeof idToken !== 'string') return null;

  const partes = idToken.split('.');
  if (partes.length !== 3) return null;

  const [headerB64, payloadB64, firmaB64] = partes;
  const decodificador = new TextDecoder();

  let header;
  let payload;
  try {
    header = JSON.parse(decodificador.decode(b64urlABytes(headerB64)));
    payload = JSON.parse(decodificador.decode(b64urlABytes(payloadB64)));
  } catch {
    return null;
  }

  if (header.alg !== 'RS256' || !header.kid) {
    return null;
  }

  // Búsqueda de clave pública con soporte para rotación
  let jwks = await clavesPublicas(false);
  let jwk = (jwks.keys || []).find((k) => k.kid === header.kid);

  if (!jwk) {
    // Si la clave no está en la caché del borde, forzar actualización fresca
    jwks = await clavesPublicas(true);
    jwk = (jwks.keys || []).find((k) => k.kid === header.kid);
  }

  if (!jwk) {
    return null;
  }

  // Importar clave pública a WebCrypto
  const claveCrypto = await crypto.subtle.importKey(
    'jwk',
    jwk,
    { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
    false,
    ['verify'],
  );

  // Verificación estricta de firma digital
  const firmaValida = await crypto.subtle.verify(
    { name: 'RSASSA-PKCS1-v1_5' },
    claveCrypto,
    b64urlABytes(firmaB64),
    new TextEncoder().encode(`${headerB64}.${payloadB64}`),
  );

  if (!firmaValida) {
    return null;
  }

  const projectId = (env?.FIREBASE_PROJECT_ID || DEFAULT_PROJECT_ID).trim();
  const ahora = Math.floor(Date.now() / 1000);

  // Validación de claims según la especificación de Firebase Authentication
  if (payload.aud !== projectId) return null;
  if (payload.iss !== `https://securetoken.google.com/${projectId}`) return null;
  if (typeof payload.exp !== 'number' || payload.exp < ahora - 60) return null;
  if (typeof payload.iat !== 'number' || payload.iat > ahora + 300) return null;
  if (typeof payload.sub !== 'string' || !payload.sub.trim()) return null;

  return payload;
}

/**
 * Control de Acceso Basado en Roles (RBAC):
 * Valida que el correo del usuario verificado pertenezca a la lista de administradores.
 */
function esAdmin(payload, env) {
  if (!payload || !payload.email) return false;

  const emailUsuario = String(payload.email).trim().toLowerCase();
  const emailsConfigurados = (env?.ADMIN_EMAILS || '')
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);

  const listaAdmin = emailsConfigurados.length > 0 ? emailsConfigurados : DEFAULT_ADMIN_EMAILS;
  return listaAdmin.includes(emailUsuario);
}

/**
 * Sanitiza mensajes de error para garantizar que claves secretas nunca se filtren
 */
function sanitizarTexto(texto, secreto) {
  if (!texto) return '';
  let sanitizado = String(texto);
  if (secreto && secreto.length > 5) {
    sanitizado = sanitizado.split(secreto).join('[SECRETO_PROTEGIDO]');
  }
  return sanitizado;
}

export default {
  async fetch(request, env) {
    const corsHeaders = obtenerCorsHeaders(request, env);

    // Manejo de preflight CORS
    if (request.method === 'OPTIONS') {
      return new Response(null, {
        status: 204,
        headers: corsHeaders,
      });
    }

    const url = new URL(request.url);

    // =========================================================================
    // RUTA 1: SOMMELIER IA (Proxy seguro para Google Gemini)
    // La clave de API vive 100% oculta en Cloudflare (env.GEMINI_API_KEY)
    // =========================================================================
    if (url.pathname === '/sommelier') {
      if (request.method !== 'POST') {
        return new Response(JSON.stringify({ error: 'Método no permitido' }), {
          status: 405,
          headers: { 'Content-Type': 'application/json', ...corsHeaders },
        });
      }

      // 1. Verificación de Origen / Referer: bloquear scripts automatizados (curl, bots sin origen)
      if (!esOrigenAutorizado(request, env)) {
        return new Response(JSON.stringify({ error: 'Acceso no autorizado' }), {
          status: 403,
          headers: { 'Content-Type': 'application/json', ...corsHeaders },
        });
      }

      // 2. Rate Limiting por IP: máx 15 consultas por minuto por cliente
      const clientIp = request.headers.get('cf-connecting-ip') || 'anonimo';
      if (!verificarRateLimit(clientIp, 15, 60000)) {
        return new Response(
          JSON.stringify({ error: 'Has alcanzado el límite de consultas. Por favor espera un momento.' }),
          {
            status: 429,
            headers: { 'Content-Type': 'application/json', 'Retry-After': '60', ...corsHeaders },
          },
        );
      }

      const apiKey = env?.GEMINI_API_KEY;
      if (!apiKey) {
        return new Response(
          JSON.stringify({
            error: 'Servicio de IA no disponible temporalmente.',
          }),
          {
            status: 500,
            headers: { 'Content-Type': 'application/json', ...corsHeaders },
          },
        );
      }

      // 3. Validación estricta de tamaño de cuerpo (anti-abuso: máx 60 KB)
      const bodyText = await request.text();
      if (bodyText.length > 60 * 1024) {
        return new Response(
          JSON.stringify({ error: 'Cuerpo de mensaje demasiado extenso (máx 60 KB)' }),
          {
            status: 413,
            headers: { 'Content-Type': 'application/json', ...corsHeaders },
          },
        );
      }

      let payload;
      try {
        payload = JSON.parse(bodyText);
      } catch {
        return new Response(
          JSON.stringify({ error: 'Formato JSON inválido' }),
          {
            status: 400,
            headers: { 'Content-Type': 'application/json', ...corsHeaders },
          },
        );
      }

      // Parámetros de generación controlados estrictamente desde el Edge
      const geminiPayload = {
        systemInstruction: payload.systemInstruction,
        contents: payload.contents,
        generationConfig: {
          temperature: 0.65,
          maxOutputTokens: 2048,
        },
      };

      // 4. Whitelist estricta de modelos: se ignora cualquier modelo no autorizado enviado por cliente
      // Solo modelos Flash de alta velocidad y costo mínimo; NUNCA modelos Pro
      const MODELOS_PERMITIDOS = ['gemini-2.0-flash', 'gemini-1.5-flash-8b', 'gemini-1.5-flash'];
      const modeloSolicitado = url.searchParams.get('model');
      const modelos = MODELOS_PERMITIDOS.includes(modeloSolicitado)
        ? [modeloSolicitado, ...MODELOS_PERMITIDOS.filter((m) => m !== modeloSolicitado)]
        : MODELOS_PERMITIDOS;

      let ultimoError = null;

      for (const modelo of modelos) {
        // 5. La API Key se envía en cabecera 'x-goog-api-key' (NO en la URL) para no dejar huella en access logs
        const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${modelo}:generateContent`;
        try {
          const geminiRes = await fetch(geminiUrl, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'x-goog-api-key': apiKey,
            },
            body: JSON.stringify(geminiPayload),
            signal: AbortSignal.timeout(6000), // Máximo 6s por intento
          });

          if (geminiRes.ok) {
            const data = await geminiRes.text();
            return new Response(data, {
              status: 200,
              headers: { 'Content-Type': 'application/json', ...corsHeaders },
            });
          }

          if (geminiRes.status === 503 || geminiRes.status === 429) {
            ultimoError = `Modelo ${modelo} saturado (${geminiRes.status})`;
            console.warn(`[Sommelier] ${ultimoError}`);
            continue;
          }

          // Error definitivo del proveedor
          console.error(`[Sommelier Error ${geminiRes.status}]`, await geminiRes.text().catch(() => ''));
          break;
        } catch (err) {
          ultimoError = `Fallo de conexión con ${modelo}`;
          console.warn(`[Sommelier Fallo]`, err);
          continue;
        }
      }

      // 6. Respuesta limpia y sanitizada: NUNCA fugar errores de red ni trazas de Google al cliente
      return new Response(
        JSON.stringify({
          error: {
            message: 'El Asesor Olfativo se encuentra temporalmente ocupado. Por favor intenta en unos segundos.',
          },
        }),
        {
          status: 503,
          headers: { 'Content-Type': 'application/json', ...corsHeaders },
        },
      );
    }

    // =========================================================================
    // RUTA 2: SUBIDA DE IMÁGENES A CLOUDFLARE R2 (/subir)
    // Protegido con validación criptográfica JWT y RBAC
    // =========================================================================
    if (url.pathname === '/subir') {
      if (request.method !== 'POST') {
        return new Response(JSON.stringify({ error: 'Método no permitido' }), {
          status: 405,
          headers: { 'Content-Type': 'application/json', ...corsHeaders },
        });
      }

      const authorization = request.headers.get('Authorization') || '';
      const idToken = authorization.startsWith('Bearer ') ? authorization.slice(7) : '';

      if (!idToken) {
        return new Response(JSON.stringify({ error: 'Token de autenticación no proporcionado' }), {
          status: 401,
          headers: { 'Content-Type': 'application/json', ...corsHeaders },
        });
      }

      let claims = null;
      try {
        claims = await verificarIdToken(idToken, env);
      } catch (err) {
        claims = null;
      }

      if (!claims) {
        return new Response(JSON.stringify({ error: 'Token de autenticación inválido o expirado' }), {
          status: 401,
          headers: { 'Content-Type': 'application/json', ...corsHeaders },
        });
      }

      if (!esAdmin(claims, env)) {
        return new Response(JSON.stringify({ error: 'Acceso denegado: se requieren privilegios de administrador' }), {
          status: 403,
          headers: { 'Content-Type': 'application/json', ...corsHeaders },
        });
      }

      const contentType = (request.headers.get('Content-Type') || '').toLowerCase();
      if (contentType !== 'image/webp') {
        return new Response(JSON.stringify({ error: 'Formato no admitido: solo se aceptan imágenes image/webp' }), {
          status: 415,
          headers: { 'Content-Type': 'application/json', ...corsHeaders },
        });
      }

      const body = await request.arrayBuffer();
      if (body.byteLength > 5 * 1024 * 1024) {
        return new Response(JSON.stringify({ error: 'La imagen excede el límite máximo de 5 MB' }), {
          status: 413,
          headers: { 'Content-Type': 'application/json', ...corsHeaders },
        });
      }

      if (body.byteLength < 16) {
        return new Response(JSON.stringify({ error: 'Archivo WebP incompleto o corrupto' }), {
          status: 400,
          headers: { 'Content-Type': 'application/json', ...corsHeaders },
        });
      }

      // Validación estricta de Magic Bytes: contenedor RIFF (offset 0) y formato WEBP (offset 8)
      const cabeceraBytes = new Uint8Array(body.slice(0, 12));
      const esRiff =
        cabeceraBytes[0] === 0x52 &&
        cabeceraBytes[1] === 0x49 &&
        cabeceraBytes[2] === 0x46 &&
        cabeceraBytes[3] === 0x46; // "RIFF"
      const esWebp =
        cabeceraBytes[8] === 0x57 &&
        cabeceraBytes[9] === 0x45 &&
        cabeceraBytes[10] === 0x42 &&
        cabeceraBytes[11] === 0x50; // "WEBP"

      if (!esRiff || !esWebp) {
        return new Response(
          JSON.stringify({ error: 'Firma binaria inválida: el archivo no es un contenedor WebP genuino' }),
          {
            status: 415,
            headers: { 'Content-Type': 'application/json', ...corsHeaders },
          },
        );
      }

      if (!env?.IMAGENES) {
        return new Response(JSON.stringify({ error: 'Configuración R2 faltante en Cloudflare Worker (binding IMAGENES)' }), {
          status: 500,
          headers: { 'Content-Type': 'application/json', ...corsHeaders },
        });
      }

      // Nombre seguro y prefijo único por timestamp
      const enviado = url.searchParams.get('nombre') || '';
      const seguro = enviado.replace(/[^a-zA-Z0-9._-]/g, '-');
      const key = `perfumes/${Date.now()}-${seguro || 'imagen.webp'}`;

      await env.IMAGENES.put(key, body, {
        httpMetadata: {
          contentType: 'image/webp',
          cacheControl: 'public, max-age=31536000, immutable',
        },
      });

      const publicUrl = (env?.PUBLICO_URL || 'https://pub-0ebf947f5aae4640acf31cf3822fa62a.r2.dev').replace(/\/$/, '');

      return new Response(
        JSON.stringify({
          ok: true,
          key,
          url: `${publicUrl}/${key}`,
          admin: claims.email,
        }),
        {
          status: 200,
          headers: { 'Content-Type': 'application/json', ...corsHeaders },
        },
      );
    }

    // Ruta de estado / diagnóstico
    if (url.pathname === '/health' || url.pathname === '/') {
      return new Response(
        JSON.stringify({
          status: 'online',
          service: 'Elixir Perfumería Edge Worker',
          version: '2.0.0',
          features: ['jwt-cryptographic-verification', 'rbac-admin', 'gemini-sommelier-proxy', 'r2-storage'],
        }),
        {
          status: 200,
          headers: { 'Content-Type': 'application/json', ...corsHeaders },
        },
      );
    }

    return new Response(JSON.stringify({ error: 'Endpoint no encontrado' }), {
      status: 404,
      headers: { 'Content-Type': 'application/json', ...corsHeaders },
    });
  },
};
