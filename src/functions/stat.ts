interface Stats {
    totalPhrases: number;
    totalUsers: number;
    accuracy: number;
  }
  
  export async function fetchStats(): Promise<Stats> {
    const extensionId = localStorage.getItem("extension_id");
    // console.log("extensionId fonctions", extensionId);
    try {
      const response = await fetch('/api/stats', {
        headers: extensionId && extensionId !== "null" ? {
          'X-Extension-Id': extensionId
        } : {}
      });
  
      if (!response.ok) {
        throw new Error(`Erreur HTTP: ${response.status}`);
      }
  
      const data = await response.json();
      return data;
    } catch (error) {
      console.error("Erreur lors de la récupération des statistiques:", error);
      return {
        totalPhrases: 1900,
        totalUsers: 18,
        accuracy: 90,
      };
    }
  }