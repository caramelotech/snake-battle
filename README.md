# Snake Battle

O jogo da cobrinha para jogar só ou em dupla, no mesmo teclado. Quem bater na parede, no próprio corpo ou na outra cobra perde.

[Jogue no navegador](https://caramelotech.com.br/snake-battle/)

🚧 Em construção: dá para jogar solo e em dupla, em quatro dificuldades. Poderes, obstáculos e partidas online ainda não existem.

## Controles

| Ação     | Jogador 1 | Jogador 2 |
| -------- | --------- | --------- |
| Cima     | **W**     | **↑**     |
| Baixo    | **S**     | **↓**     |
| Esquerda | **A**     | **←**     |
| Direita  | **D**     | **→**     |
| Pausa    | **P**     | **P**     |

No modo solo, as setas também funcionam.

## Como rodar

Você precisa do [Node.js](https://nodejs.org) 24 ou maior.

```bash
git clone https://github.com/caramelotech/snake-battle.git
cd snake-battle
cp .env.example .env
npm install
npm run dev
```

Abra http://localhost:5173 para jogar. O servidor sobe em http://localhost:3000, e a página recarrega quando você salva um arquivo.

Para gerar a versão de produção, rode `npm run build` e depois `npm run start`.

### Se algo der errado

- **A porta 3000 está em uso:** feche o outro programa ou mude `PORT` no `.env`.
- **O Socket.io não conecta:** veja se o servidor está rodando e se `CORS_ORIGIN`, no `.env`, tem o endereço do cliente.

## Feito com

TypeScript, Phaser 3 (motor do jogo), Express e Socket.io (servidor) e Vite (build).

## Fases do projeto

- [x] **Fase 0:** base técnica e modo solo
- [ ] **Fase 1:** dois jogadores no mesmo teclado e quatro dificuldades (já dá para jogar)
- [ ] **Fase 2:** primeiros poderes e acabamento visual
- [ ] **Fase 3:** mais poderes e obstáculos no Hard e no Insane
- [ ] **Fase 4 (opcional):** online, skins e placar
- [ ] **Fase 5:** ajustes depois do lançamento

## Documentação

- [Design do jogo](docs/snake-battle.md): regras, poderes e dificuldades
- [Plano de desenvolvimento](docs/plano-de-desenvolvimento.md): o que cada fase entrega

## Como contribuir

O [guia de contribuição](https://github.com/caramelotech/.github/blob/main/.github/CONTRIBUTING.md) da Caramelo Tech mostra o caminho do fork ao pull request. Os padrões de código do jogo estão no [AGENTS.md](AGENTS.md).

Antes de abrir o PR, jogue uma partida com `npm run dev` e rode:

```bash
npm run format
npm run lint
npm run test
```

## Quem fez

<table>
  <tbody>
    <tr>
        <td align="center" valign="top" width="14.28%">
            <a href="http://felurye.com.br"><img src="https://avatars.githubusercontent.com/u/37555137?v=4?s=100" width="100px;" alt="Daniele Araújo"/><br /><sub><b>Daniele Araújo</b></sub></a><br />
            <a href="#code-felurye" title="Code">💻</a>
            <a href="#documentation-felurye" title="Documentation">📖</a>
            <a href="#ideas-felurye" title="Ideas, Planning & Feedback">🤔</a>
        </td>
        <td align="center" valign="top" width="14.28%">
            <a href="https://www.linkedin.com/in/samantha-kellen/"><img src="https://avatars.githubusercontent.com/u/42253793?v=4?s=100" width="100px;" alt="Samantha Kellen"/><br /><sub><b>Samantha Kellen</b></sub></a><br />
            <a href="#code-SamGomes52" title="Code">💻</a>
            <a href="#example-SamGomes52" title="Examples">💡</a>
            <a href="#ideas-SamGomes52" title="Ideas, Planning & Feedback">🤔</a>
        </td>
        <td align="center" valign="top" width="14.28%">
            <a href="https://www.linkedin.com/in/natanael-ferreira-soares-46966a173/"><img src="https://avatars.githubusercontent.com/u/98434282?v=4?s=100" width="100px;" alt="Natanael Ferreira"/><br /><sub><b>Natanael Ferreira</b></sub></a><br />
            <a href="#design-Zaethyr" title="Design">🎨</a>
            <a href="#ideas-Zaethyr" title="Ideas, Planning & Feedback">🤔</a>
            </td>
        <td align="center" valign="top" width="14.28%">
            <a href="https://www.artstation.com/vm21"><img src="https://cdnb.artstation.com/p/assets/images/images/038/971/369/large/vitor-moreira-1-effectsresult.jpg?1624568523?v=4?s=100" width="100px;" alt="Vitor Gonçalves"/><br /><sub><b>Vitor Gonçalves</b></sub></a><br />
            <a href="#design-vitor" title="Design">🎨</a>
            <a href="#ideas-vitor" title="Ideas, Planning & Feedback">🤔</a>
        </td>
    </tr>
  </tbody>
</table>

## Licença

[MIT](LICENSE)

Um projeto [Caramelo Tech](https://caramelotech.com.br).
