# SINAL ZERO · Mirante Zero

**[Entrar no Mirante](https://sinal-zero-beta.megasi-7439.chatgpt.site/)**  
[Continuar explorando a Rota 07 solo](https://aigodsend15-ship-it.github.io/sinal-zero/)

O Mirante é uma cobertura compartilhada de Lumen. Entre pelo apelido, escolha o traje
e personalize silhueta, altura e cabelo. Esses detalhes ficam neste aparelho;
quem estiver no Mirante vê o traje-base, o nick e a posição. Visite a Sala Harmônica, a Feira e a Vista de Lumen. A Feira troca créditos de
exploração por efeitos cosméticos; não há dinheiro real, senha nem obrigação de comprar.
Ninguém perde o acesso por causa da janela inicial de 48 horas.

## Expresso 07 · Estação Âmbar

No Mirante, abra **Destinos** e escolha o Expresso, ou caminhe até a plataforma.
Você pode olhar pela janela durante a travessia ou pular o trajeto. Na Estação Âmbar
a exploração é solo, com opção de voltar de trem ou direto à praça compartilhada.
O som é opcional. A rota curta oferece modo de movimento reduzido.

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
GitHub Pages hospeda a versão solo, não o Worker. O pacote não inclui modelo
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
