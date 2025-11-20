// Fichier: app/page.tsx - Page d'Accueil YooPan (MVP)

import { CompareForm } from '@/components/CompareForm';

export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 p-4">
      
      {/* HEADER / TITRE */}
      <header className="text-center mb-10 mt-[-5vh]">
        <h1 className="text-5xl font-extrabold text-[#3A84F7] sm:text-6xl">
          YooPan
        </h1>
        <p className="mt-2 text-xl font-medium text-gray-700">
          Comparez toutes les enseignes en un clic.
        </p>
        <p className="mt-1 text-lg text-[#2DC653]">
          Trouvez le panier le moins cher près de chez vous.
        </p>
      </header>

      {/* BLOC DE RECHERCHE PRINCIPAL */}
      <main className="w-full max-w-lg bg-white p-8 rounded-xl shadow-2xl">
        <CompareForm />
      </main>

      {/* PIED DE PAGE / STATUT */}
      <footer className="mt-12 text-center text-sm text-gray-500">
        <p>Données actualisées quotidiennement. Fonctionne en Île-de-France.</p>
        <p className="text-xs mt-1">Version MVP 0.1</p>
      </footer>
    </div>
  );
}