# 🚀 AI Generations

> **Jogos e aplicações gerados com IA local em tempo real.**

## 🤖 Stack de IA Local

Todos os projetos neste repositório foram gerados **completamente com IA rodando localmente**, utilizando a seguinte infraestrutura:

| Componente | Configuração |
|------------|--------------|
| **GPU** | NVIDIA GB10 Grace Blackwell |
| **Modelo LLM** | [Qwen3.6-35B-A3B-NVFP4](https://huggingface.co/nvidia/Qwen3.6-35B-A3B-NVFP4) |
| **Inferência** | [vLLM](https://github.com/vllm-project/vllm) |
| **Agente** | [Pi Coding Agent](https://github.com/earendil-works/pi-coding-agent) |
| **Janela de Contexto** | 65K tokens |
| **Iterações por projeto** | Menos de 5 |

## 🎮 Projetos

### 🏎️ Car Game
Um jogo de corrida completo gerado em um único arquivo HTML.

### 🥊 Smash Bros
Um jogo de luta estilo Smash Bros com múltiplos personagens e mecânicas de combate.

### 🧘 Yoga API
Uma aplicação web completa com API backend em Python para gestão de poses de ioga.

## ⚡ Performance

| Métrica | Valor |
|---------|-------|
| GPU | NVIDIA GB10 Grace Blackwell (ARM + GPU unificada) |
| Modelo | Qwen3.6-35B-A3B-NVFP4 (NVFP4 quantizado) |
| Framework | vLLM com PagedAttention e CUDA Graphs |
| Contexto | 65K tokens — código completo mantido na memória |
| Iterações | < 5 iterações por projeto |
| Pipeline | Pi Harness orquestra geração, execução e refinamento |

## 📋 Como Rodar

### Car Game
Basta abrir `car-game.html` no navegador.

### Smash Bros
Abra `smash-bros/index.html` no navegador.

### Yoga API
```bash
cd yoga-api
pip install -r requirements.txt
python main.py
```

## 🏗️ Arquitetura do Pipeline

```
Pi Coding Agent
    │
    ├── Context Window: 65K tokens (código inteiro vivo)
    ├── Loop: Geração → Execução → Feedback (< 5 iterações)
    └── LLM: Qwen3.6-35B-A3B-NVFP4 @ GB10 Grace Blackwell
```

O **Pi Harness** coordena o ciclo completo:
1. **Geração** — O LLM gera código com base no prompt
2. **Execução** — O código é executado e testado
3. **Feedback** — Bugs e melhorias são reportados ao LLM
4. **Refinamento** — O modelo corrige e otimiza

Tudo isso em **menos de 5 iterações** por projeto.

## 💡 Por que isso importa?

Esta demonstração prova que é possível gerar aplicações completas e funcionais
**100% localmente**, sem depender de APIs cloud. A combinação de:

- **Hardware** — GB10 Grace Blackwell (CPU ARM + GPU com memória unificada)
- **Modelo** — Qwen3.6-35B com quantização NVFP4 (eficiência extrema)
- **Infraestrutura** — vLLM (inferência de alta performance)
- **Agentes** — Pi Harness (orquestração inteligente)

... permite gerar, executar e refinar código em tempo real, no hardware local,
com qualidade competitiva em relação a modelos cloud maiores.

---

> Gerados localmente com NVIDIA GB10 Grace Blackwell + Pi Coding Agent + Qwen3.6
