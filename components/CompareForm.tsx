// Fichier: components/CompareForm.tsx (Logique d'envoi API)

'use client'; 

import React, { useState } from 'react';

export const CompareForm = () => {
  const [list, setList] = useState('');
  const [zipCode, setZipCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setResult(null);

    // Préparer les données pour l'API (simuler une liste de produits)
    const productsToSend = list
        .split('\n') // Sépare chaque ligne
        .map(item => item.trim()) // Nettoie les espaces
        .filter(item => item.length > 0) // Supprime les lignes vides
        .map(item => ({
            name: item,
            price: 0, // Le scraper déterminera le prix, nous mettons 0 ici
            storeName: `MagasinTemporaire_${zipCode}` // Nom temporaire basé sur le CP
        }));

    if (productsToSend.length === 0) {
        setLoading(false);
        setResult("Veuillez entrer au moins un produit.");
        return;
    }

    try {
        // Envoi des données à ton API Backend (qui est en mode 200 OK pour l'instant)
        const response = await fetch('/api/ingestion', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(productsToSend),
        });

        const data = await response.json();

        if (response.ok) {
            setResult(`✅ Réussi ! ${data.received_count} produits reçus par l'API.`);
            // Normalement, ici tu redirigerais vers la page de résultats
        } else {
            // Cela capturera notre ancien 500 ou l'erreur du serveur
            setResult(`❌ Erreur API (${response.status}): ${data.message || 'Problème de communication.'}`);
        }

    } catch (error) {
        setResult("❌ Erreur Réseau. Vérifiez que le serveur Next.js est lancé.");
    } finally {
        setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      
      {/* CHAMP DE SAISIE PRINCIPAL (LISTE DE COURSES) */}
      <div className="relative">
        <textarea
          rows={4}
          className="w-full resize-none p-4 border-2 border-gray-300 rounded-lg focus:ring-4 focus:ring-[#3A84F7] focus:border-[#3A84F7] transition duration-150 text-base shadow-inner"
          placeholder="Entrez votre liste de courses ici (ex: lait&#10;œufs&#10;pâtes&#10;huile...)"
          value={list}
          onChange={(e) => setList(e.target.value)}
          required
        />
      </div>

      {/* CHAMP CODE POSTAL */}
      <div>
        <input
          type="text"
          className="w-full p-3 border-2 border-gray-300 rounded-lg focus:ring-4 focus:ring-[#3A84F7] focus:border-[#3A84F7] transition duration-150 text-base"
          placeholder="Code Postal (ex: 75001) - Pour la proximité"
          value={zipCode}
          onChange={(e) => setZipCode(e.target.value)}
          maxLength={5}
          required
        />
      </div>

      {/* BOUTON D'ACTION PRINCIPAL */}
      <button
        type="submit"
        className="w-full py-4 text-white text-xl font-bold bg-[#2DC653] hover:bg-[#25A749] rounded-lg shadow-lg transition duration-200 transform hover:scale-[1.01] focus:outline-none focus:ring-4 focus:ring-green-400 disabled:opacity-50"
        disabled={loading}
      >
        {loading ? 'Chargement...' : '🛒 Comparer mon Panier'}
      </button>

      {/* AFFICHAGE DES RÉSULTATS/ERREURS */}
      {result && (
        <div className={`p-3 rounded-lg text-center font-medium ${result.startsWith('✅') ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
          {result}
        </div>
      )}
      
    </form>
  );
};