import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type ProcessingMode = "standard" | "deep";

export interface ProcessingSettings {
  defaultMode: ProcessingMode;
  autoProcess: boolean;
  lastModeUpdate: Date;
}

interface SettingsState {
  processing: ProcessingSettings;
  
  // Actions
  setProcessingMode: (mode: ProcessingMode) => void;
  setAutoProcess: (enabled: boolean) => void;
  getProcessingMode: () => ProcessingMode;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set, get) => ({
      processing: {
        defaultMode: 'standard',
        autoProcess: true,
        lastModeUpdate: new Date()
      },
      
      setProcessingMode: (mode) => {
        set(state => ({
          processing: {
            ...state.processing,
            defaultMode: mode,
            lastModeUpdate: new Date()
          }
        }));
      },
      
      setAutoProcess: (enabled) => {
        set(state => ({
          processing: {
            ...state.processing,
            autoProcess: enabled
          }
        }));
      },
      
      getProcessingMode: () => {
        return get().processing.defaultMode;
      }
    }),
    {
      name: 'settings-store'
    }
  )
);