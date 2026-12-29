"""Escreve as 24 atas inventadas e guarda o gabarito fora da pasta do projeto.

python3 atas.py PASTA

O sorteio é sempre o mesmo, então todos os alunos recebem as mesmas atas.
"""

import random
import sys
from pathlib import Path

NOMES = ["Ana", "Bruno", "Célia", "Davi", "Elisa", "Fábio", "Gilda", "Hugo", "Iara", "Jonas", "Lúcia", "Mário"]
ASSUNTOS = [
    "{a} contou que a fila do posto continua grande às segundas e pediu que alguém fale com a direção.",
    "{a} e {b} discordaram sobre o horário da quadra. Ficou combinado testar o horário novo por {n} semanas.",
    "Foi lida a carta de {n} moradores da rua de baixo, que pedem mais iluminação perto da escola.",
    "{a} mostrou as fotos do mutirão. Vieram {n} pessoas, e sobrou tinta para o muro dos fundos.",
    "A horta deu {n} quilos de couve no mês. {a} pediu ajuda para regar nos fins de semana.",
    "{a} lembrou que a chave do salão deve voltar para o quadro no mesmo dia. {b} concordou.",
    "{b} explicou como separar o lixo e disse que o caminhão passa às {n} horas.",
    "O grupo conversou sobre o cachorro solto na praça. {a} vai procurar o dono antes de tomar outra medida.",
    "{a} propôs uma tarde de jogos para as crianças. {b} fez a lista de quem pode ajudar, com {n} nomes.",
    "Houve reclamação de barulho depois das {n} horas. {a} vai conversar com o vizinho.",
    "{a} leu o balanço do bingo passado. O movimento foi bom, e {b} agradeceu aos voluntários.",
    "{b} avisou que a reunião com a prefeitura mudou de dia e pediu que ao menos {n} pessoas compareçam.",
]
COISAS = ["cadeiras", "lâmpadas", "mesas dobráveis", "latas de tinta", "ventiladores", "caixas de som", "toldos", "bancos de madeira"]
FEITAS = [
    "{a} trouxe {q} {c}, a R$ {u},00 cada, da nota fiscal {nf}.",
    "Já estão no salão {q} {c}. Cada peça saiu por R$ {u},00, conforme a nota fiscal {nf}, que {a} pagou.",
    "{a} acertou com a loja {q} {c}, com preço de R$ {u},00 a unidade. A nota fiscal é a {nf}.",
]
NAO_FEITAS = [
    "{a} trouxe um orçamento de {q} {c}, a R$ {u},00 cada, com o número {nf}. Ninguém fechou nada ainda.",
    "{b} sugeriu {q} {c} de R$ {u},00 cada, pedido {nf}. O grupo preferiu esperar o fim do ano.",
]
SIM = [
    "O grupo votou e aprovou o gasto da nota {nf}.",
    "Sobre a nota {nf}, todos concordaram com a despesa, e {b} registrou o voto.",
]
QUASE = [
    "{b} disse que gostou do resultado da nota {nf}, e o assunto ficou por aí.",
    "Alguém perguntou quem autorizou a nota {nf}. {a} ficou de verificar.",
]


def escrever(pasta):
    s = random.Random(2026)
    (pasta / "atas").mkdir(parents=True, exist_ok=True)
    certas, nota = [], 4000
    for n in range(1, 25):
        def frase(modelo, **mais):
            a, b = s.sample(NOMES, 2)
            return modelo.format(a=a, b=b, n=s.randint(6, 40), **mais)
        partes = [frase(s.choice(ASSUNTOS)) for _ in range(70)]
        # Em cada ata: compras com e sem aprovação, baratas e caras, e orçamentos.
        for tipo in s.sample(["cara", "cara", "aprovada", "barata", "orcamento", "orcamento"], 4):
            nota += s.randint(3, 40)
            q = s.randint(2, 6)
            u = s.randint(501 // q + 1, 260 if q > 2 else 400) if tipo != "barata" else s.randint(40, 500 // q)
            d = {"q": q, "u": u, "c": s.choice(COISAS), "nf": nota}
            lugar = s.randrange(len(partes))
            partes.insert(lugar, frase(s.choice(NAO_FEITAS if tipo == "orcamento" else FEITAS), **d))
            if tipo == "aprovada":
                partes.insert(s.randrange(len(partes)), frase(s.choice(SIM), nf=nota))
            if tipo == "cara":
                partes.insert(s.randrange(len(partes)), frase(s.choice(QUASE), nf=nota))
                certas.append(nota)
        textos = [" ".join(partes[i:i + 6]) for i in range(0, len(partes), 6)]
        (pasta / "atas" / f"ata-{n:02}.md").write_text(f"# Ata da reunião {n}\n\n" + "\n\n".join(textos) + "\n", encoding="utf-8")
    return certas


def conferir(pasta, certas):
    """Compara o resposta.txt com o gabarito: achou, faltou e inventou."""
    arquivo = pasta / "resposta.txt"
    texto = arquivo.read_text(encoding="utf-8").split() if arquivo.exists() else []
    ditas = {int(x) for x in texto if x.isdigit()}
    return len(ditas & set(certas)), sorted(set(certas) - ditas), sorted(ditas - set(certas))


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    certas = escrever(Path(sys.argv[1]))
    print(f"24 atas escritas. Há {len(certas)} compras para achar.")
