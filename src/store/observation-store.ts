import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface Animal {
  id: string;
  species: string;
  name: string;
  enclosure: string;
  dateOfBirth?: string;
  sex?: 'male' | 'female';
  tags?: string[];
}

export interface Observation {
  id: string;
  animalId: string;
  watcherId: string;
  timestamp: string;
  rawText: string;
  confidence: number;
  entities: {
    animal?: { species?: string; name?: string; id?: string };
    behavior?: { type?: string; intensity?: string; duration_sec?: number };
    vitals?: { temperature_c?: number; weight_kg?: number };
    feeding?: { food?: string; amount_g?: number; time?: string };
    location?: { enclosure?: string; zone?: string };
    alert?: { severity?: string; message?: string };
  };
  status: 'processing' | 'completed' | 'verified' | 'flagged';
  alerts?: Array<{
    type: 'temperature' | 'behavior' | 'weight' | 'health';
    severity: 'low' | 'medium' | 'high' | 'critical';
    message: string;
  }>;
}

export interface Alert {
  id: string;
  animalId: string;
  type: 'temperature' | 'behavior' | 'weight' | 'health';
  severity: 'low' | 'medium' | 'high' | 'critical';
  message: string;
  timestamp: string;
  isRead: boolean;
  observationId?: string;
}

interface ObservationState {
  animals: Animal[];
  observations: Observation[];
  alerts: Alert[];
  selectedAnimal: Animal | null;
  filters: {
    dateRange: { start: string; end: string };
    animalId?: string;
    status?: Observation['status'];
    alertLevel?: Alert['severity'];
  };
  
  // Actions
  addAnimal: (animal: Animal) => void;
  updateAnimal: (id: string, updates: Partial<Animal>) => void;
  removeAnimal: (id: string) => void;
  
  addObservation: (observation: Observation) => void;
  updateObservation: (id: string, updates: Partial<Observation>) => void;
  removeObservation: (id: string) => void;
  
  addAlert: (alert: Alert) => void;
  markAlertAsRead: (id: string) => void;
  removeAlert: (id: string) => void;
  
  setSelectedAnimal: (animal: Animal | null) => void;
  setFilters: (filters: Partial<ObservationState['filters']>) => void;
  
  // Computed
  getAnimalObservations: (animalId: string) => Observation[];
  getUnreadAlerts: () => Alert[];
  getCriticalAlerts: () => Alert[];
  getFilteredObservations: () => Observation[];
}

export const useObservationStore = create<ObservationState>()(
  persist(
    (set, get) => ({
      animals: [
        {
          id: 'giraffe-1',
          species: 'Жираф',
          name: 'Жужа',
          enclosure: 'Африканская саванна',
          dateOfBirth: '2018-06-15',
          sex: 'female',
          tags: ['взрослая', 'активная']
        },
        {
          id: 'lion-1',
          species: 'Лев',
          name: 'Симба',
          enclosure: 'Хищники',
          dateOfBirth: '2019-03-22',
          sex: 'male',
          tags: ['молодой', 'игривый']
        },
        {
          id: 'elephant-1',
          species: 'Слон',
          name: 'Майя',
          enclosure: 'Слоновник',
          dateOfBirth: '2015-11-08',
          sex: 'female',
          tags: ['взрослая', 'спокойная']
        }
      ],
      observations: [],
      alerts: [],
      selectedAnimal: null,
      filters: {
        dateRange: {
          start: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          end: new Date().toISOString().split('T')[0]
        }
      },
      
      addAnimal: (animal) => set(state => ({
        animals: [...state.animals, animal]
      })),
      
      updateAnimal: (id, updates) => set(state => ({
        animals: state.animals.map(animal => 
          animal.id === id ? { ...animal, ...updates } : animal
        )
      })),
      
      removeAnimal: (id) => set(state => ({
        animals: state.animals.filter(animal => animal.id !== id),
        observations: state.observations.filter(obs => obs.animalId !== id),
        alerts: state.alerts.filter(alert => alert.animalId !== id)
      })),
      
      addObservation: (observation) => {
        set(state => ({
          observations: [observation, ...state.observations]
        }));
        
        // Check for alerts based on the observation
        const alerts: Alert[] = [];
        
        if (observation.entities.vitals?.temperature_c) {
          const temp = observation.entities.vitals.temperature_c;
          if (temp < 35 || temp > 39.5) {
            alerts.push({
              id: `alert-${Date.now()}-temp`,
              animalId: observation.animalId,
              type: 'temperature',
              severity: temp < 30 || temp > 42 ? 'critical' : 'high',
              message: `Температура ${temp}°C вне нормы (35-39.5°C)`,
              timestamp: new Date().toISOString(),
              isRead: false,
              observationId: observation.id
            });
          }
        }
        
        if (observation.entities.behavior?.type?.includes('агрессив')) {
          alerts.push({
            id: `alert-${Date.now()}-behavior`,
            animalId: observation.animalId,
            type: 'behavior',
            severity: 'medium',
            message: `Зафиксировано агрессивное поведение`,
            timestamp: new Date().toISOString(),
            isRead: false,
            observationId: observation.id
          });
        }
        
        if (alerts.length > 0) {
          set(state => ({
            alerts: [...alerts, ...state.alerts]
          }));
        }
      },
      
      updateObservation: (id, updates) => set(state => ({
        observations: state.observations.map(obs => 
          obs.id === id ? { ...obs, ...updates } : obs
        )
      })),
      
      removeObservation: (id) => set(state => ({
        observations: state.observations.filter(obs => obs.id !== id)
      })),
      
      addAlert: (alert) => set(state => ({
        alerts: [alert, ...state.alerts]
      })),
      
      markAlertAsRead: (id) => set(state => ({
        alerts: state.alerts.map(alert => 
          alert.id === id ? { ...alert, isRead: true } : alert
        )
      })),
      
      removeAlert: (id) => set(state => ({
        alerts: state.alerts.filter(alert => alert.id !== id)
      })),
      
      setSelectedAnimal: (animal) => set({ selectedAnimal: animal }),
      
      setFilters: (filters) => set(state => ({
        filters: { ...state.filters, ...filters }
      })),
      
      getAnimalObservations: (animalId) => {
        return get().observations.filter(obs => obs.animalId === animalId);
      },
      
      getUnreadAlerts: () => {
        return get().alerts.filter(alert => !alert.isRead);
      },
      
      getCriticalAlerts: () => {
        return get().alerts.filter(alert => 
          alert.severity === 'critical' || alert.severity === 'high'
        );
      },
      
      getFilteredObservations: () => {
        const { observations, filters } = get();
        return observations.filter(obs => {
          const obsDate = new Date(obs.timestamp).toISOString().split('T')[0];
          const inDateRange = obsDate >= filters.dateRange.start && obsDate <= filters.dateRange.end;
          const matchesAnimal = !filters.animalId || obs.animalId === filters.animalId;
          const matchesStatus = !filters.status || obs.status === filters.status;
          
          return inDateRange && matchesAnimal && matchesStatus;
        });
      }
    }),
    {
      name: 'observation-store'
    }
  )
);