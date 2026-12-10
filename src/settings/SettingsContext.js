import { createContext, useContext } from 'react';

// Context delle impostazioni (lingua e accessibilità): App lo mette intorno a tutto il sito
// con SettingsProvider, e ogni componente lo legge con useSettings(), senza passare props.
export const SettingsContext = createContext(null);

// Hook personalizzato: un nome più chiaro di useContext(SettingsContext).
export const useSettings = () => useContext(SettingsContext);
