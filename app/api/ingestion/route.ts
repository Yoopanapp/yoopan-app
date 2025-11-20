// Fichier: app/api/ingestion/route.ts - Logique finale avec SQL (Correction promo_price)

import { NextResponse } from 'next/server';
import { db } from '@/lib/db'; 
import { PoolClient } from 'pg'; 

interface ScrapedProduct {
  name: string;
  price: number;
  storeName: string;
}

export async function POST(request: Request) {
  let client: PoolClient | null = null; 

  try {
    const productsToProcess: ScrapedProduct[] = await request.json(); 
    
    // La connexion au Pooler est réussie sur Vercel !
    client = await db.connect(); 
    
    console.log(`[INGESTION] Traitement de ${productsToProcess.length} produits via Pure SQL...`);

    // --- LOGIQUE D'INSERTION/MISE À JOUR ---
    
    for (const productData of productsToProcess) {
        
        // --- 1. Trouver ou Créer le Magasin (Store) ---
        let storeResult = await client.query('SELECT id, name FROM "Store" WHERE name = $1', [productData.storeName]);
        let storeId;
        
        if (storeResult.rows.length === 0) {
            let newStore = await client.query(
                'INSERT INTO "Store" (name, postal_code, type, is_active) VALUES ($1, $2, $3, $4) RETURNING id',
                [productData.storeName, '75000', 'Drive', true]
            );
            storeId = newStore.rows[0].id;
        } else {
            storeId = storeResult.rows[0].id;
        }

        // --- 2. Trouver ou Créer le Produit Générique (Product) ---
        let productResult = await client.query('SELECT id FROM "Product" WHERE generic_name = $1', [productData.name]);
        let productId;

        if (productResult.rows.length === 0) {
            let newProduct = await client.query(
                'INSERT INTO "Product" (generic_name, category, brand) VALUES ($1, $2, $3) RETURNING id',
                [productData.name, 'Divers', 'Inconnu']
            );
            productId = newProduct.rows[0].id;
        } else {
            productId = productResult.rows[0].id;
        }
        
        // --- 3. Insérer/Mettre à Jour le Prix Spécifique (StoreProduct) ---
        const priceValue = parseFloat(productData.price.toString());
        // FIX CRUCIAL: Utiliser le prix normal comme prix promo par défaut pour éviter l'erreur NOT NULL.
        const promoPriceValue = priceValue; 
        const storeSku = productData.name; 

        const upsertQuery = `
            INSERT INTO "StoreProduct" (store_id, product_id, store_sku, store_name, price, promo_price, "last_updated", is_promo) 
            VALUES ($1, $2, $3, $4, $5, $6, NOW(), FALSE)
            ON CONFLICT (store_id, store_sku) DO UPDATE 
            SET price = EXCLUDED.price, 
                promo_price = EXCLUDED.promo_price,       
                "last_updated" = EXCLUDED."last_updated"
            RETURNING id;
        `;
        const updatedProductPrice = await client.query(upsertQuery, 
            [storeId, productId, storeSku, productData.name, priceValue, promoPriceValue] // On passe $6 avec promoPriceValue
        );
        const storeProductId = updatedProductPrice.rows[0].id;


        // --- 4. Insérer le Prix dans l'Historique (PriceHistory) ---
        await client.query(
            'INSERT INTO "PriceHistory" (store_product_id, price, date_recorded) VALUES ($1, $2, NOW())',
            [storeProductId, priceValue]
        );
    }
    
    // --- FIN LOGIQUE D'INSERTION/MISE À JOUR ---

    return NextResponse.json({ 
      success: true, 
      message: `✅ Succès de l'insertion SQL : ${productsToProcess.length} produits insérés/mis à jour.`,
      received_count: productsToProcess.length
    });

  } catch (error) {
    console.error("Erreur fatale de la DB (SQL):", error);
    
    return NextResponse.json({ 
      success: false, 
      message: "Échec de l'insertion DB. Une contrainte SQL n'est pas respectée.",
      error: error instanceof Error ? error.message : "Erreur inconnue"
    }, { status: 500 });

  } finally {
    if (client) client.release(); 
  }
}