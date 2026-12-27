### Casos de uso
**UC1. Ler o mural**
- Quem: qualquer pessoa que abre a página.
- Passos: 1. A pessoa abre o endereço. 2. O sistema busca os recados. 3. O sistema mostra o formulário e a lista, do mais novo ao mais antigo.
- Resultado: a pessoa vê todos os recados. Nada muda no banco.
- Se falhar: sem recados, mostra a lista vazia. Sem acesso ao banco, mostra "Erro interno", sem detalhes.

**UC2. Publicar um recado**
- Quem: qualquer pessoa que abre a página.
- Passos: 1. A pessoa escreve. 2. Seleciona Publicar. 3. O sistema tira os espaços do começo e do fim. 4. O sistema confere o tamanho. 5. O sistema guarda e volta à lista.
- Resultado: o recado novo está no topo, para todos.
- Se falhar:
  - Texto vazio depois do passo 3: não guarda e avisa "Escreva um recado antes de publicar."
  - Mais de 280 letras: não guarda e avisa quantas letras tem e qual é o limite.

### Regras
- RN1. O texto tem de 1 a 280 letras, contadas depois de tirar os espaços do começo e do fim. Letra com acento conta como uma.
- RN2. A ordem é a de chegada, do mais novo ao mais antigo.
- RN3. O texto é mostrado como foi escrito, sem ser interpretado como HTML.

### Requisitos não funcionais
- Segurança: um recado nunca vira código na página de outra pessoa.
- Acessibilidade: o campo tem um rótulo e o aviso é anunciado por leitores de tela.

### Cobertura
| Critério | Caso de uso |
|---|---|
| CA1 | UC1, UC2 |
| CA2 | UC2 |
| CA3 | UC2 |
| CA4 | UC1 |

### Dúvidas e contradições
Nenhuma.
