import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { useSettingsStore } from './settings-store';

export type ProcessingMode = "standard" | "deep";

export interface ProcessingReport {
  id: string;
  recordingId: string;
  filename: string;
  duration: number;
  createdAt: Date;
  processingMode: ProcessingMode;
  transcript: string;
  entities: {
    animal?: { species?: string; name?: string; id?: string };
    behavior?: { type?: string; intensity?: string; duration_sec?: number };
    vitals?: { temperature_c?: number; weight_kg?: number };
    feeding?: { food?: string; amount_g?: number; time?: string };
    location?: { enclosure?: string; zone?: string };
    alert?: { severity?: string; message?: string };
  };
  confidence: number;
  processingTime: number;
}

interface AudioState {
  reports: ProcessingReport[];
  isProcessing: boolean;
  
  // Actions  
  processAudioFile: (file: Blob, filename: string, duration: number) => Promise<ProcessingReport>;
  addReport: (report: Omit<ProcessingReport, 'id'>) => string;
  updateReport: (id: string, updates: Partial<ProcessingReport>) => void;
  removeReport: (id: string) => void;
  clearAll: () => void;
}

export const useAudioStore = create<AudioState>()(
  persist(
    (set, get) => ({
      reports: [],
      isProcessing: false,
      
      processAudioFile: async (file, filename, duration) => {
        set({ isProcessing: true });
        
        try {
          // Get current processing mode from settings
          const mode = useSettingsStore.getState().getProcessingMode();
          
          // Simulate backend processing
          await new Promise(resolve => setTimeout(resolve, 2000 + Math.random() * 3000));
          
          // Mock processing results
          const reportData: Omit<ProcessingReport, 'id'> = {
            recordingId: `rec_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            filename,
            duration,
            createdAt: new Date(),
            processingMode: mode,
            transcript: mode === 'deep' 
              ? "Самка жирафа Жужа ведет себя спокойно, температура тела 37.8 градусов Цельсия, потребляет 700 грамм люцерны. Отмечается нормальная активность и здоровое состояние."
              : "Жираф Жужа спокойна, температура 37.8°C, ест люцерну 700г.",
            entities: {
              animal: { species: "жираф", name: "Жужа", id: "giraffe_001" },
              behavior: { type: "спокойное", intensity: "низкая" },
              vitals: { temperature_c: 37.8 },
              feeding: { food: "люцерна", amount_g: 700 }
            },
            confidence: mode === 'deep' ? 0.92 : 0.85,
            processingTime: mode === 'deep' ? 4.2 : 2.1
          };
          
          // Create report
          const reportId = get().addReport(reportData);
          const report = get().reports.find(rep => rep.id === reportId)!;
          
          return report;
          
        } catch (error) {
          throw new Error('Ошибка при обработке аудиофайла');
        } finally {
          set({ isProcessing: false });
        }
      },
      
      addReport: (report) => {
        const id = `rep_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        const newReport: ProcessingReport = {
          ...report,
          id
        };
        
        set(state => ({
          reports: [...state.reports, newReport]
        }));
        
        return id;
      },
      
      updateReport: (id, updates) => {
        set(state => ({
          reports: state.reports.map(rep => 
            rep.id === id ? { ...rep, ...updates } : rep
          )
        }));
      },
      
      removeReport: (id) => {
        set(state => ({
          reports: state.reports.filter(rep => rep.id !== id)
        }));
      },
      
      clearAll: () => set({ 
        reports: [],
        isProcessing: false 
      })
    }),
    {
      name: 'audio-store',
      partialize: (state) => ({
        // Only persist reports
        reports: state.reports
      })
    }
  )
);