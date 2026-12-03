# 🧘 Yoga API - Kriya & Hatha Yoga

API FastAPI completa com informações sobre Kriya Yoga e Hatha Yoga, com interface web integrada.

## 🚀 Instalação

```bash
cd yoga-api
pip install -r requirements.txt
```

## ▶️ Execução

### Iniciar a API:
```bash
python -m uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

### Acessar:
- **Interface Web:** http://localhost:8000/index.html
- **Documentação da API:** http://localhost:8000/docs
- **API Redoc:** http://localhost:8000/redoc

## 📋 Endpoints

| Método | Endpoint | Descrição |
|--------|----------|-----------|
| GET | `/` | Informações gerais da API |
| GET | `/praticas` | Listar todas as práticas |
| GET | `/praticas/{id}` | Detalhes de uma prática |
| GET | `/praticas/categoria/{categoria}` | Práticas por categoria |
| GET | `/praticas/dificuldade/{dificuldade}` | Práticas por nível |
| GET | `/praticas/busca?termo=` | Buscar práticas |
| GET | `/praticas/aleatoria` | Prática aleatória |
| GET | `/praticas/tema/{tema}` | Práticas por tema |
| GET | `/praticas/resumo` | Resumo estatístico |
| GET | `/praticas/detalhado` | Práticas detalhadas |
| GET | `/recursos` | Listar recursos de estudo |
| GET | `/beneficios` | Listar benefícios |
| GET | `/glossario` | Glossário de termos |
| GET | `/glossario/{termo}` | Definicao de termo |
| GET | `/quizz` | Quizz de yoga |
| POST | `/quizz/resposta` | Enviar respostas do quizz |
| GET | `/categorias` | Categorias disponíveis |
| GET | `/health` | Status da API |

## 📂 Estrutura

```
yoga-api/
├── main.py          # API FastAPI
├── index.html       # Interface web
├── requirements.txt # Dependências
└── README.md
```

## 🧘 Conteúdo

- **12+ práticas** de Kriya, Hatha, Meditação e Pranayama
- **5 benefícios** com comprovação científica
- **10+ termos** no glossário
- **5 recursos** de estudo
- **Quizz interativo** para testar conhecimentos
