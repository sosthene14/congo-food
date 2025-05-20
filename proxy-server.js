// proxy-server.js - version corrigée avec gestion des timeouts
import express from 'express';
import cors from 'cors';
import { createProxyMiddleware } from 'http-proxy-middleware';
import morgan from 'morgan';
import http from 'http';

// Configuration
const PORT = 3000;
const API_SERVICE_URL = 'http://127.0.0.1:8081';  // Votre serveur CodeIgniter
const FRONTEND_URL = 'http://127.0.0.1:5173';     // Votre frontend
const TIMEOUT = 30000; // 30 secondes de timeout

// Créer une nouvelle application Express
const app = express();

// Logging des requêtes
app.use(morgan('dev'));

// Autoriser CORS - configuration très permissive pour le débogage
app.use(cors({
  origin: '*', // Autorise toutes les origines
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
  allowedHeaders: '*'
}));

// Parser le corps des requêtes avant le proxy
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Route de test pour vérifier que le serveur est en ligne
app.get('/ping', (req, res) => {
  res.json({ status: 'ok', message: 'Le serveur proxy est en ligne' });
});

// Middleware pour capturer toutes les requêtes et les traiter manuellement
app.use('/', async (req, res) => {
  console.log(`[Requête reçue] ${req.method} ${req.url}`);
  console.log(`[Headers entrants] ${JSON.stringify(req.headers)}`);
  
  if (req.body && Object.keys(req.body).length > 0) {
    console.log(`[Corps de la requête] ${JSON.stringify(req.body)}`);
  }
  
  // Ajouter automatiquement le préfixe /api s'il n'est pas déjà présent
  let apiPath = req.url;
  if (!apiPath.startsWith('/api') && apiPath !== '/ping') {
    apiPath = '/api' + apiPath;
    console.log(`[Path modifié] Ajout du préfixe /api: ${apiPath}`);
  }
  
  // Options pour la requête au backend
  const options = {
    hostname: '127.0.0.1',
    port: 8081,
    path: apiPath, // Utiliser le chemin modifié
    method: req.method,
    headers: {
      ...req.headers,
      host: '127.0.0.1:8081', // Important pour que le backend sache qui il est
      'content-type': req.headers['content-type'] || 'application/json'
    },
    timeout: TIMEOUT
  };
  
  // Supprimer les en-têtes qui ne devraient pas être transmis
  delete options.headers['host'];
  delete options.headers['connection'];
  
  console.log(`[Envoi au backend] ${JSON.stringify(options)}`);
  
  // Créer une requête manuelle au backend
  const backendReq = http.request(options, (backendRes) => {
    console.log(`[Réponse du backend] Status: ${backendRes.statusCode}`);
    console.log(`[En-têtes du backend] ${JSON.stringify(backendRes.headers)}`);
    
    // Configurer les en-têtes CORS explicitement
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', '*');
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    
    // Copier les en-têtes du backend vers la réponse
    Object.keys(backendRes.headers).forEach(key => {
      // Ne pas copier les en-têtes CORS ou de transfert qui pourraient causer des problèmes
      if (!['access-control-allow-origin', 'access-control-allow-methods', 
            'access-control-allow-headers', 'transfer-encoding'].includes(key.toLowerCase())) {
        res.setHeader(key, backendRes.headers[key]);
      }
    });
    
    // Définir le statut de la réponse
    res.status(backendRes.statusCode);
    
    // Collecter les données de la réponse
    let responseData = '';
    backendRes.on('data', (chunk) => {
      responseData += chunk;
    });
    
    // Finaliser la réponse
    backendRes.on('end', () => {
      try {
        console.log(`[Données du backend] ${responseData}`);
        // Tenter de parser en JSON si le format semble correct
        if (responseData && responseData.trim().startsWith('{')) {
          try {
            const jsonData = JSON.parse(responseData);
            res.json(jsonData);
          } catch(e) {
            // Si ce n'est pas du JSON valide, renvoyer comme texte
            res.send(responseData);
          }
        } else {
          // Envoyer comme texte brut
          res.send(responseData);
        }
      } catch (error) {
        console.error(`[Erreur de traitement de réponse] ${error.message}`);
        res.status(500).json({ error: 'Erreur de traitement de la réponse' });
      }
    });
  });
  
  // Gérer les erreurs de requête
  backendReq.on('error', (error) => {
    console.error(`[Erreur de requête] ${error.message}`);
    res.status(500).json({ error: `Erreur de connexion au backend: ${error.message}` });
  });
  
  // Gérer les timeouts
  backendReq.on('timeout', () => {
    console.error(`[Timeout] La requête a expiré après ${TIMEOUT}ms`);
    backendReq.destroy();
    res.status(504).json({ error: 'La requête a expiré (timeout)' });
  });
  
  // Si c'est une requête OPTIONS, on répond immédiatement
  if (req.method === 'OPTIONS') {
    backendReq.destroy(); // Annuler la requête au backend
    return res.status(204).end();
  }
  
  // Si la requête a un corps, l'envoyer au backend
  if (['POST', 'PUT', 'PATCH'].includes(req.method) && req.body) {
    const bodyData = JSON.stringify(req.body);
    backendReq.write(bodyData);
  }
  
  // Terminer la requête
  backendReq.end();
});

// Middleware pour capturer les requêtes non trouvées
app.use((req, res) => {
  console.log(`[404] Route non trouvée: ${req.method} ${req.url}`);
  res.status(404).json({ status: 'error', message: 'Route non trouvée' });
});

// Démarrer le serveur
app.listen(PORT, () => {
  console.log(`
==============================================
🚀 Serveur proxy démarré sur http://127.0.0.1:${PORT}
↪️ Redirection vers ${API_SERVICE_URL}
⏱️ Timeout configuré à ${TIMEOUT}ms
📝 Mode de débogage activé
==============================================
  `);
});