import axios from 'axios';

const THROTTLE_TIME = 250; // 500ms entre chaque requête
const MAX_QUEUE_TIME = 5000; // 5 secondes maximum d'attente dans la file

interface QueueItem {
  timestamp: number;
  execute: () => Promise<any>;
}

class ThrottledAxiosInstance {
  private lastRequestTime: number = 0;
  private requestQueue: QueueItem[] = [];
  private isProcessingQueue: boolean = false;

  private instance = axios.create({
    baseURL: '/api',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  constructor() {
    // Ajouter l'intercepteur pour gérer le throttling
    this.instance.interceptors.request.use(async (config) => {
      const now = Date.now();
      const timeSinceLastRequest = now - this.lastRequestTime;

      // Si nous devons attendre
      if (timeSinceLastRequest < THROTTLE_TIME) {
        // Créer une promesse qui sera résolue quand ce sera notre tour
        return new Promise((resolve, reject) => {
          const queueItem: QueueItem = {
            timestamp: now,
            execute: async () => {
              try {
                // Vérifier si la requête n'est pas trop vieille
                if (Date.now() - now > MAX_QUEUE_TIME) {
                  reject(new Error('La requête a expiré dans la file d\'attente'));
                  return;
                }
                this.lastRequestTime = Date.now();
                resolve(config);
              } catch (error) {
                reject(error);
              }
            },
          };

          this.requestQueue.push(queueItem);
          this.processQueue();
        });
      }

      // Si nous pouvons faire la requête immédiatement
      this.lastRequestTime = now;
      return config;
    });
  }

  private async processQueue() {
    if (this.isProcessingQueue || this.requestQueue.length === 0) return;

    this.isProcessingQueue = true;

    while (this.requestQueue.length > 0) {
      const now = Date.now();
      const timeSinceLastRequest = now - this.lastRequestTime;

      if (timeSinceLastRequest >= THROTTLE_TIME) {
        const nextRequest = this.requestQueue.shift();
        if (nextRequest) {
          await nextRequest.execute();
        }
      } else {
        // Attendre le temps nécessaire avant la prochaine requête
        await new Promise(resolve => 
          setTimeout(resolve, THROTTLE_TIME - timeSinceLastRequest)
        );
      }
    }

    this.isProcessingQueue = false;
  }

  // Méthodes pour exposer l'instance axios
  public get<T = any>(url: string, config?: any) {
    return this.instance.get<T>(url, config);
  }

  public post<T = any>(url: string, data?: any, config?: any) {
    return this.instance.post<T>(url, data, config);
  }

  public put<T = any>(url: string, data?: any, config?: any) {
    return this.instance.put<T>(url, data, config);
  }

  public delete<T = any>(url: string, config?: any) {
    return this.instance.delete<T>(url, config);
  }
}

export const axiosInstance = new ThrottledAxiosInstance(); 
