# SINAL ZERO · Mirante Zero

**[Entrar no Mirante](https://sinal-zero-beta.megasi-7439.chatgpt.site/)**  
[Jogar Horizonte solo no GitHub Pages](https://aigodsend15-ship-it.github.io/sinal-zero/beta/)  
[Continuar explorando a Rota 07 solo](https://aigodsend15-ship-it.github.io/sinal-zero/)

O Mirante é uma cobertura compartilhada de Lumen. Entre pelo apelido, escolha o traje
e personalize silhueta, altura e cabelo. Esses detalhes ficam neste aparelho;
quem estiver no Mirante vê o traje-base, o nick e a posição. Visite a Sala Harmônica, a Feira e a Vista de Lumen. A Feira troca créditos de
exploração por efeitos cosméticos; não há dinheiro real, senha nem obrigação de comprar.
Ninguém perde o acesso por causa da janela inicial de 48 horas.

## Lumen sem trocar de tela

O Mirante e a Estação Âmbar agora fazem parte do mesmo mapa. Abra **Destinos → Trem**
para caminhar até a plataforma. Escolha **Embarcar · Expresso 07**, mova-se pelo corredor do vagão e alterne
primeira e terceira pessoa no botão de câmera (V no PC). O piso do trem leva o
avatar junto com ele, independentemente dos passos. Desça à estação quando o trem parar
e continue andando. Dá para voltar pelo mesmo caminho, atravessar a **Ponte do Pulso**
a pé ou experimentar o **Drone** de passageiros. Não há troca de página nesses percursos.
A Feira e a Garagem têm atendimento no próprio mapa, com a mesma carteira de teste.

No PC, use WASD para andar e M se preferir olhar sem arrastar. No celular, use o
controle de toque e arraste para olhar. O menu Destinos inclui opções de câmera,
modo leve e movimento reduzido. O som é opcional.

A presença de convidados continua limitada à praça do Mirante. O trem, a ponte
e Âmbar são locais; esta versão não sincroniza passageiros, corrida ou inventário
entre aparelhos. As rotas panorâmicas antigas continuam no menu.

## Horizonte · de Âmbar a Serra Alta

Em **Destinos**, procure **Trem-bala**. Embarque em Âmbar para percorrer cerca de
3 km em simulação contínua, em ambas as direções. Em velocidade normal, são
52 s de linha (fora embarque e desembarque), com pico simulado de 288 km/h.
É uma viagem em escala de jogo, não um simulador ferroviário. Ande pelo vagão em primeira ou
terceira pessoa. Você também pode pular a viagem quando quiser. Há terra, costa
e serra ao longo da linha, geradas no navegador sem baixar um mapa de quilômetros.
Em Serra Alta, continue a pé até o Ipê do Vento, o bosque de araucárias e a
Varanda do Vale. Faça uma pausa no Forno da Serra. A paisagem visível se
estende além da área jogável. Em Lumen, o drone permite escolher entre
cinco paradas e pairar com a câmera livre. A moto elétrica Volta fica de graça
na Garagem, dentro da economia fictícia de teste.

O GitHub Pages tem a experiência sem rede de jogadores, não uma página de
redirecionamento. A edição hospedada separadamente mantém a presença no Mirante.
O progresso de uma não migra para a outra. [Matemática e referências](./MATEMATICA-DEZ-2026.md).

## Teleférico de Lumen

Abra **Destinos → Transportes de Lumen** no Mirante. O mapa tem as rotas de ida
e volta e o caminho para a garagem. A viagem de teleférico dura 34 segundos e
cruza a Cascata de Néon. Alterne cabine e exterior, pause, pule ou salve um
cartão-postal local. Em **Menos movimento**, a vista muda por etapas.
O trem continua disponível pelo mesmo atalho e ganhou passageiros, plataforma
mais detalhada e reflexos na cabine. Sons de vento, trilho, freio, roldana e água
são gerados no navegador e só tocam se você ligar o som.

## Garagem e Corrida Âmbar

A visita à garagem dá 20 créditos de teste, uma vez. Use créditos para equipar
a bicicleta elétrica **Pulso** ou a scooter **Nimbus**. Monte ao voltar à garagem.
A Corrida Âmbar é a pé para todo mundo; os veículos não dão vantagem. Passe por
três portais, compare com seu melhor tempo e conquiste Bronze, Prata ou Ouro.
A primeira chegada válida rende 15 créditos. Medalhas e compras são locais;
não há ranking global, pagamento ou dependência de acesso.

A praça aceita até 17 convidados compartilhando presença. A carteira e os acessórios
ficam no navegador, não numa conta. A opção de apagar o convidado está na página
de privacidade e não apaga a carteira local.

## Código da beta

[Baixar mirante-fonte.zip](./mirante-fonte.zip). O cliente usa Canvas e JavaScript,
sem dependências de runtime do npm; a presença usa um Worker e D1 separados.
GitHub Pages hospeda a versão solo em `beta/`, não o Worker. O pacote não inclui modelo
de áudio, chaves de acesso, dados de visitantes ou a identidade da hospedagem.


## Referências de implementação

- [Afterlight](https://developers.openai.com/blog/building-afterlight-with-astra)
  e [Métro Paris](https://developers.openai.com/showcase/metro-paris), ambos
  creditados ao GPT‑6.3 Astra na vitrine oficial, foram referências de leitura
  de profundidade, materiais e presença humana. O jogo usa projeção procedural
  em Canvas, sem reaproveitar os ativos nem alegar ray tracing.
- [Last Return](https://github.com/StefanKnol/Last-Return), atribuído a Fable 5.2
  pelo autor, foi referência de sons em camadas; a implementação e sons de Lumen
  são originais. O catálogo da [Anthropic](https://www.anthropic.com/claude/fable)
  confirma 5.2; as alegações públicas sobre um Fable Next não confirmam “5.5”.

### Verificar o código sem sua conta de hospedagem

Extraia o ZIP e confira `sha256sum -c SHA256SUMS`. Para fazer o teste local do
Worker com Node 24, use apenas um manifesto de teste, que não publica nada:

```sh
mkdir -p .openai
printf '%s\n' '{"project_id":"local-test-only","d1":"DB"}' > .openai/hosting.json
node worker/build.mjs
node worker/check.mjs
```

Não faça isso no checkout de um Site existente: preserve o manifesto dele.
O teste usa SQLite descartável e não acessa o banco público.

Para montar a edição sem servidor a partir do ZIP, use `node pages/build.mjs public beta`
e `node pages/check.mjs beta`; os scripts estão no próprio pacote.
