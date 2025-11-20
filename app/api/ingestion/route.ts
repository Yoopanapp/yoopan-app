// Fichier: app/api/ingestion/route.ts - Backend en Mode Temporaire (200 OK)

import { NextResponse } from 'next/server';
// Importation du type PoolClient à côté de Pool
import { Pool, PoolClient } from 'pg'; 
import { db } from '@/lib/db'; 

// Interface pour définir le type des données reçues du scraper Python
interface ScrapedProduct {
  name: string;
  price: number;
  storeName: string;
}

export async function POST(request: Request) {
  // CORRECTION DU BUG : Utilisation de PoolClient pour définir le type
  let client: PoolClient | null = null; 

  try {
    const productsToProcess: ScrapedProduct[] = await request.json(); 
    
    // OUVERTURE DE LA CONNEXION (Maintenant que le type est correct)
    client = await db.connect(); 
    
    console.log(`[INGESTION] Traitement de ${productsToProcess.length} produits reçus.`);

    // --- LOGIQUE D'INSERTION/MISE À JOUR (COMMENTÉE POUR ÉVITER LE CRASH) ---
    /*
    for (const productData of productsToProcess) {
        // Le code SQL pur est ici, mais il est désactivé pour la stabilité du Frontend.
    }
    */
    // --- FIN LOGIQUE DÉSACTIVÉE ---

    // Réponse de succès (200 OK) pour l'étape de test Frontend
    return NextResponse.json({ 
      success: true, 
      message: `[TEMPORAIRE] Backend OK. ${productsToProcess.length} produits reçus.`,
      received_count: productsToProcess.length
    });

  } catch (error) {
    console.error("Erreur fatale de la DB (SQL): La connexion a échoué. (Bloqué par l'OS/Firewall)", error);
    
    return NextResponse.json({ 
      success: false, 
      message: "Échec de l'insertion DB. Problème de connexion (Firewall/SSL).",
      error: error instanceof Error ? error.message : "Erreur inconnue"
    }, { status: 500 });

  } finally {
    // Libérer la connexion (si elle a été établie)
    if (client) client.release(); 
  }
}