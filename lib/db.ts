// Fichier: lib/db.ts - Connexion Pure node-postgres DÉBLOQUÉE

import { Pool } from 'pg';

// Utilise la variable DATABASE_URL dans le pool de connexion
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  
  // CORRECTION FINALE : Contournement du problème de certificat SSL sur ton PC
  ssl: {
      rejectUnauthorized: false, 
  },
});

// Exporte le pool de connexion pour que les API puissent faire des requêtes
export const db = pool;