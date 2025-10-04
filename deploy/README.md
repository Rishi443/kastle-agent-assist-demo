# Agent Assist Deployment Guide

## Deployment to copilot.kastle.ai

### Prerequisites
- Access to Kastle AWS account
- kubectl configured for the Kastle cluster
- Docker Hub access for pushing images

### Deployment Steps

1. **Build the Docker image:**
```bash
docker build -t kastle/agent-assist:latest .
docker push kastle/agent-assist:latest
```

2. **Deploy to Kubernetes:**
```bash
kubectl apply -f deploy/k8s/
```

3. **Update DNS:**
- Add CNAME record for `copilot.kastle.ai` pointing to the load balancer

### Environment Variables
The following environment variables need to be set in the Kubernetes deployment:

- `NEXT_PUBLIC_API_URL`: https://kapi.prod1.kastle.ai
- `OPENAI_API_KEY`: Your OpenAI API key (optional, for enhanced features)
- `DEEPGRAM_API_KEY`: Your Deepgram API key (optional, for real transcription)
- `ANTHROPIC_API_KEY`: Your Anthropic API key (optional, for Claude support)

### Local Development
```bash
npm install
npm run dev
```

### Production Build
```bash
npm run build
npm start
```
