# Fichier: scraper/api_client.py
import requests
import json
from datetime import datetime

# URL de l'API Next.js locale (doit être en cours d'exécution)
API_URL = "http://127.0.0.1:3000/api/ingestion"

def send_data_to_yoopan(data_list):
    """Envoie la liste des produits scrapés à l'API de YooPan."""
    headers = {'Content-Type': 'application/json'}
    try:
        # Envoie la liste des produits au format JSON
        response = requests.post(API_URL, data=json.dumps(data_list), headers=headers)
        response.raise_for_status() # Lève une exception pour les codes 4xx/5xx
        
        # Affiche le statut de l'API Next.js
        print(f"✅ Insertion réussie. Statut: {response.status_code}")
        print(response.json())
        
    except requests.exceptions.RequestException as e:
        print(f"❌ Erreur lors de l'envoi des données : {e}")

# --- TEST INITIAL ---
if __name__ == "__main__":
    
    print("Tentative d'envoi d'un jeu de données factice...")
    
    # Jeu de données minimal pour tester la connexion (simule le scraper)
    test_data = [
        {
            "name": "Lait Bio Demi-Écrémé 1L",
            "price": 1.25,
            "storeName": "Carrefour Express"
        },
        {
            "name": "Pâtes Penne Rigate 500g",
            "price": 0.99,
            "storeName": "Leclerc Drive"
        }
    ]
    
    send_data_to_yoopan(test_data)