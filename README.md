# NetWatch

Dashboard réseau maison interactif en temps réel. Monitore tous les appareils de votre réseau local, visualise le trafic, bloque les requêtes DNS indésirables, détecte les anomalies et donne une vue complète de la santé de votre infrastructure réseau.

## Fonctionnalités

- **Découverte réseau** — Scan automatique des appareils (nmap/ARP), identification fabricant via MAC
- **Monitoring latence** — Ping continu vers gateway et DNS publics, graphes temps réel via WebSocket
- **Bande passante** — Suivi du débit par appareil, top consommateurs, historique 30j
- **DNS** — Intégration Pi-hole / AdGuard Home, stats de blocage, log requêtes en direct
- **Speed tests** — Tests automatiques périodiques, comparaison avec le débit FAI
- **Alertes** — Détection nouveaux appareils, latence élevée, débit faible, ports dangereux
- **Sécurité** — Scan de ports, score de sécurité, détection ports dangereux
- **Carte réseau** — Visualisation topologique interactive (canvas + force simulation)

## Stack

- **Frontend** : React 18, Vite, TailwindCSS, Recharts, Framer Motion
- **Backend** : Node.js, Express, Socket.io, SQLite (better-sqlite3)
- **Conteneurisation** : Docker

## Démarrage rapide

### Avec Docker (recommandé)

```bash
# 1. Éditer config.yaml avec votre sous-réseau et gateway
# 2. Lancer
docker compose up -d

# Ouvrir http://localhost:3000
```

### Mode développement

```bash
npm install
npm run dev
# Frontend: http://localhost:5173
# Backend:  http://localhost:3000
```

### Mode démo (données simulées)

```bash
# Sans Docker
cd packages/server && npx tsx src/index.ts --demo

# Avec Docker
# Décommenter la ligne "command" dans docker-compose.yml
```

## Configuration

Éditez `config.yaml` à la racine du projet. Les paramètres essentiels :

| Paramètre | Description | Défaut |
|---|---|---|
| `network.subnet` | Sous-réseau à scanner | `192.168.1.0/24` |
| `network.gateway` | IP du routeur | `192.168.1.1` |
| `dns.provider` | `pihole`, `adguard` ou `none` | `none` |
| `speedtest.expected_down` | Débit FAI descendant (Mbps) | `500` |

## Utilisation avec vos données réelles

Pour monitorer votre propre réseau :

1. **Éditez `config.yaml`** avec votre sous-réseau (`192.168.x.0/24`) et l'IP de votre routeur
2. **Installez nmap** sur la machine hôte (nécessaire pour le scan réseau)
3. **Lancez sans `--demo`** — le serveur utilisera nmap et ping réels
4. **DNS** : si vous avez Pi-hole ou AdGuard Home, configurez l'URL et la clé API
5. **Permissions** : le conteneur Docker a besoin de `NET_RAW` et `NET_ADMIN` + `network_mode: host`

## Prérequis (hors Docker)

- Node.js 20+
- nmap (pour la découverte réseau)
- speedtest-cli (pour les tests de débit)

## Architecture

```
netwatch/
├── packages/
│   ├── server/          # Backend Node.js (Express + Socket.io + SQLite)
│   └── client/          # Frontend React (Vite + Tailwind)
├── docker-compose.yml
├── Dockerfile
└── config.yaml
```

## Licence

MIT
