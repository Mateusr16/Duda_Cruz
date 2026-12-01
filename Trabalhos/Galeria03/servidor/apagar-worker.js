/* =====================================================================
   APAGAR FOTO DA GALERIA  —  Cloudflare Worker (usado pelo "Modo Duda")

   Para que serve: quando a Duda aperta "Apagar" numa foto da aba
   "Fotos da galera", a galeria manda a senha e o código da foto para
   este programa. Ele confere a senha e pede ao Cloudinary que apague a
   foto. A chave secreta do Cloudinary fica SÓ aqui, nunca no site.

   COMO COLOCAR NO AR
   1. Crie uma conta grátis em cloudflare.com e entre.
   2. Vá em Workers & Pages → Create → Worker, dê um nome (ex.: apagar-galeria)
      e clique em Deploy.
   3. Na página do Worker, clique em Edit code (Editar código). Apague o que
      estiver lá, cole TODO este arquivo e clique em Deploy.
   4. Vá em Settings → Variables and Secrets e crie estas variáveis:
        CLOUD_NAME   nome da sua conta no Cloudinary (texto)
        API_KEY      chave de API do Cloudinary (texto)
        API_SECRET   chave secreta do Cloudinary (marque como secret / Encrypt)
        SENHA        a senha que a Duda vai digitar na galeria (marque como secret / Encrypt)
        ORIGEM       endereço do site, ex.: https://mateusr16.github.io (texto)
      As três primeiras (CLOUD_NAME, API_KEY, API_SECRET) ficam no Cloudinary,
      em Settings → API Keys.
   5. Clique em Deploy de novo. Copie o endereço que termina em .workers.dev
      e cole no config.js, em moderacao.endereco.

   Os nomes dos menus no Cloudflare podem mudar um pouco de uma versão para
   outra; o que importa são os nomes das variáveis acima.
   ===================================================================== */

// Cabeçalhos que permitem que a galeria (ORIGEM) chame este programa
function cabecalhosCors(env) {
  return {
    "Access-Control-Allow-Origin": env.ORIGEM || "",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Vary": "Origin"
  };
}

function resposta(corpo, status, env) {
  return new Response(JSON.stringify(corpo), {
    status,
    headers: { ...cabecalhosCors(env), "Content-Type": "application/json; charset=utf-8" }
  });
}

// Compara a senha sem atalho: sempre percorre todos os caracteres e acumula
// as diferenças (XOR), então o tempo da conta não revela onde a senha erra.
function senhaIgual(enviada, correta) {
  const a = new TextEncoder().encode(String(enviada));
  const b = new TextEncoder().encode(String(correta));
  let diferenca = a.length ^ b.length;
  const n = Math.max(a.length, b.length);
  for (let i = 0; i < n; i++) diferenca |= (a[i] || 0) ^ (b[i] || 0);
  return diferenca === 0;
}

// Assinatura exigida pelo Cloudinary: SHA-1 de "parâmetros em ordem alfabética" + API_SECRET
export async function assinatura(publicId, timestamp, apiSecret) {
  const texto = "invalidate=true&public_id=" + publicId + "&timestamp=" + timestamp + apiSecret;
  const hash = await crypto.subtle.digest("SHA-1", new TextEncoder().encode(texto));
  return [...new Uint8Array(hash)].map(b => b.toString(16).padStart(2, "0")).join("");
}

export default {
  async fetch(request, env) {
    // 1. Pedido de permissão (preflight) que o navegador manda antes do POST
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: cabecalhosCors(env) });
    }
    if (request.method !== "POST") {
      return resposta({ erro: "Use POST" }, 405, env);
    }

    // 2. Lê o pedido
    let corpo;
    try { corpo = await request.json(); }
    catch (e) { return resposta({ erro: "Pedido inválido" }, 400, env); }
    const senha = corpo && typeof corpo.senha === "string" ? corpo.senha : "";
    const publicId = corpo ? corpo.public_id : undefined;

    // 3. Confere a senha (se SENHA não estiver configurada, nega tudo)
    if (!env.SENHA || !senhaIgual(senha, env.SENHA)) {
      return resposta({ erro: "Senha incorreta" }, 401, env);
    }

    // 4. Confere o código da foto (só letras, números, _ - / e .)
    if (typeof publicId !== "string" || publicId.length < 1 || publicId.length > 300 ||
        !/^[A-Za-z0-9_\-\/.]+$/.test(publicId)) {
      return resposta({ erro: "Código da foto inválido" }, 400, env);
    }

    // 5. Pede ao Cloudinary para apagar a foto
    const timestamp = Math.floor(Date.now() / 1000);
    let dados;
    try {
      const r = await fetch(
        `https://api.cloudinary.com/v1_1/${encodeURIComponent(env.CLOUD_NAME)}/image/destroy`,
        {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: new URLSearchParams({
            public_id: publicId,
            invalidate: "true",
            timestamp: String(timestamp),
            api_key: env.API_KEY,
            signature: await assinatura(publicId, timestamp, env.API_SECRET)
          })
        }
      );
      dados = await r.json();
    } catch (e) {
      return resposta({ erro: "Não foi possível falar com o Cloudinary agora." }, 502, env);
    }

    // 6. Resposta para a galeria
    if (dados && dados.result === "ok") return resposta({ ok: true }, 200, env);
    const motivo = (dados && dados.result) ||
      (dados && dados.error && dados.error.message) ||
      "O Cloudinary não confirmou a exclusão";
    return resposta({ erro: String(motivo) }, 502, env);
  }
};
