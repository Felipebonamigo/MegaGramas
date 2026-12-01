# -*- coding: utf-8 -*-
"""Ícones de traço (24x24) no estilo da prévia visual aprovada pelo cliente.

Desenhados aqui, sem biblioteca e sem requisição externa. Uso no HTML da home:
{{ICON:nome}}; no Python: icone('nome').
"""

P = {
 'casa': '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9v12h14V9"/><path d="M10 21v-6h4v6"/>',
 'piscina': '<path d="M9 15V5.5a2 2 0 0 1 4 0"/><path d="M15 15V5.5a2 2 0 0 1 4 0"/><path d="M9 8.5h6M9 12h6"/>'
            '<path d="M2 18.5c2 0 2-1.5 4-1.5s2 1.5 4 1.5 2-1.5 4-1.5 2 1.5 4 1.5 2-1.5 4-1.5"/>'
            '<path d="M2 22c2 0 2-1.5 4-1.5s2 1.5 4 1.5 2-1.5 4-1.5 2 1.5 4 1.5 2-1.5 4-1.5"/>',
 'brinquedo': '<path d="M3 21V10l5-5 5 5v11"/><path d="M3 21h10"/><path d="M6 21v-5h4v5"/><path d="M13 13l7 7"/><path d="M18 21h3"/>',
 'haltere': '<path d="M6.5 6.5v11M17.5 6.5v11M3.5 9.5v5M20.5 9.5v5M6.5 12h11"/>',
 'camadas': '<path d="m12 3 9 4.5-9 4.5-9-4.5z"/><path d="m3 12 9 4.5 9-4.5"/><path d="m3 16.5 9 4.5 9-4.5"/>',
 'folha': '<path d="M20 4c0 9.5-6 15-14.5 15C5.5 10 11.5 4 20 4z"/><path d="M4 20.5c3-5 6.5-8.5 11-11"/>',
 'raio': '<path d="M13.5 2.5 4.5 14h7l-1 7.5 9-11.5h-7z"/>',
 'sol': '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8"/>',
 'gota-off': '<path d="M12 3.5c3 3.8 6 7.2 6 10.5a6 6 0 0 1-12 0c0-3.3 3-6.7 6-10.5z"/><path d="M3.5 20.5 20.5 3.5"/>',
 'broto': '<path d="M12 21v-9"/><path d="M12 12C12 8 9 5.5 4.5 5.5c0 4 3 6.5 7.5 6.5z"/><path d="M12 10c0-3 2.5-5.5 7.5-5.5 0 3.5-2.5 5.5-7.5 5.5z"/><path d="M5 21h14"/>',
 'barro': '<path d="M3 16.5h11v4.5H3z"/><circle cx="16.5" cy="8" r="4.5"/><path d="m14.8 6.3 3.4 3.4M18.2 6.3l-3.4 3.4"/>',
 'grama': '<path d="M3 21c1-4.5.5-8.5-1.5-11.5 3 2 4.5 6 4.5 11.5"/><path d="M8.5 21c0-6 1-11 3.5-15.5 1 5.5 1 10.5-.5 15.5"/><path d="M15 21c0-4.5 2-8.5 6.5-10.5-2.5 3-3.5 6.5-3.5 10.5"/>',
 'escudo': '<path d="M12 3 20 6v6c0 5-3.5 8-8 9.5C7.5 20 4 17 4 12V6z"/><path d="m8.5 12 2.5 2.5 4.5-5"/>',
 'calculadora': '<rect x="5" y="2.5" width="14" height="19" rx="2"/><path d="M8.5 6.5h7"/>'
                '<path d="M8.5 11h.01M12 11h.01M15.5 11h.01M8.5 14.5h.01M12 14.5h.01M15.5 14.5h.01M8.5 18h.01M12 18h.01M15.5 18h.01"/>',
 'alvo': '<circle cx="12" cy="11" r="6.5"/><circle cx="12" cy="11" r="2.5"/><path d="M4 20.5h16"/>',
 'capacete': '<path d="M3 17.5h18v2.5H3z"/><path d="M5 17.5v-2.5a7 7 0 0 1 14 0v2.5"/><path d="M10 8.5V5h4v3.5"/>',
 'pin': '<path d="M12 21.5s-7-6.3-7-12a7 7 0 0 1 14 0c0 5.7-7 12-7 12z"/><circle cx="12" cy="9.5" r="2.5"/>',
 'calendario': '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>'
               '<path d="M7.5 14h.01M12 14h.01M16.5 14h.01M7.5 17.5h.01M12 17.5h.01"/>',
 'camera': '<path d="M4 7.5h3l2-3h6l2 3h3a1 1 0 0 1 1 1V19a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8.5a1 1 0 0 1 1-1z"/><circle cx="12" cy="13.5" r="3.5"/>',
 'orcamento': '<path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z"/><path d="M14 3v5h5"/><path d="M8.5 12h7M8.5 15.5h4"/>',
 'festa': '<path d="M4 20.5 8 9.5l7 7z"/><path d="M13.5 3.5l.8 2M20.5 4.5l-2.2 2M20.5 10.5h-2.3M11 6.5c1 1 1 2 .5 3"/>',
 'caminhao': '<path d="M2 6h12v10.5H2z"/><path d="M14 9.5h4l3.5 3.5v3.5H14"/><circle cx="6" cy="17.5" r="2"/><circle cx="17.5" cy="17.5" r="2"/>',
 'mensagem': '<path d="M21 11.5a8.5 8.5 0 0 1-12.4 7.6L3.5 20.5 5 15.8A8.5 8.5 0 1 1 21 11.5z"/><path d="M8.5 11.5h.01M12.5 11.5h.01M16.5 11.5h.01"/>',
 'medalha': '<circle cx="12" cy="9" r="5.5"/><path d="M8.5 13.5 7 21.5l5-3 5 3-1.5-8"/><path d="m10 9 1.5 1.5L14.5 7.5"/>',
 'loja': '<path d="M4.5 10.5V20h15v-9.5"/><path d="M3 4h18l-1.2 6.5H4.2z"/><path d="M10 20v-5h4v5"/>',
 'paleta': '<path d="M12 3a9 9 0 1 0 0 18c1 0 1.6-.8 1.6-1.6 0-1.2-1-1.6-1-2.6 0-1 .8-1.8 1.8-1.8H16a5 5 0 0 0 5-5c0-3.9-4-7-9-7z"/>'
           '<path d="M7.5 11.5h.01M10 7.5h.01M14.5 7.5h.01"/>',
 'arvores': '<path d="M7 21.5v-4"/><path d="M7 17.5a4 4 0 0 1-3-6.6A4 4 0 0 1 7 4a4 4 0 0 1 3 6.9 4 4 0 0 1-3 6.6z"/><path d="M17 21.5v-6"/><path d="m13 15.5 4-9 4 9z"/>',
 'guarda-sol': '<path d="M12 3a9 9 0 0 1 9 9H3a9 9 0 0 1 9-9z"/><path d="M12 12v7.5a2 2 0 0 0 4 0"/>',
 'sofa': '<path d="M4.5 11V8a2 2 0 0 1 2-2h11a2 2 0 0 1 2 2v3"/><path d="M2.5 13a2 2 0 0 1 4 0v2h11v-2a2 2 0 0 1 4 0v5h-19z"/><path d="M4.5 18v2M19.5 18v2"/>',
 'tela': '<rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M8 20.5h8M12 16v4.5"/>',
 'expandir': '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
 'rolo': '<ellipse cx="7" cy="12" rx="4" ry="6.5"/><path d="M7 5.5h10a4 6.5 0 0 1 0 13H7"/><circle cx="7" cy="12" r="1.5"/>',
 'tesoura': '<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M8.5 7.7 20.5 19M8.5 16.3 20.5 5"/>',
 'check': '<circle cx="12" cy="12" r="9.5"/><path d="m8 12.3 2.8 2.8 5.3-6"/>',
 'ferramentas': '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z"/><path d="m15 15 5.5 5.5"/>',
 'predio': '<path d="M4 21.5V3h11v18.5"/><path d="M15 9h5v12.5"/><path d="M2.5 21.5h19"/><path d="M7.5 7h1M11 7h1M7.5 11h1M11 11h1M7.5 15h1M11 15h1M17.5 13h.01M17.5 17h.01"/>',
 'fone': '<path d="M4 14.5V12a8 8 0 0 1 16 0v2.5"/><rect x="2.5" y="14" width="4" height="6" rx="1.2"/><rect x="17.5" y="14" width="4" height="6" rx="1.2"/><path d="M19.5 20a3 3 0 0 1-3 2.5h-2"/>',
 'amostras': '<rect x="3" y="3" width="12" height="12" rx="2"/><rect x="9" y="9" width="12" height="12" rx="2"/>',
 'cidade': '<path d="M2.5 21V11l5-4 5 4v10"/><path d="M12.5 21V4.5h9V21"/><path d="M15.5 8.5h3M15.5 12.5h3M15.5 16.5h3"/><path d="M6 21v-4h3v4"/><path d="M1.5 21h21"/>',
 'relogio': '<circle cx="12" cy="12" r="9.5"/><path d="M12 7v5l3.2 2"/>',
 'cronometro': '<circle cx="14" cy="13.5" r="7"/><path d="M14 9.5v4l2.5 1.5M12 3.5h4M2 11h3.5M1.5 14.5h4M2.5 18h3"/>',
 'info': '<circle cx="12" cy="12" r="9.5"/><path d="M12 11v5.5M12 7.5h.01"/>',
 'lampada': '<path d="M9 18h6M10 21.5h4"/><path d="M12 2.5a6.5 6.5 0 0 0-4.2 11.4c.8.7 1.2 1.6 1.2 2.6V18h6v-1.5c0-1 .4-1.9 1.2-2.6A6.5 6.5 0 0 0 12 2.5z"/>',
 'seta': '<path d="M4.5 12h15M13.5 6l6 6-6 6"/>',
 'chevron': '<path d="m9 5.5 6.5 6.5L9 18.5"/>',
 'selo': '<path d="m12 2 2.4 1.8 3-.2.9 2.9 2.5 1.7-.9 2.8.9 2.8-2.5 1.7-.9 2.9-3-.2L12 20l-2.4-1.8-3 .2-.9-2.9-2.5-1.7.9-2.8-.9-2.8 2.5-1.7.9-2.9 3 .2z"/><path d="m8.5 11 2.5 2.5 4.5-5"/>',
 'pacote': '<path d="m12 2.5 8.5 4.8v9.4L12 21.5l-8.5-4.8V7.3z"/><path d="m12 12 8.5-4.7M12 12v9.5M12 12 3.5 7.3"/>',
 'instagram': '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4.2"/><path d="M17.3 6.7h.01"/>',
 'sobra': '<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/><path d="M12 9v6M9 12h6"/>',
}


def icone(nome, tam=24, classe='ico', traco='1.8'):
    return (f'<svg class="{classe}" width="{tam}" height="{tam}" viewBox="0 0 24 24" fill="none" '
            f'stroke="currentColor" stroke-width="{traco}" stroke-linecap="round" stroke-linejoin="round" '
            f'aria-hidden="true" focusable="false">{P[nome]}</svg>')
