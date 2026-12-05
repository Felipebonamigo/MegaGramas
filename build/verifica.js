#!/usr/bin/env node
/**
 * Verifica as páginas geradas contra um servidor HTTP local.
 *
 *   python3 -m http.server 8765 &
 *   node build/verifica.js http://localhost:8765
 *
 * Confere, em tema claro e escuro: erros de JavaScript, links internos
 * quebrados, rolagem horizontal a 390 px, um H1 por página, JSON-LD válido,
 * title/description/canonical presentes e acessibilidade WCAG 2.1 AA.
 * Sai com código 1 se algo reprovar.
 */
const { chromium } = require('playwright');
const fs = require('fs');

const BASE = (process.argv[2] || 'http://localhost:8765').replace(/\/$/, '');
const AXE = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');

const PAGINAS = ['index.html', 'calculadora/index.html',
  'mega-economica-10mm/index.html', 'mega-decor-12mm/index.html', 'mega-plus-12mm/index.html',
  'mega-plus-mais-20mm/index.html', 'mega-natural-garden-20mm/index.html',
  'mega-natural-garden-mais-32mm/index.html', 'mega-color-12mm/index.html',
  'projetos/index.html', 'perguntas-frequentes/index.html',
  'politica-de-privacidade/index.html', '404.html'];

// Única exceção à regra "sem recurso de terceiros": a tag do Google Ads,
// instalada com o Modo de Consentimento. Nos testes ela é simulada (resposta
// vazia), para que a verificação não dependa da rede nem do Google.
const GOOGLE = /^https:\/\/([a-z0-9-]+\.)*(googletagmanager\.com|google\.com|googleadservices\.com|doubleclick\.net|google\.com\.br)\//;

const falhas = [];
const cacheLinks = new Map();

async function existe(url) {
  if (!cacheLinks.has(url)) {
    cacheLinks.set(url, fetch(url, { method: 'HEAD' }).then(r => r.ok).catch(() => false));
  }
  return cacheLinks.get(url);
}

(async () => {
  const navegador = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || undefined,
  });

  for (const rel of PAGINAS) {
    for (const tema of ['light', 'dark']) {
      const p = await navegador.newPage({ viewport: { width: 390, height: 844 }, colorScheme: tema });
      const erros = [];
      p.on('pageerror', e => erros.push('JS: ' + e.message));
      p.on('console', m => { if (m.type() === 'error') erros.push('console: ' + m.text()); });
      p.on('requestfailed', r => erros.push('requisição falhou: ' + r.url().replace(BASE, '')));
      const externos = [];
      await p.route(GOOGLE, r => r.fulfill({ status: 200, contentType: 'application/javascript', body: '' }));
      p.on('request', r => {
        const u = r.url();
        if (!u.startsWith(BASE) && !u.startsWith('data:') && !u.startsWith('about:') && !GOOGLE.test(u)) externos.push(u);
      });

      const resp = await p.goto(`${BASE}/${rel}`, { waitUntil: 'networkidle' });
      if (!resp || !resp.ok()) falhas.push(`${rel}: servidor respondeu ${resp && resp.status()}`);
      await p.waitForTimeout(200);

      const info = await p.evaluate(() => ({
        h1: document.querySelectorAll('h1').length,
        titulo: document.title,
        desc: document.querySelector('meta[name="description"]')?.content || '',
        canonical: document.querySelector('link[rel="canonical"]')?.href || '',
        overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        ld: [...document.querySelectorAll('script[type="application/ld+json"]')]
              .map(s => { try { return JSON.parse(s.textContent)['@type']; } catch (e) { return 'INVÁLIDO'; } }),
        hrefs: [...document.querySelectorAll('a[href]')].map(a => a.href),
        zapSemSecao: [...document.querySelectorAll('[data-zap], #fab')].filter(b => !b.getAttribute('data-secao')).length,
      }));

      const p_ = (m) => falhas.push(`${rel} (${tema}): ${m}`);
      if (erros.length) p_(erros.join(' | '));
      if (info.h1 !== 1) p_(`${info.h1} elementos H1 (esperado 1)`);
      if (!info.titulo) p_('sem <title>');
      if (info.desc.length < 50) p_('meta description ausente ou curta demais');
      if (!info.canonical) p_('sem canonical');
      if (info.overflow > 0) p_(`rolagem horizontal de ${info.overflow}px a 390px`);
      if (info.zapSemSecao) p_(`${info.zapSemSecao} botão(ões) de WhatsApp sem data-secao`);
      if (info.ld.includes('INVÁLIDO')) p_('JSON-LD inválido');
      if (rel !== '404.html' && !info.ld.length) p_('sem JSON-LD');
      if (externos.length) p_('recurso de terceiros carregado: ' + [...new Set(externos)].join(', '));

      if (tema === 'light') {
        for (const h of [...new Set(info.hrefs)]) {
          if (!h.startsWith(BASE)) continue;
          if (!(await existe(h.split('#')[0]))) p_('link quebrado: ' + h.replace(BASE, ''));
        }
      }

      await p.addScriptTag({ content: AXE });
      const r = await p.evaluate(() => axe.run(document, {
        runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] } }));
      for (const v of r.violations) {
        p_(`[${v.impact}] ${v.id}: ${v.nodes.slice(0, 2).map(n => n.target.join(' ')).join(', ')}`);
      }
      await p.close();
    }
  }

  // consentimento: começa negado, o aviso aparece, e aceitar atualiza para concedido
  {
    const c = await navegador.newPage();
    await c.route(GOOGLE, r => r.fulfill({ status: 200, contentType: 'application/javascript', body: '' }));
    await c.goto(`${BASE}/index.html`, { waitUntil: 'domcontentloaded' });
    const ini = await c.evaluate(() => ({
      dl: JSON.stringify(Array.from(window.dataLayer || []).map(a => Array.from(a))),
      aviso: !document.getElementById('cookies').hidden }));
    if (!ini.dl.includes('"consent","default",{"ad_storage":"denied"')) falhas.push('consentimento padrão não está negado: ' + ini.dl.slice(0, 200));
    if (!ini.dl.includes('"config","AW-985096050"')) falhas.push('tag do Google Ads sem config AW-985096050');
    if (!ini.aviso) falhas.push('aviso de cookies não apareceu na primeira visita');
    await c.click('[data-consentimento="sim"]');
    const dep = await c.evaluate(() => ({
      dl: JSON.stringify(Array.from(window.dataLayer || []).map(a => Array.from(a))),
      aviso: !document.getElementById('cookies').hidden, ls: localStorage.getItem('mg-consentimento') }));
    if (!dep.dl.includes('"consent","update",{"ad_storage":"granted"') || dep.ls !== 'sim' || dep.aviso) falhas.push('aceitar não concedeu o consentimento');
    await c.reload({ waitUntil: 'domcontentloaded' });
    const vol = await c.evaluate(() => ({
      dl: JSON.stringify(Array.from(window.dataLayer || []).map(a => Array.from(a))),
      aviso: !document.getElementById('cookies').hidden }));
    if (!vol.dl.includes('"consent","default",{"ad_storage":"granted"') || vol.aviso) falhas.push('a escolha não foi lembrada na volta');
    await c.close();
  }

  // conversão do WhatsApp: nada no carregamento; cada botão dispara uma, com a seção
  {
    const c = await navegador.newPage();
    await c.route(GOOGLE, r => r.fulfill({ status: 200, contentType: 'application/javascript', body: '' }));
    await c.goto(`${BASE}/index.html`, { waitUntil: 'domcontentloaded' });
    await c.evaluate(() => { window.open = () => null; });
    const conv = () => c.evaluate(() => Array.from(window.dataLayer || [])
      .map(a => Array.from(a)).filter(a => a[0] === 'event' && a[1] === 'conversion').map(a => a[2]));
    if ((await conv()).length) falhas.push('conversão disparada no carregamento da página');
    await c.click('.topo-insta', { modifiers: [] }).catch(() => {});
    await c.click('[data-consentimento="nao"]').catch(() => {});
    if ((await conv()).length) falhas.push('conversão disparada fora de um clique de WhatsApp');
    const botoes = await c.$$eval('[data-zap], #fab', bs => bs.map(b => b.getAttribute('data-secao')));
    for (const secao of botoes) {
      const antes = (await conv()).length;
      await c.evaluate(s => document.querySelector(`[data-secao="${s}"]`).click(), secao);
      const lista = await conv();
      const ult = lista[lista.length - 1];
      if (lista.length !== antes + 1 || !ult || ult.send_to !== 'AW-985096050/wBZlCMui5cUdEPK-3dUD' || ult.secao !== secao)
        falhas.push(`botão de WhatsApp "${secao}" não disparou a conversão com a seção`);
    }
    await c.close();
  }

  // a calculadora precisa continuar acertando os casos-limite
  const p = await navegador.newPage();
  await p.route(GOOGLE, r => r.fulfill({ status: 200, contentType: 'application/javascript', body: '' }));
  await p.goto(`${BASE}/calculadora/index.html`, { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(250);
  // [largura, comprimento, compra recomendada, emendas]
  const CASOS = [
    ['7,5', '7',  '56 m²', '3 emendas'],
    ['4',   '6',  '24 m²', '1 emenda'],
    ['2',   '10', '20 m²', 'Nenhuma — peça única'],
    // a faixa de 30 m é maior que o rolo de 25 m: emenda também no comprimento
    ['1,5', '30', '60 m²', '1 emenda'],
    ['10',  '2,2','22 m²', '4 emendas'],
  ];
  for (const [l, c, compraEsperada, emendasEsperadas] of CASOS) {
    await p.fill('#ent-largura', l);
    await p.fill('#ent-comprimento', c);
    await p.waitForTimeout(80);
    const compra = (await p.locator('#res-compra').innerText()).trim();
    const emendas = (await p.locator('#res-emendas').innerText()).trim();
    if (compra !== compraEsperada || emendas !== emendasEsperadas) {
      falhas.push(`calculadora ${l} x ${c}: deu "${compra} / ${emendas}", esperava "${compraEsperada} / ${emendasEsperadas}"`);
    }
  }
  // a área real não pode ser confundida com a grama a comprar: 7,5 x 7 = 52,50
  await p.fill('#ent-largura', '7,5'); await p.fill('#ent-comprimento', '7'); await p.waitForTimeout(80);
  if ((await p.locator('#res-area').innerText()).trim() !== '52,50 m²') falhas.push('área real de 7,5 x 7 deveria ser 52,50 m²');
  // exemplos de cola dados pelo cliente (rendimento máximo): área -> combinação
  const COLAS = [
    ['2', '5',   '2 × Quimicolla 700 g'],
    ['5', '10',  '2 × Quimicolla 2,8 kg'],
    ['10', '10', '1 × Quimicolla 14 kg'],
    ['10', '12', '1 × Quimicolla 14 kg + 1 × Quimicolla 2,8 kg'],
  ];
  for (const [l, c, esperado] of COLAS) {
    await p.fill('#ent-largura', l); await p.fill('#ent-comprimento', c); await p.waitForTimeout(80);
    const t = (await p.locator('#res-cola').innerText()).trim();
    if (!t.includes(': ' + esperado + ' (')) falhas.push(`cola ${l} x ${c}: deu "${t}", esperava "${esperado}"`);
  }
  // rolos: 120 m² = 2 rolos completos de 50 m² + 1 rolo de 20 m²
  await p.fill('#ent-largura', '10'); await p.fill('#ent-comprimento', '12'); await p.waitForTimeout(80);
  const rl = (await p.locator('#res-rolos').innerText()).trim();
  if (!rl.startsWith('3 rolos ou volumes: 2 rolos completos de 50 m²') || !rl.includes('1 rolo de 20 m²')) falhas.push('rolos de 120 m²: ' + rl);
  await p.fill('#ent-largura', '4'); await p.fill('#ent-comprimento', '6'); await p.waitForTimeout(80);
  const rl2 = (await p.locator('#res-rolos').innerText()).trim();
  if (!rl2.includes('1 rolo de 24 m² (12,00 m × 2 m)')) falhas.push('rolo cortado de 24 m²: ' + rl2);
  // e os botões precisam apontar para o WhatsApp configurado
  await p.evaluate(() => { window.__u = []; window.open = u => { window.__u.push(u); }; });
  await p.click('[data-zap="calculadora"]');
  const urls = await p.evaluate(() => window.__u);
  if (!urls.length || !/^https:\/\/wa\.me\/\d{12,13}\?text=/.test(urls[0])) {
    falhas.push('botão de WhatsApp não montou uma URL wa.me válida: ' + (urls[0] || 'nenhuma'));
  }
  await p.close();
  await navegador.close();

  if (falhas.length) {
    console.error(`\n${falhas.length} problema(s):\n`);
    falhas.forEach(f => console.error('  ✗ ' + f));
    process.exit(1);
  }
  console.log(`✓ ${PAGINAS.length} páginas verificadas em tema claro e escuro: sem erro de JavaScript,`);
  console.log('  sem link quebrado, sem rolagem horizontal, sem recurso de terceiros,');
  console.log('  JSON-LD e metadados presentes, WCAG 2.1 AA sem violações, consentimento de cookies,');
  console.log('  conversão do WhatsApp com a seção de origem em todos os botões,');
  console.log(`  e a calculadora acerta os ${CASOS.length} casos-limite, os rolos e a cola.`);
})();
