# Roblox Show Control — v0.2.0

Protótipo de interface para o sistema de show control no Roblox, atualizado conforme as decisões definitivas:

- **Ambiente:** Both — Roblox Studio e jogo publicado.
- **Sequências:** independentes — LX, SC e AU possuem suas próprias cue lists e botões GO.
- **Presets de cenário:** cadastrados no Roblox Studio; o site deverá consultá-los e comandar sua utilização.

## O que funciona nesta versão
- Navegação entre Dashboard, Show Control, Lighting, Scenery, Audio, Servers e Administration.
- Três sequências independentes (LX, SC e AU), cada uma com GO, BACK e RESET.
- Monitor de Stage Manager com visão das três listas, sem GO global.
- Cadastro local de novas cues LX, SC e AU.
- Console de cenário com categorias Cenários, Aéreo, Chão e Lifts; seleção de objeto, preset, duração e ambiente.
- Controles demonstrativos para estado de iluminação e biblioteca de áudio.
- Perfis previstos para Stage Manager, Lighting Operator, Scenery Operator e Audio Operator.

## Limitações importantes
Esta versão ainda é **somente frontend/demo**. Os botões não movem modelos, não acendem luzes e não reproduzem áudio no Roblox. Os presets exibidos são placeholders e ainda não são lidos do Studio. O estado local não é persistido entre sessões.

## Arquitetura de integração planejada
1. **Frontend:** GitHub Pages (HTML/CSS/JavaScript).
2. **Identidade e dados:** Supabase Auth + Postgres + Realtime, com políticas RLS.
3. **Camada segura de comandos:** backend/Edge Functions; segredos e credenciais nunca ficam no frontend público.
4. **Studio:** plugin Luau autenticado que descobre os modelos e presets cadastrados no projeto e recebe comandos validados.
5. **Jogo publicado:** scripts Luau no servidor; backend faz o roteamento para servidor atual ou servidores ativos, conforme a operação.
6. **Monitoramento:** estados enviados pelo runtime (recebido, executando, concluído, falhou) alimentam o Show Control em tempo real.

## Próxima etapa obrigatória antes de escrever o plugin
Mapear a estrutura real do Roblox Studio: nomes dos modelos, localização no Explorer, PrimaryPart/rig, como cada peça se move e onde os presets devem ficar. Isso evita criar um plugin baseado em nomes ou estruturas inventadas.

## Publicar no GitHub Pages
1. Crie/abra o repositório GitHub do projeto.
2. Envie o conteúdo desta pasta para a raiz do repositório.
3. Abra Settings → Pages.
4. Em Build and deployment, selecione Deploy from a branch.
5. Escolha `main` e `/ (root)` e salve.

## Segurança e operação
- Nunca publique chaves privadas, tokens Open Cloud ou segredos no JavaScript do site.
- Movimentos aéreos e lifts precisam de limites, intertravamentos e parada de emergência antes do uso real.
- Para áudio, a conclusão deve ser sinalizada pelo evento real de término de reprodução, não por duração estimada.
- A UI deve exibir `enviado`, `recebido`, `executando`, `concluído` ou `falhou`; enviar um comando não significa que a ação terminou.
