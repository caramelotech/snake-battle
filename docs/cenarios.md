# Cenários e símbolo

Decisões visuais do tabuleiro e do símbolo do Snake Battle. O código fica em `src/client/scenarios/`.

## Tese visual

O jogo tem quatro chãos do Ceará, vistos de cima e pintados em pixel art com poucas cores. Cada um é um lugar cercado de verdade: o mar, o telhado, o mato ou as mesas formam a parede. O chão fica calmo, porque é nele que o jogo acontece.

O retrô vem do método de desenho:

- **Tiles de 16 px em grade fixa.** Os consoles de 8 bits escolhiam a paleta por bloco de 16x16. Aqui o tile é a mesma unidade, ampliada 2x sem suavizar.
- **Poucas cores por quadro.** São de 21 a 25 na pintura inteira, contando o mascote.
- **Rampas com mudança de matiz.** A sombra vai para o roxo e o vinho, a luz vai para o amarelo. Nenhuma sombra é só a mesma cor mais escura.
- **Dithering em pouca área.** Ele mistura dois tons na areia úmida, no sol do carnaubal e na luz dos monitores.
- **Contraste reservado.** Os tons do chão variam no máximo 1,35:1 entre si. O contraste alto fica para cobras, frutas e parede.

## O que faz os quatro serem uma família

- Um tile de parede em volta de 20x20 tiles de chão xadrez.
- O lado de cima é visto de frente e mostra o lugar. Os outros três são vistos de cima.
- Tinta `#241A26` e nata `#FBF6EC` aparecem em todos.
- O Caramelo assiste à partida na parede de cima, na versão 16x16 do manual da marca.
- P1 é sempre a cobra azul. P2 é creme, ou café quando o chão é claro. Nenhuma fruta usa azul, creme ou café.

## Candidatos

| Lugar                                | Decisão    | Motivo                                                                   |
| ------------------------------------ | ---------- | ------------------------------------------------------------------------ |
| Praia de Iracema                     | Escolhido  | Chão claro. O mar explica a parede sem precisar de texto                 |
| Casarão                              | Escolhido  | Chão médio e frio, com telhado quente. O piso de ladrilho já é uma grade |
| Carnaubal                            | Escolhido  | Chão verde escuro. A carnaúba é a árvore símbolo do Ceará                |
| Lan house                            | Escolhido  | Chão noturno. Duas pessoas no mesmo teclado têm tudo a ver com o lugar   |
| Quintal de barro                     | Descartado | O chão laranja disputa com laranja, pêssego e maçã                       |
| Laje à noite                         | Descartado | Mesmo papel da lan house, com menos ligação com jogo e tecnologia        |
| Feira de frutas                      | Descartado | As bancas confundem com as frutas que valem ponto                        |
| Noite de São João                    | Descartado | É uma data, não um lugar. Pode voltar como edição especial               |
| Sertão seco                          | Descartado | Muito perto da praia em cor e valor                                      |
| Grade neon e synthwave               | Descartado | Clichê do gênero, sem relação com a comunidade                           |
| Mundo de plataforma, com céu e canos | Descartado | Lembra o jogo de outra empresa                                           |

## Os quatro cenários

O contraste usa a fórmula da WCAG. O número da tabela é o pior caso contra todos os tons pintados no chão. O teste `scenarios.test.ts` confere os limites lendo os pixels da pintura.

| Cenário          | P1, cabeça e corpo | P2, cabeça e corpo | P1 contra P2, pior caso |
| ---------------- | ------------------ | ------------------ | ----------------------- |
| Praia de Iracema | 3,78 e 3,08        | 9,44 e 8,26        | 2,19                    |
| Casarão          | 3,40 e 3,11        | 3,47 e 3,08        | 11,84                   |
| Carnaubal        | 3,65 e 3,16        | 7,58 e 6,73        | 1,84                    |
| Lan house        | 4,45 e 3,48        | 10,37 e 9,21       | 2,07                    |

### Praia de Iracema (`iracema`, padrão)

Banco de areia na maré baixa, de dia. O píer lembra a Ponte dos Ingleses, e as jangadas lembram o antigo nome do bairro, Porto das Jangadas.

| Papel                | Cores                         |
| -------------------- | ----------------------------- |
| Chão                 | `#ECDAB2` `#E5CFA3`           |
| Areia úmida e marcas | `#DCC497` `#D5BB8B` `#D9C093` |
| Mar                  | `#0F5C6E` `#1D8291` `#6FC3D4` |
| Píer e barcos        | `#A8663F` `#D09A62` `#663A30` |
| P1, cabeça e corpo   | `#1C5A9C` `#2A68AB`           |
| P2, cabeça e corpo   | `#2A130F` `#3A1D18`           |

### Casarão (`casarao`)

Pátio de uma casa antiga, com fachada amarela, telhado de barro e buganvília. O piso é um tapete de ladrilho hidráulico: faixa lisa, barra de losangos e campo com desenho.

| Papel               | Cores                                   |
| ------------------- | --------------------------------------- |
| Chão                | `#5F8280` `#587A7A`                     |
| Desenho do ladrilho | `#668A86`                               |
| Telhado             | `#DD8250` `#B9583A` `#873A34` `#592735` |
| Fachada             | `#F3D9A4` `#D9AD78` `#2F6F9A` `#5B9CC0` |
| P1, cabeça e corpo  | `#14213F` `#18284A`                     |
| P2, cabeça e corpo  | `#FFF4DC` `#F7E6C4`                     |

### Carnaubal (`carnaubal`)

Fim de tarde na várzea. As palmeiras fecham os lados, o céu aparece em cima e a lagoa com garças fica embaixo.

| Papel              | Cores                                   |
| ------------------ | --------------------------------------- |
| Chão               | `#2C4D39` `#274635`                     |
| Chão com sol       | `#3B5535` `#354E31`                     |
| Folhas do capim    | `#31523D`                               |
| Palmeiras          | `#1F4A42` `#3D7A56` `#8BB05C` `#E2CF72` |
| Céu                | `#D9776A` `#F2B066` `#F7D38C`           |
| Lagoa              | `#2B6F78` `#1B4D5A` `#79B9B0`           |
| P1, cabeça e corpo | `#68B4E6` `#5BA7DE`                     |
| P2, cabeça e corpo | `#FFF4DC` `#F7E6C4`                     |

### Lan house (`lan-house`)

Noite de corujão, com monitores de tubo, gabinetes bege e mesas de madeira em volta do salão.

| Papel              | Cores                                   |
| ------------------ | --------------------------------------- |
| Chão               | `#2C2947` `#272440`                     |
| Luz dos monitores  | `#3B3462` `#352E59`                     |
| Pintas do piso     | `#34304F`                               |
| Mesas              | `#9A5F4C` `#C98A5E` `#643A40`           |
| Gabinetes          | `#FBF6EC` `#D8C9A8` `#9D8A7C`           |
| Telas              | `#8FE0C0` `#F2B84B` `#F08A9C` `#7CC4EE` |
| P1, cabeça e corpo | `#5AA9E6` `#4794D4`                     |
| P2, cabeça e corpo | `#FFF4DC` `#F7E6C4`                     |

## Como criar o quinto

1. Escolha um lugar cercado que exista. Se a parede precisa de explicação, troque o lugar.
2. Procure matiz e valor que ainda não estejam na lista. Veja os cinco lado a lado em 88 px.
3. Comece pelos dois tons do chão, com pouca saturação. Depois ajuste as cobras até passar de 3:1 em todos os tons.
4. Mantenha P1 azul e P2 creme ou café. A diferença mínima entre os dois é 1,8:1.
5. Use olho claro com pupila escura. Em cabeça clara, defina `eyeSocket` para o olho ter contorno.
6. Desenhe a parede com o lado de cima de frente e o Caramelo nele. Nada da parede pode entrar no chão.
7. Não use no chão detalhe com contorno, cor saturada ou formato de fruta.
8. Use só `fillRect` com números inteiros e `hash()` no lugar de `Math.random()`.
9. Crie o arquivo, adicione o id em `types.ts` e a entrada em `index.ts`, e rode o teste.

## Símbolo

O símbolo é um S partido ao meio: duas cobras que se encaram na disputa pelo mesmo espaço. As duas metades são iguais, giradas em 180 graus.

O método foi descrever cada ideia em uma frase, desenhar em preto, olhar em 16, 24 e 64 px e só depois aplicar cor. Três ideias foram desenhadas:

- **S de duas cobras.** Escolhida. Tem a inicial, a cobra e a disputa em uma forma só.
- **Cobra em volta do tabuleiro.** Parecia uma letra G ou um caracol e não mostrava a batalha.
- **Cabeça de frente com língua.** Em tamanho pequeno virava uma caveira.

Na revisão, a ponta das cabeças ficou reta, porque os cantos cortados abriam demais o meio do S.

- `public/assets/brand/symbol.svg`: grade de 24, uma cor por `currentColor`. Use a partir de 24 px, em múltiplos de 24 quando der.
- `public/assets/brand/favicon.svg`: redesenhado na grade de 16. Usa ameixa `#6B3A78` e troca para `#D9AEE5` quando o sistema está no tema escuro.

A busca por marcas parecidas ficou só na biblioteca da skill de logo. Antes de registrar a marca, faça uma busca própria para isso.

## Fontes

- Manual da marca Caramelo Tech, seções Logo, Mascote e ícones e Família de projetos
- [Slynyrd, Pixelblog 1: Color Palettes](https://www.slynyrd.com/blog/2018/1/10/pixelblog-1-color-palettes), sobre rampas e mudança de matiz
- [Slynyrd, Pixelblog 20: Top Down Tiles](https://www.slynyrd.com/blog/2019/8/27/pixelblog-20-top-down-tiles), sobre textura e descanso visual
- [NESdev, PPU attribute tables](https://www.nesdev.org/wiki/PPU_attribute_tables), sobre paleta por bloco de 16x16
- [Wikipedia, Praia de Iracema](https://en.wikipedia.org/wiki/Praia_de_Iracema), sobre o nome Porto das Jangadas
- [O Povo, história da Ponte dos Ingleses](https://www.opovo.com.br/noticias/fortaleza/2026/04/25/ponte-dos-ingleses-veja-historia-de-construcao-em-fortaleza.html)
- [Diário do Nordeste, casarão da Avenida do Imperador](https://diariodonordeste.verdesmares.com.br/ceara/por-dentro-do-casarao-da-imperador-dossie-revela-danos-e-o-que-ainda-resiste-no-imovel-historico-1.3792202), sobre ladrilho hidráulico em Fortaleza
- [Wikipedia, símbolos do Ceará](https://en.wikipedia.org/wiki/List_of_Cear%C3%A1_state_symbols), sobre a carnaúba como árvore símbolo

Só o manual e o Pixelblog 1 foram consultados na página. As outras fontes foram lidas em resumos de busca. As cores são interpretação nossa, não um levantamento dos lugares.
