### Problema
As pessoas do grupo não têm um lugar único para deixar avisos curtos. Com o mural, qualquer uma escreve e todas veem.

### História 1: publicar um recado
Como participante do grupo, quero publicar um recado curto, para que todos vejam.
- CA1. Dado que já existe um recado, quando publico outro, então o novo aparece acima do antigo.
- CA2. Dado o campo vazio ou só com espaços, quando publico, então nada é guardado e vejo um aviso para escrever um recado.
- CA3. Dado um texto com 280 letras, quando publico, então ele é aceito. Com 281, nada é guardado e o aviso diz o limite.

### História 2: ler os recados com segurança
Como participante do grupo, quero ler os recados exatamente como foram escritos, para confiar na página.
- CA4. Dado um recado com código HTML, quando abro o mural, então o código aparece como texto e não é executado.

### Fora desta entrega
- Editar ou apagar recados.
- Nome de quem escreveu e hora do recado.
- Login.

### Suposições
- "Para todos" quer dizer todos que conseguem abrir a página.
- Espaços e quebras de linha no meio do texto contam como letras. No começo e no fim, são retirados.
