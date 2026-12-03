"""
API FastAPI - Kriya & Hatha Yoga
API completa com informações sobre Kriya Yoga e Hatha Yoga
"""

from fastapi import FastAPI, HTTPException, Query, Request
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse, HTMLResponse
from pydantic import BaseModel, Field
from typing import Optional, List
from enum import Enum
import random
import os

# ============================================================
# MOUNT STATIC FILES
# ============================================================

app = FastAPI(
    title="Yoga API - Kriya & Hatha Yoga",
    description="API completa com informações sobre Kriya Yoga e Hatha Yoga",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc"
)

# Servir index.html como raiz
static_dir = os.path.dirname(os.path.abspath(__file__))

@app.get("/", response_class=HTMLResponse)
def serve_index():
    index_path = os.path.join(static_dir, 'index.html')
    try:
        with open(index_path, 'r', encoding='utf-8') as f:
            return HTMLResponse(content=f.read())
    except:
        return HTMLResponse(content="<h1>Yoga API</h1>", status_code=200)

class Category(str, Enum):
    kriya = "kriya"
    hatha = "hatha"
    meditacao = "meditacao"
    pranayama = "pranayama"
    filosofia = "filosofia"
    beneficios = "beneficios"

class Difficulty(str, Enum):
    iniciante = "iniciante"
    intermediario = "intermediario"
    avancado = "avancado"

class YogaPractice(BaseModel):
    id: int
    nome: str
    categoria: Category
    descricao: str
    dificuldade: Optional[Difficulty] = None
    tempo_sugerido: Optional[str] = None
    beneficios: List[str] = []
    passos: List[str] = []
    dicas: List[str] = []
    imagem_referencia: Optional[str] = None

class YogaResource(BaseModel):
    id: int
    titulo: str
    autor: str
    tipo: str  # livro, artigo, video, curso
    descricao: str
    link: Optional[str] = None
    tags: List[str] = []

class YogaBeneficio(BaseModel):
    id: int
    titulo: str
    descricao: str
    categoria: Category
    detalhes: List[str] = []
    estudos_cientificos: Optional[str] = None

class YogaGlossario(BaseModel):
    termo: str
    traducao: str
    descricao: str
    categoria: Category

class YogaQuizz(BaseModel):
    id: int
    pergunta: str
    alternativas: List[str]
    resposta_correta: int
    explicacao: str
    categoria: Category

class ApiResponse(BaseModel):
    sucesso: bool
    mensagem: str
    dados: Optional[object] = None

class ErrorResponse(BaseModel):
    sucesso: bool
    erro: str
    detalhes: Optional[str] = None

# ============================================================
# BASE DE DADOS (Mock Data)
# ============================================================

praticas = [
    {
        "id": 1,
        "nome": "Kriya Yoga - Respiração Energética",
        "categoria": Category.kriya,
        "descricao": "A técnica fundamental do Kriya Yoga que utiliza a respiração para direcionar a energia vital (prana) ao longo da coluna vertebral, acelerando o processo de evolução espiritual.",
        "dificuldade": Difficulty.iniciante,
        "tempo_sugerido": "20-30 minutos",
        "beneficios": [
            "Acelera a evolução espiritual",
            "Equilibra o sistema nervoso",
            "Acalma a mente e reduz o estresse",
            "Aumenta a energia vital",
            "Melhora a concentração"
        ],
        "passos": [
            "Sentar em postura meditação confortável com a coluna ereta",
            "Focar na mente no centro entre as sobrancelhas (chakra terceiro olho)",
            "Inspirar lentamente enquanto imagina energia subindo pela coluna",
            "Expirar enquanto imagina energia descendo pela coluna",
            "Repitir o ciclo de forma ritmada e consciente",
            "Manter a respiração fluida e natural"
        ],
        "dicas": [
            "Comece com sessões curtas e aumente gradualmente",
            "Pratique em ambiente tranquilo e arejado",
            "Mantenha a postura ereta mas relaxada",
            "Não force a respiração - deixe-a natural",
            "Consistência é mais importante que duração"
        ]
    },
    {
        "id": 2,
        "nome": "Sudarshan Kriya",
        "categoria": Category.kriya,
        "descricao": "Uma técnica de respiração circular e ritmada desenvolvida por Sri Sri Ravi Shankar, baseada nos ciclos respiratórios encontrados no útero materno. Provunda transformação física, mental e emocional.",
        "dificuldade": Difficulty.intermediario,
        "tempo_sugerido": "40-45 minutos",
        "beneficios": [
            "Reduz drasticamente estresse e ansiedade",
            "Melhora a qualidade do sono",
            "Aumenta a vitalidade e energia",
            "Liberta tensões emocionais",
            "Promove clareza mental",
            "Fortalecimento do sistema imunológico"
        ],
        "passos": [
            "Preparação com prana mudra e pranasankshalana",
            "Fase 1: Respiração 24 vezes por minuto (expansão do peito)",
            "Fase 2: Respiração 18 vezes por minuto (expansão do abdômen)",
            "Fase 3: Respiração 12 vezes por minuto (respiração yogica completa)",
            "Retenção natural após inspiração",
            "Retenção natural após expiração",
            "Finalização com savasana (relaxamento)"
        ],
        "dicas": [
            "Aprenda com um instrutor certificado",
            "Pratique em jejum ou algumas horas após refeições leves",
            "Podem surgir emoções armazenadas - deixe fluir",
            "Hidratar-se bem após a prática",
            "Evite se levantar rapidamente após a prática"
        ]
    },
    {
        "id": 3,
        "nome": "Trikala Kriya",
        "categoria": Category.kriya,
        "descricao": "Meditação avançada que trabalha com as três formas do tempo - passado, presente e futuro - através de visualização e respiração consciente.",
        "dificuldade": Difficulty.avancado,
        "tempo_sugerido": "25-30 minutos",
        "beneficios": [
            "Liberta padrões do passado",
            "Aumenta a presença no agora",
            "Clareza sobre o futuro",
            "Libertação de padrões kármicos",
            "Aumento da consciência espiritual"
        ],
        "passos": [
            "Estabeleça uma conexão profunda com a respiração",
            "Visualize passado, presente e futuro como três rios",
            "Observe os padrões do passado sem apego",
            "Permaneça completamente presente no momento",
            "Visualize possibilidades futuras com clareza",
            "Integre as três dimensões do tempo em consciência"
        ],
        "dicas": [
            "Requer prática consistente de meditação prévia",
            "Idealmente aprendido com instrutor experiente",
            "Pratique em horários regulares",
            "Mantenha um diário de meditação",
            "Respeite seu processo individual"
        ]
    },
    {
        "id": 4,
        "nome": "Tadasana (Montanha)",
        "categoria": Category.hatha,
        "descricao": "A postura base de todas as posturas em pé. Tadasana desenvolve consciência corporal, melhora a postura e fortalece as pernas e abdominais.",
        "dificuldade": Difficulty.iniciante,
        "tempo_sugerido": "30 segundos - 1 minuto por lado",
        "beneficios": [
            "Melhora a postura corporal",
            "Fortalece as coxas, ombros e braço",
            "Alivia ciática e cifose",
            "Regulariza a função dos órgãos abdominais",
            "Previne varizes",
            "Alivia estresse e ansiedade",
            "Aumenta a consciência corporal"
        ],
        "passos": [
            "Fique em pé com os pés juntos ou levemente afastados",
            "Distribua o peso uniformemente nos pés",
            "Ative os músculos das coxas e levante os joelhos",
            "Puxe o umbigo em direção à coluna",
            "Alce o peito e role os ombros para trás",
            "Estique os braços ao lado do corpo, palmas para frente",
            "Alongue a coluna e alinhe a cabeça",
            "Respire normalmente e permaneça"
        ],
        "dicas": [
            "Visualize uma linha puxando o topo da cabeça para cima",
            "Alyne as orelhas com os ombros e ombros com as quadris",
            "Não trave os joelhos - mantenha levemente flexionados",
            "Relaxe a mandíbula e o rosto",
            "Feche os olhos para aprofundar a consciência interna"
        ]
    },
    {
        "id": 5,
        "nome": "Vajrasana (Raio)",
        "categoria": Category.hatha,
        "descricao": "A única postura que pode e deve ser praticada imediatamente após as refeições. Fortalece a coluna vertebral e melhora a digestão.",
        "dificuldade": Difficulty.iniciante,
        "tempo_sugerido": "5-15 minutos",
        "beneficios": [
            "Melhora a digestão",
            "Fortalece a coluna vertebral",
            "Fortalece os músculos do assoalho pélvico",
            "Acalma o cérebro e alivia estresse",
            "Melhora a concentração",
            "Alivia sintomas de artrite",
            "Melhora a flexibilidade dos tornozelos e joelhos"
        ],
        "passos": [
            "Ajoelhe-se no chão com os joelhos juntos",
            "Sente-se sobre os calcanhares",
            "Coloque as mãos sobre os joelhos, palmas para cima",
            "Mantenha a coluna ereta e o corpo relaxado",
            "Respire normalmente e permaneça na postura",
            "Para sair, incline-se para frente e levante-se devagar"
        ],
        "dicas": [
            "Pode causar formigamento nos pés - movimento normal",
            "Colchonetes podem ajudar no conforto",
            "Pessoas com lesões nos joelhos devem ter cuidado",
            "Pratique após as refeições para melhorar digestão",
            "Comece com períodos curtos e aumente gradualmente"
        ]
    },
    {
        "id": 6,
        "nome": "Surya Namaskar (Saudação ao Sol)",
        "categoria": Category.hatha,
        "descricao": "Série de 12 posturas que formam um fluxo dinâmico, dedicada ao Deus Sol. É uma prática completa que fortalece o corpo todo, aumenta flexibilidade e energia vital.",
        "dificuldade": Difficulty.intermediario,
        "tempo_sugerido": "5-10 minutos (5-12 ciclos)",
        "beneficios": [
            "Fortalece todo o corpo",
            "Aumenta a flexibilidade",
            "Melhora a digestão e metabolismo",
            "Aumenta energia e vitalidade",
            "Melhora a saúde cardíaca",
            "Equilibra os chakras",
            "Desintoxica o corpo através do movimento"
        ],
        "passos": [
            "1. Pranam - mãos em prana mudra ao peito",
            "2. Ashthanga - tocando o chão com 8 pontos do corpo",
            "3. Ashwa Sanchalanasana - passo atrás, mão no chão",
            "4. Plank Pose - corpo reto e alinhado",
            "5. Ashtanga (8 membros) - corpo no chão",
            "6. Bhujangasana (Cobra) - peito aberto e olhando para frente",
            "7. Adho Mukha Svanasana (Cão cabeça para baixo)",
            "8. Ashwa Sanchalanasana - passo à frente",
            "9. Ashthanga - tocando o chão",
            "10. Pranam - mãos ao peito",
            "11. Repita do lado oposto"
        ],
        "dicas": [
            "Mantenha a respiração sincronizada com os movimentos",
            "Respire ao expandir o peito e expire ao contrair",
            "Comece com 3 ciclos e aumente gradualmente",
            "Mulheres evitam durante a menstruação",
            "Pratique pela manhã para energia ou à noite para relaxar"
        ]
    },
    {
        "id": 7,
        "nome": "Padmasana (Lótus)",
        "categoria": Category.hatha,
        "descricao": "A postura clássica de meditação. Considerada a postura suprema para a meditação yogica, abre os quadris e melhora a flexibilidade dos joelhos.",
        "dificuldade": Difficulty.avancado,
        "tempo_sugerido": "5-30 minutos",
        "beneficios": [
            "Acalma o cérebro e melhora a concentração",
            "Melhora a postura e flexibilidade",
            "Alivia estresse e ansiedade",
            "Reduz sintomas de menopausa",
            "Melhora a circulação na região pélvica",
            "Aumenta a energia para meditação"
        ],
        "passos": [
            "Sente-se com as pernas estendidas à frente",
            "Dobre o joelho esquerdo e segure o pé esquerdo",
            "Coloque o pé esquerdo sobre a coxa direita",
            "Dobre o joelho direito e coloque o pé sobre a coxa esquerda",
            "Mantenha a coluna ereta",
            "Relaxe as mãos nos joelhos ou em gyan mudra",
            "Respire profundamente e permaneça na postura"
        ],
        "dicas": [
            "Requer aquecimento prévio das articulações",
            "Não force - ganhe flexibilidade gradualmente",
            "Use um cobertor dobrado sob o quadril",
            "Comece com meio-lótus (um pé apenas)",
            "Sair da postura deve ser tão lento quanto entrar"
        ]
    },
    {
        "id": 8,
        "nome": "Nadi Shodhana (Respiração Alternada)",
        "categoria": Category.pranayama,
        "descricao": "Técnica de respiração alternada pelas narinas direita e esquerda. Equilibra os hemisférios cerebrais e acalma o sistema nervoso.",
        "dificuldade": Difficulty.iniciante,
        "tempo_sugerido": "5-10 minutos",
        "beneficios": [
            "Equilibra os hemisférios cerebrais",
            "Acalma a mente e reduz ansiedade",
            "Reduz a pressão arterial",
            "Melhora a concentração",
            "Dilata os vasos sanguíneos",
            "Equilibra os sistemas energético e físico"
        ],
        "passos": [
            "Sente-se em postura meditação com coluna ereta",
            "Levante a mão direita, dobre os dedos indicador e médio",
            "Pressione a narina direita e inspire pela esquerda",
            "Feche a esquerda, abra a direita e expire pela direita",
            "Inspire pela direita, feche e expire pela esquerda",
            "Este é um ciclo - continue por 5-10 minutos",
            "Finalize com respiração natural"
        ],
        "dicas": [
            "Mantenha a respiração silenciosa e uniforme",
            "Não force - use seu próprio ritmo",
            "Pode ser praticado várias vezes ao dia",
            "Excelente antes de meditação",
            "Evite quando estiver com resfriado"
        ]
    },
    {
        "id": 9,
        "nome": "Kapalabhati (Respiração de Luz)",
        "categoria": Category.pranayama,
        "descricao": "Técnica de respiração vigorosa que limpa as narinas e os centros energéticos. Fortalece os músculos abdominais e aumenta a energia vital.",
        "dificuldade": Difficulty.intermediario,
        "tempo_sugerido": "3-5 minutos (em séries)",
        "beneficios": [
            "Limpa as vias respiratórias",
            "Aumenta a energia e vitalidade",
            "Fortalecimento abdominal",
            "Melhora a digestão",
            "Clareza mental",
            "Aumenta a concentração",
            "Ajuda na perda de peso"
        ],
        "passos": [
            "Sente-se em postura confortável com coluna ereta",
            "Inspire profundamente",
            "Expulse o ar rapidamente pelo nariz contraindo o abdômen",
            "A inspiração acontece passivamente",
            "Repita o ritmo rapidamente (1 respiração por segundo)",
            "Comece com 30 respirações, descanse e repita",
            "3 séries de 30 respirações é um bom começo"
        ],
        "dicas": [
            "O movimento vem da contração abdominal, não dos pulmões",
            "Não pratique se tiver problemas cardíacos ou hipertensão",
            "Evite durante gravidez e menstruação",
            "Não force além do seu limite",
            "A cabeça pode doer levemente - pare se sentir dor"
        ]
    },
    {
        "id": 10,
        "nome": "Meditação Chakra",
        "categoria": Category.meditacao,
        "descricao": "Técnica de meditação que foca na ativação e equilíbrio dos sete chakras principais, desde o chakra raiz até o chakra coroa.",
        "dificuldade": Difficulty.intermediario,
        "tempo_sugerido": "20-40 minutos",
        "beneficios": [
            "Equilíbrio energético completo",
            "Consciência corporal profunda",
            "Redução de bloqueios emocionais",
            "Maior conexão espiritual",
            "Bem-estar físico e emocional",
            "Equilíbrio de todos os sistemas do corpo"
        ],
        "passos": [
            "Sente-se em postura meditação confortável",
            "Relaxe completamente o corpo",
            "Foque no chakra raiz na base da coluna",
            "Visualize uma luz vermelha girando",
            "Suba gradualmente por cada chakra (vermelho, laranja, amarelo, verde, azul, anil, violeta)",
            "Permaneça em cada chakra por alguns minutos",
            "Finalize visualizando todos os chakras brilhando em harmonia"
        ],
        "dicas": [
            "Cada chakra corresponde a uma cor e uma vibração",
            "Pratique de manhã cedo para melhor resultado",
            "Cante mantras associados a cada chakra",
            "Use cristais correspondentes aos chakras",
            "Mantenha um diário de suas experiências"
        ]
    },
    {
        "id": 11,
        "nome": "Vipassana",
        "categoria": Category.meditacao,
        "descricao": "Técnica ancestral de meditação que significa 'ver as coisas como elas realmente são'. Envolve observar as sensações corporais com equanimidade.",
        "dificuldade": Difficulty.avancado,
        "tempo_sugerido": "10 minutos a horas",
        "beneficios": [
            "Desenvolve equanimidade",
            "Limpza mental profunda",
            "Redução do sofrimento",
            "Maior autoconhecimento",
            "Desenvolvimento da sabedoria",
            "Liberdade dos condicionamentos mentais"
        ],
        "passos": [
            "Comece observando a respiração natural",
            "Estenda a atenção a todo o corpo",
            "Observe todas as sensações sem reagir",
            "Mantenha equanimidade - não reaja a prazer ou desconforto",
            "Observe a impermanência de todas as sensações",
            "Permancer na observação pura",
            "Integre a prática na vida diária"
        ],
        "dicas": [
            "É mais fácil aprender em retiros de 10 dias",
            "Pratique consistentemente - todos os dias",
            "Não espere resultados imediatos",
            "A paciência é essencial",
            "A prática regular é mais importante que a duração"
        ]
    },
    {
        "id": 12,
        "nome": "Adho Mukha Svanasana (Cão de Cabeça Para Baixo)",
        "categoria": Category.hatha,
        "descricao": "Postura invertida que fortalece braços, pernas e core, alonga a coluna e os isquiotibiais, e energiza o corpo.",
        "dificuldade": Difficulty.iniciante,
        "tempo_sugerido": "1-3 minutos",
        "beneficios": [
            "Fortalece braços, ombros e pernas",
            "Alonga coluna e isquiotibiais",
            "Aumenta a energia",
            "Acalma o cérebro",
            "Melhora a digestão",
            "Equilibra o corpo"
        ],
        "passos": [
            "Início em todas as quatro faces",
            "Envolva os dedos dos pés e empurre o chão",
            "Levante os quadris para cima e para frente",
            "Forme um triângulo invertido com o corpo",
            "Estique os braços e pernas",
            "Relaxe a cabeça entre os braços",
            "Mantenha 5-8 respirações profundas"
        ],
        "dicas": [
            "É normal precisar dobrar os joelhos inicialmente",
            "Trabalhe gradualmente para esticar as pernas",
            "Espalhe os dedos das mãos amplamente",
            "Mantenha os ombros longe das orelhas",
            "Não trave os joelhos - mantenha levemente flexionados se necessário"
        ]
    }
]

recursos = [
    {
        "id": 1,
        "titulo": "Autointoxicação - B.K.S. Iyengar",
        "autor": "B.K.S. Iyengar",
        "tipo": "livro",
        "descricao": "Um guia completo sobre asanas de Hatha Yoga, incluindo técnicas detalhadas, benefícios e as filosofias subjacentes.",
        "link": "",
        "tags": ["hatha", "asanas", "clássico", "bks iyengar"]
    },
    {
        "id": 2,
        "titulo": "Autobiografia de um Iogue - Paramahansa Yogananda",
        "autor": "Paramahansa Yogananda",
        "tipo": "livro",
        "descricao": "A história de vida de Yogananda que introduziu o Kriya Yoga e a filosofia yogica ao Ocidente.",
        "link": "",
        "tags": ["kriya", "autobiografia", "yogananda", "espiritual"]
    },
    {
        "id": 3,
        "titulo": "Yoga Sutras de Patanjali - Tradução e Comentário",
        "autor": "B.S. Iyengar / Sri Swami Satchidananda",
        "tipo": "livro",
        "descricao": "Texto fundamental do Yoga que expõe os oito membros do yoga e os princípios filosóficos.",
        "link": "",
        "tags": ["filosofia", "patanjali", "clássico", "sutra"]
    },
    {
        "id": 4,
        "titulo": "Light on Pranayama - B.K.S. Iyengar",
        "autor": "B.K.S. Iyengar",
        "tipo": "livro",
        "descricao": "A bíblia da pranayama - uma exploração completa das técnicas de respiração yogica.",
        "link": "",
        "tags": ["pranayama", "respiracao", "iyengar"]
    },
    {
        "id": 5,
        "titulo": "Hatha Yoga Pradipika - Tradução e Comentário",
        "autor": "Swami Muktibodhananda (Sivananda)",
        "tipo": "livro",
        "descricao": "Tratado clássico sobre Hatha Yoga, escrito por Svatmarama no século XV. Aborda asanas, pranayama e meditação.",
        "link": "",
        "tags": ["hatha", "filosofia", "classico", "meditacao"]
    }
]

beneficios = [
    {
        "id": 1,
        "titulo": "Redução do Estresse",
        "descricao": "Práticas de yoga, especialmente as técnicas de respiração e meditação, reduzem significativamente os níveis de cortisol.",
        "categoria": Category.beneficios,
        "detalhes": [
            "Redução de 25-30% nos níveis de cortisol com prática regular",
            "Diminuição dos sintomas de transtorno de estresse pós-traumático",
            "Melhora na resposta ao estresse",
            "Redução da ansiedade generalizada"
        ],
        "estudos_cientificos": "Estudo publicado no Journal of Alternative and Complementary Medicine (2017) - 30 participantes, prática de 8 semanas, redução significativa de cortisol."
    },
    {
        "id": 2,
        "titulo": "Melhora da Postura",
        "descricao": "Asanas de Hatha Yoga fortalecem os músculos posturais e aumentam a consciência corporal.",
        "categoria": Category.beneficios,
        "detalhes": [
            "Fortalecimento dos músculos eretores da coluna",
            "Melhora da propriocepção",
            "Prevenção de dores crônicas nas costas",
            "Alinhamento postural correto"
        ],
        "estudos_cientificos": "Revista Brasileira de Reumatologia - prática de 8 semanas de yoga reduziu dor lombar crônica em 72% dos participantes."
    },
    {
        "id": 3,
        "titulo": "Aumento da Flexibilidade",
        "descricao": "Práticas regulares de asanas aumentam progressivamente a amplitude de movimento das articulações.",
        "categoria": Category.beneficios,
        "detalhes": [
            "Aumento progressivo da flexibilidade muscular",
            "Melhora da amplitude articular",
            "Prevenção de lesões",
            "Melhor qualidade de movimento"
        ],
        "estudos_cientificos": "Journal of Bodywork and Movement Therapies - flexibilidade aumentou 35% em 10 semanas de prática regular."
    },
    {
        "id": 4,
        "titulo": "Saúde Cardiovascular",
        "descricao": "Yoga e pranayama contribuem para a saúde do coração e sistema circulatório.",
        "categoria": Category.beneficios,
        "detalhes": [
            "Redução da pressão arterial",
            "Diminuição da frequência cardíaca",
            "Melhora da variabilidade do ritmo cardíaco",
            "Redução do colesterol LDL"
        ],
        "estudos_cientificos": "Circulation - Journal of American Heart Association - yoga reduz fatores de risco cardiovascular."
    },
    {
        "id": 5,
        "titulo": "Clareza Mental e Foco",
        "descricao": "Técnicas de meditação como Kriya Yoga e meditação chakra aumentam a capacidade de concentração.",
        "categoria": Category.beneficios,
        "detalhes": [
            "Aumento das ondas alfa no cérebro",
            "Melhora da memória e aprendizagem",
            "Aumento da capacidade de atenção sustentada",
            "Melhoria na tomada de decisões"
        ],
        "estudos_cientificos": "Estudo de Harvard com neurocientistas - 8 semanas de meditação aumentaram densidade da massa cinzenta."
    }
]

glossario = [
    {"termo": "Asana", "traducao": "Assento/Postura", "descricao": "Posição corporal praticada no yoga para manter o corpo saudável e estável para meditação.", "categoria": Category.hatha},
    {"termo": "Pranayama", "traducao": "Expansão da energia vital", "descricao": "Técnicas de controle da respiração para gerenciar a energia vital (prana) no corpo.", "categoria": Category.pranayama},
    {"termo": "Kriya", "traducao": "Ação/Energia espiritual", "descricao": "Técnica de meditação que utiliza a respiração para direcionar energia espiritual ao longo da coluna vertebral.", "categoria": Category.kriya},
    {"termo": "Chakra", "traducao": "Roda/Esfera de energia", "descricao": "Centros de energia na coluna vertebral que governam diferentes aspectos físicos, emocionais e espirituais.", "categoria": Category.filosofia},
    {"termo": "Prana", "traducao": "Energia vital", "descricao": "A força vital universal que permeia todo o universo e flui através do corpo.", "categoria": Category.filosofia},
    {"termo": "Kundalini", "traducao": "Energia serpente", "descricao": "Energia primordial adormecida na base da coluna, que pode ser despertada através de práticas yogicas.", "categoria": Category.kriya},
    {"termo": "Mudra", "traducao": "Gesto/Selho", "descricao": "Posições das mãos e dedos que canalizam e direcionam a energia no corpo.", "categoria": Category.hatha},
    {"termo": "Mantra", "traducao": "Instrumento de libertação", "descricao": "Sons, sílabas ou palavras repetidos na meditação para focalizar a mente e elevar a consciência.", "categoria": Category.meditacao},
    {"termo": "Nadi", "traducao": "Canal de energia", "descricao": "Canais energéticos pelo qual o prana flui. Os principais são Ida, Pingala e Sushumna.", "categoria": Category.filosofia},
    {"termo": "Meditação", "traducao": "Exercício contemplativo", "descricao": "Prática de focalização da mente para alcançar estados de consciência mais elevados.", "categoria": Category.meditacao}
]

quizz = [
    {
        "id": 1,
        "pergunta": "Quantas posturas (asanas) principais são descritas na Hatha Yoga Pradipika?",
        "alternativas": ["84", "24", "32", "108"],
        "resposta_correta": 0,
        "explicacao": "A Hatha Yoga Pradipika descreve 84 asanas principais, embora mais comumente sejam praticados cerca de 24.",
        "categoria": Category.hatha
    },
    {
        "id": 2,
        "pergunta": "O que significa 'Kriya' na tradição Kriya Yoga?",
        "alternativas": ["Força", "Ação/Energia espiritual", "Meditação", "Respiração"],
        "resposta_correta": 1,
        "explicacao": "Kriya significa ação ou processo energético. É uma técnica espiritual que direciona a energia vital ao longo da coluna vertebral.",
        "categoria": Category.kriya
    },
    {
        "id": 3,
        "pergunta": "Quantos chakras principais existem no corpo segundo a tradição yogica?",
        "alternativas": ["5", "7", "3", "12"],
        "resposta_correta": 1,
        "explicacao": "Existem 7 chakras principais: Muladhara (raiz), Svadhisthana (sacral), Manipura (plexo solar), Anahata (coração), Vishuddha (garganta), Ajna (terceiro olho) e Sahasrara (coroa).",
        "categoria": Category.filosofia
    },
    {
        "id": 4,
        "pergunta": "Qual técnica de respiração alterna entre as narinas?",
        "alternativas": ["Kapalabhati", "Ujjayi", "Nadi Shodhana", "Bhastrika"],
        "resposta_correta": 2,
        "explicacao": "Nadi Shodhana é a técnica de respiração alternada pelas narinas direita e esquerda, equilibrando os hemisférios cerebrais.",
        "categoria": Category.pranayama
    },
    {
        "id": 5,
        "pergunta": "Qual é a postura clássica de meditação?",
        "alternativas": ["Tadasana", "Sukhasana", "Padmasana", "Vajrasana"],
        "resposta_correta": 2,
        "explicacao": "Padmasana (postura do Lótus) é considerada a postura suprema de meditação no yoga.",
        "categoria": Category.hatha
    }
]

# ============================================================
# ENDPOINTS
# ============================================================

@app.get("/api/info", summary="Informações da API", response_model=ApiResponse)
def home():
    """Página inicial da API com informações gerais"""
    return {
        "sucesso": True,
        "mensagem": "Bem-vindo à Yoga API! 🧘‍♂️🧘‍♀️",
        "dados": {
            "nome": "Yoga API - Kriya & Hatha Yoga",
            "versao": "1.0.0",
            "descrição": "API completa com informações sobre Kriya Yoga e Hatha Yoga",
            "total_praticas": len(praticas),
            "total_recursos": len(recursos),
            "total_beneficios": len(beneficios),
            "total_termos_glossario": len(glossario),
            "total_quizz": len(quizz),
            "endpoints": [
                "GET /praticas - Listar todas as práticas",
                "GET /praticas/{id} - Detalhes de uma prática",
                "GET /praticas/categoria/{categoria} - Práticas por categoria",
                "GET /praticas/dificuldade/{dificuldade} - Práticas por nível",
                "GET /praticas/busca?termo=... - Buscar práticas",
                "GET /recursos - Listar recursos",
                "GET /beneficios - Listar benefícios",
                "GET /glossario - Listar termos do glossário",
                "GET /quizz - Testar seus conhecimentos",
                "GET /categorias - Listar categorias disponíveis",
                "GET /health - Status da API"
            ]
        }
    }

@app.get("/health", summary="Status da API", response_model=ApiResponse)
def health_check():
    """Verificar se a API está online"""
    return {
        "sucesso": True,
        "mensagem": "API está funcionando!",
        "dados": {
            "status": "online",
            "praticas": len(praticas),
            "recursos": len(recursos),
            "beneficios": len(beneficios)
        }
    }

@app.get("/categorias", summary="Categorias disponíveis", response_model=ApiResponse)
def get_categorias():
    """Listar todas as categorias disponíveis"""
    return {
        "sucesso": True,
        "mensagem": "Categorias disponíveis",
        "dados": [
            {"categoria": "kriya", "descricao": "Técnicas de Kriya Yoga"},
            {"categoria": "hatha", "descricao": "Posturas de Hatha Yoga"},
            {"categoria": "meditacao", "descricao": "Técnicas de meditação"},
            {"categoria": "pranayama", "descricao": "Técnicas de respiração"},
            {"categoria": "filosofia", "descricao": "Conceitos filosóficos"},
            {"categoria": "beneficios", "descricao": "Benefícios do yoga"}
        ]
    }

@app.get("/praticas", summary="Listar todas as práticas", response_model=ApiResponse)
def list_praticas(
    categoria: Optional[str] = Query(None, description="Filtrar por categoria"),
    dificuldade: Optional[str] = Query(None, description="Filtrar por nível de dificuldade"),
    buscar: Optional[str] = Query(None, description="Buscar por termo"),
    limite: int = Query(20, ge=1, le=100, description="Número máximo de resultados"),
    offset: int = Query(0, ge=0, description="Offset para paginação")
):
    """
    Listar todas as práticas de yoga com filtros opcionais.
    """
    praticas_filtradas = praticas[:]
    
    if categoria:
        praticas_filtradas = [p for p in praticas_filtradas if p['categoria'].value == categoria]
    
    if dificuldade:
        praticas_filtradas = [p for p in praticas_filtradas if p['dificuldade'] and p['dificuldade'].value == dificuldade]
    
    if buscar:
        buscar_lower = buscar.lower()
        praticas_filtradas = [
            p for p in praticas_filtradas
            if buscar_lower in p['nome'].lower() or buscar_lower in p['descricao'].lower()
        ]
    
    total = len(praticas_filtradas)
    praticas_resultado = praticas_filtradas[offset:offset + limite]
    
    return {
        "sucesso": True,
        "mensagem": f"{total} práticas encontradas",
        "dados": {
            "total": total,
            "offset": offset,
            "limite": limite,
            "praticas": praticas_resultado
        }
    }

@app.get("/praticas/{pratica_id}", summary="Detalhes de uma prática", response_model=ApiResponse)
def get_pratica(pratica_id: int):
    """Obter detalhes de uma prática específica"""
    for p in praticas:
        if p['id'] == pratica_id:
            return {
                "sucesso": True,
                "mensagem": "Prática encontrada",
                "dados": p
            }
    
    raise HTTPException(
        status_code=404,
        detail=f"Prática com ID {pratica_id} não encontrada"
    )

@app.get("/praticas/categoria/{categoria}", summary="Práticas por categoria", response_model=ApiResponse)
def get_praticas_por_categoria(categoria: str):
    """Listar práticas de uma categoria específica"""
    praticas_filtradas = [p for p in praticas if p['categoria'].value == categoria]
    
    if not praticas_filtradas:
        raise HTTPException(
            status_code=404,
            detail=f"Nenhuma prática encontrada para a categoria '{categoria}'"
        )
    
    return {
        "sucesso": True,
        "mensagem": f"{len(praticas_filtradas)} práticas na categoria {categoria}",
        "dados": praticas_filtradas
    }

@app.get("/praticas/dificuldade/{dificuldade}", summary="Práticas por nível", response_model=ApiResponse)
def get_praticas_por_dificuldade(dificuldade: str):
    """Listar práticas por nível de dificuldade"""
    praticas_filtradas = [
        p for p in praticas if p['dificuldade'] and p['dificuldade'].value == dificuldade
    ]
    
    if not praticas_filtradas:
        raise HTTPException(
            status_code=404,
            detail=f"Nenhuma prática encontrada para o nível '{dificuldade}'"
        )
    
    return {
        "sucesso": True,
        "mensagem": f"{len(praticas_filtradas)} práticas no nível {dificuldade}",
        "dados": praticas_filtradas
    }

@app.get("/praticas/busca", summary="Buscar práticas", response_model=ApiResponse)
def buscar_praticas(termo: str = Query(..., description="Termo de busca")):
    """Buscar práticas por nome ou descrição"""
    termo_lower = termo.lower()
    praticas_filtradas = [
        p for p in praticas
        if termo_lower in p['nome'].lower() or termo_lower in p['descricao'].lower()
    ]
    
    return {
        "sucesso": True,
        "mensagem": f"{len(praticas_filtradas)} práticas encontradas para '{termo}'",
        "dados": praticas_filtradas
    }

@app.get("/praticas/aleatoria", summary="Prática aleatória", response_model=ApiResponse)
def pratica_aleatoria():
    """Retornar uma prática aleatória"""
    pratica = random.choice(praticas)
    return {
        "sucesso": True,
        "mensagem": "Prática aleatória gerada",
        "dados": pratica
    }

@app.get("/praticas/tema/{tema}", summary="Práticas por tema", response_model=ApiResponse)
def praticas_por_tema(tema: str):
    """Buscar práticas por tema (benefícios, tempo, etc.)"""
    tema_lower = tema.lower()
    praticas_filtradas = []
    
    for p in praticas:
        # Buscar nos benefícios
        for beneficio in p.get('beneficios', []):
            if tema_lower in beneficio.lower():
                praticas_filtradas.append(p)
                break
        # Buscar nas dicas
        for dica in p.get('dicas', []):
            if tema_lower in dica.lower():
                if p not in praticas_filtradas:
                    praticas_filtradas.append(p)
                break
    
    if not praticas_filtradas:
        return {
            "sucesso": True,
            "mensagem": f"Nenhuma prática encontrada para o tema '{tema}'",
            "dados": []
        }
    
    return {
        "sucesso": True,
        "mensagem": f"{len(praticas_filtradas)} práticas relacionadas a '{tema}'",
        "dados": praticas_filtradas
    }

@app.get("/recursos", summary="Listar recursos", response_model=ApiResponse)
def list_recursos(
    tipo: Optional[str] = Query(None, description="Filtrar por tipo (livro, video, artigo, curso)"),
    buscar: Optional[str] = Query(None, description="Buscar por termo")
):
    """Listar recursos de estudo"""
    recursos_filtrados = recursos[:]
    
    if tipo:
        recursos_filtrados = [r for r in recursos_filtrados if r['tipo'] == tipo]
    
    if buscar:
        buscar_lower = buscar.lower()
        recursos_filtrados = [
            r for r in recursos_filtrados
            if buscar_lower in r['titulo'].lower() or buscar_lower in r['descricao'].lower()
        ]
    
    return {
        "sucesso": True,
        "mensagem": f"{len(recursos_filtrados)} recursos encontrados",
        "dados": recursos_filtrados
    }

@app.get("/beneficios", summary="Listar benefícios", response_model=ApiResponse)
def list_beneficios(
    categoria: Optional[str] = Query(None, description="Filtrar por categoria")
):
    """Listar benefícios comprovados do yoga"""
    beneficios_filtrados = beneficios[:]
    
    if categoria:
        beneficios_filtrados = [b for b in beneficios_filtrados if b['categoria'].value == categoria]
    
    return {
        "sucesso": True,
        "mensagem": f"{len(beneficios_filtrados)} benefícios encontrados",
        "dados": beneficios_filtrados
    }

@app.get("/glossario", summary="Glossário yogico", response_model=ApiResponse)
def list_glossario(
    buscar: Optional[str] = Query(None, description="Buscar termo"),
    categoria: Optional[str] = Query(None, description="Filtrar por categoria")
):
    """Listar termos do glossário de yoga"""
    glossario_filtrado = glossario[:]
    
    if buscar:
        buscar_lower = buscar.lower()
        glossario_filtrado = [
            g for g in glossario_filtrado
            if buscar_lower in g['termo'].lower() or buscar_lower in g['descricao'].lower()
        ]
    
    if categoria:
        glossario_filtrado = [g for g in glossario_filtrado if g['categoria'].value == categoria]
    
    return {
        "sucesso": True,
        "mensagem": f"{len(glossario_filtrado)} termos encontrados",
        "dados": glossario_filtrado
    }

@app.get("/glossario/{termo}", summary="Definição de um termo", response_model=ApiResponse)
def get_termo_glossario(termo: str):
    """Buscar definição de um termo específico"""
    termo_lower = termo.lower()
    for g in glossario:
        if g['termo'].lower() == termo_lower or g['traducao'].lower() == termo_lower:
            return {
                "sucesso": True,
                "mensagem": "Termo encontrado",
                "dados": g
            }
    
    raise HTTPException(
        status_code=404,
        detail=f"Termo '{termo}' não encontrado no glossário"
    )

@app.get("/quizz", summary="Quizz de yoga", response_model=ApiResponse)
def get_quizz(
    categoria: Optional[str] = Query(None, description="Filtrar por categoria"),
    quantidade: int = Query(5, ge=1, le=20, description="Número de perguntas")
):
    """Testar seus conhecimentos de yoga"""
    quizz_filtrado = quizz[:]
    
    if categoria:
        quizz_filtrado = [q for q in quizz_filtrado if q['categoria'].value == categoria]
    
    quantidade = min(quantidade, len(quizz_filtrado))
    perguntas = random.sample(quizz_filtrado, quantidade) if len(quizz_filtrado) > quantidade else quizz_filtrado
    
    return {
        "sucesso": True,
        "mensagem": f"{len(perguntas)} perguntas geradas. Responda enviando as alternativas selecionadas.",
        "dados": {
            "perguntas": perguntas,
            "instrucao": "Envie uma requisição POST para /quizz/resposta com as respostas"
        }
    }

@app.post("/quizz/resposta", summary="Enviar respostas do quizz", response_model=ApiResponse)
def enviar_resposta(respostas: dict):
    """
    Enviar respostas do quizz.
    Exemplo de body: {"respostas": [0, 1, 2, 0, 2]} (índices das alternativas)
    """
    respostas_list = respostas.get('respostas', [])
    
    if not respostas_list:
        raise HTTPException(status_code=400, detail="Envie pelo menos uma resposta")
    
    corretas = 0
    total = len(respostas_list)
    detalhes = []
    
    for i, resposta in enumerate(respostas_list):
        if i < len(quizz):
            pergunta = quizz[i]
            if resposta == pergunta['resposta_correta']:
                corretas += 1
                detalhes.append({
                    "pergunta": pergunta['pergunta'],
                    "correta": True,
                    "resposta": pergunta['alternativas'][resposta],
                    "explicacao": pergunta['explicacao']
                })
            else:
                detalhes.append({
                    "pergunta": pergunta['pergunta'],
                    "correta": False,
                    "resposta": resposta,
                    "resposta_correta": pergunta['alternativas'][pergunta['resposta_correta']],
                    "explicacao": pergunta['explicacao']
                })
    
    percentual = (corretas / total) * 100 if total > 0 else 0
    
    return {
        "sucesso": True,
        "mensagem": f"Você acertou {corretas} de {total} perguntas ({percentual:.0f}%)" ,
        "dados": {
            "corretas": corretas,
            "total": total,
            "percentual": percentual,
            "detalhes": detalhes
        }
    }

@app.get("/praticas/resumo", summary="Resumo das práticas", response_model=ApiResponse)
def resumo_praticas():
    """Resumo estatístico das práticas"""
    categorias = {}
    dificuldades = {}
    
    for p in praticas:
        cat = p['categoria'].value
        categorias[cat] = categorias.get(cat, 0) + 1
        
        if p['dificuldade']:
            diff = p['dificuldade'].value
            dificuldades[diff] = dificuldades.get(diff, 0) + 1
    
    # Buscar práticas com mais benefícios
    mais_beneficios = max(praticas, key=lambda x: len(x['beneficios']))
    
    return {
        "sucesso": True,
        "mensagem": "Resumo das práticas",
        "dados": {
            "total_praticas": len(praticas),
            "por_categoria": categorias,
            "por_dificuldade": dificuldades,
            "maior_beneficios": {
                "nome": mais_beneficios['nome'],
                "quantidade": len(mais_beneficios['beneficios']),
                "beneficios": mais_beneficios['beneficios']
            }
        }
    }

@app.get("/praticas/detalhado", summary="Práticas detalhadas", response_model=ApiResponse)
def praticas_detalhadas(
    incluir_passos: bool = Query(True, description="Incluir passo a passo"),
    incluir_dicas: bool = Query(True, description="Incluir dicas")
):
    """
    Retornar todas as práticas com detalhes completos (passo a passo e dicas).
    """
    praticas_completa = []
    
    for p in praticas:
        pratica_detalhada = {
            "id": p['id'],
            "nome": p['nome'],
            "categoria": p['categoria'].value,
            "descricao": p['descricao'],
            "dificuldade": p['dificuldade'].value if p['dificuldade'] else None,
            "tempo_sugerido": p['tempo_sugerido'],
            "beneficios": p['beneficios']
        }
        
        if incluir_passos:
            pratica_detalhada['passos'] = p['passos']
        
        if incluir_dicas:
            pratica_detalhada['dicas'] = p['dicas']
        
        praticas_completa.append(pratica_detalhada)
    
    return {
        "sucesso": True,
        "mensagem": f"{len(praticas_completa)} práticas detalhadas",
        "dados": praticas_completa
    }


# ============================================================
# Execução
# ============================================================

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
