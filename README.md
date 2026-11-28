# Amanda the Adventurer: Before the Show (fanmade, núcleo jogável)

## Como rodar
Os GLBs são carregados por `fetch`, então **não abra o index.html com duplo clique**. Na pasta do projeto:

    python3 -m http.server 8000      # depois abra http://localhost:8000
(ou use Live Server no VS Code). Three.js já está em `assets/lib/`; modelos em `assets/models/`. Funciona offline.

## Controles
WASD mover · Shift correr · Mouse olhar (clique para travar o cursor) · E interagir · I inventário · J pistas · R repetir fala · F tela cheia · Esc pausa

## O que está implementado
- Hameln 2001: recepção, corredor, sala de edição, arquivo trancado, Estúdio B; colisão, interação por proximidade.
- História (Davi, estagiário): telefone (Helena) → pistas (memorando, calendário, etiqueta, bilhete do Wooly) → código 0714 → fita `vhs_tape_rip.glb` → episódio "Passeio no Parque" com Amanda e Wooly (escolha) → Monster Amanda (clip "Reveal", uma única vez) → decisão final. Finais A, B e C (secreto: 5 pistas + escolha "Ficar com o Wooly").
- 5 capítulos (títulos e objetivos), inventário, registro de pistas, save/continue (localStorage), configurações (volumes, sensibilidade, VHS, tremulação, qualidade, legendas), créditos, tela cheia.
- Amanda e Wooly: animação procedural nos ossos (respiração, gesto, cabeça olhando a câmera). Vozes: `speechSynthesis` do navegador (pt-BR, tons distintos) + legendas; sem voz instalada, só legendas.

## Testes realmente executados (Chromium headless, GL por software)
- 19/19 verificações lógicas passaram (carregamento dos 4 GLB, rigs, telefone, pistas, teclado certo/errado, colisão da porta, fita, VCR, episódio, capítulos, finais A/C, save de finais) e 12/12 de UI (settings, créditos, pausa, SAVE, CONTINUE, final C, botão de tela cheia), sem erros de console.
- Screenshots reais em `screenshots/`.

## Limitações conhecidas (não testado / não feito)
- Sem pesquisa de lore e sem vídeos de gameplay. Roteiro curto: 1 episódio, 2 puzzles, 1 chamada principal.
- Vozes TTS e Web Audio (hum, beeps, toque) nunca foram ouvidos nem testados em navegador real.
- Monster Amanda: sem screenshot e orientação não verificada (travou o renderizador de teste). Orientação de Amanda (frontal −90°) e Wooly (+Z) verificada por screenshot.
- Câmera/movimento com mouse e pointer lock não foram testados (desativado no headless); tela cheia testada só pelo botão.
