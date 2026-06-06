# TimeRun — site (deploy)

Site estático da TimeRun Assessoria Esportiva. Pronto para a Vercel.

## Estrutura
```
deploy/
├─ index.html                  página única (todo o site)
├─ vercel.json                 config da Vercel (cache + URLs limpas)
├─ image-slots.state.json     fotos da galeria/seções (NÃO apagar — é o que faz as fotos aparecerem)
├─ css/                        timerun.css, timerun-form.css
├─ js/                         timerun.js, timerun-form.js, image-slot.js
├─ img/                        hero.jpg, community.jpg, community-poster.jpg, kit.jpg, logo-black.png, logo-yellow.png
└─ video/                      community.mp4 (vídeo da seção "É um time", mobile/tablet)
```

## Publicar na Vercel
1. vercel.com → Add New → Project → importar/arrastar esta pasta `deploy/`.
2. Framework Preset: **Other** (site estático, sem build).
3. Deploy. Sai um link `*.vercel.app` pra testar.
4. Settings → Domains → adicionar `timerun.com.br` e `www.timerun.com.br`.
5. No registro.br, apontar o DNS (a Vercel mostra os valores):
   - Raiz `timerun.com.br` → registro **A** `76.76.21.21`
   - `www` → **CNAME** `cname.vercel-dns.com`
6. HTTPS é automático. Propagação do DNS: minutos a algumas horas.

## Observações
- As fotos vêm embutidas em `image-slots.state.json` — já vão no deploy.
  (NÃO renomear pra começar com ponto: a Vercel não serve arquivos `.algo`.)
- Imagens otimizadas (JPEG). Hero com preload. Vídeo só metadata + poster.
- Para trocar uma foto da galeria depois, é preciso editar pelo projeto-fonte
  (TimeRun.html na raiz) e regerar esta pasta.
