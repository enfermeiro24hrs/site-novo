const API_ORIGIN = 'https://api.rochapedrosoadv.com';
const REQUEST_TIMEOUT_MS = 20000;

function json(payload, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store, private, max-age=0',
      'Referrer-Policy': 'no-referrer',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}

export default async (req) => {
  if (req.method !== 'POST') {
    return json({ sucesso: false, mensagem: 'Método não permitido.' }, 405);
  }

  if (Number(req.headers.get('content-length') || 0) > 2048) {
    return json({ sucesso: false, mensagem: 'Requisição inválida.' }, 413);
  }

  let credentials;
  try {
    credentials = await req.json();
  } catch {
    return json({ sucesso: false, mensagem: 'Informe os dados de acesso.' }, 400);
  }

  const login = typeof credentials?.login === 'string' ? credentials.login.trim() : '';
  const password = typeof credentials?.password === 'string' ? credentials.password : '';
  if (!login || !password || login.length > 254 || password.length > 256) {
    return json({ sucesso: false, mensagem: 'Informe os dados de acesso.' }, 400);
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const upstream = await fetch(`${API_ORIGIN}/${encodeURIComponent(login)}/${encodeURIComponent(password)}`, {
      headers: { Accept: 'application/json' },
      signal: controller.signal,
      cache: 'no-store',
    });

    if (!upstream.ok) {
      return json({ sucesso: false, mensagem: 'Não foi possível validar o acesso.' }, upstream.status === 401 ? 401 : 502);
    }

    const data = await upstream.json();
    if (!data || data.sucesso !== true) {
      return json({ sucesso: false, mensagem: 'Login ou senha inválidos.' }, 401);
    }

    return json(data);
  } catch {
    return json({ sucesso: false, mensagem: 'Não foi possível continuar no momento. Tente novamente.' }, 502);
  } finally {
    clearTimeout(timeout);
  }
};

export const config = {
  path: '/api/login',
  method: 'POST',
};
