import { useEffect, useState } from 'react';
import { SettingsContext } from './SettingsContext';
import { translate } from '../i18n';

const LANG_KEY = 'epibooks-lang';
const A11Y_KEY = 'epibooks-a11y';

// try/catch: il localStorage può essere bloccato.
const loadLang = () => {
    try {
        return localStorage.getItem(LANG_KEY) === 'en' ? 'en' : 'it';
    } catch {
        return 'it';
    }
};

// Se non c'è una scelta salvata, parte acceso quando il sistema chiede più contrasto.
const loadA11y = () => {
    try {
        const saved = localStorage.getItem(A11Y_KEY);
        if (saved !== null) return saved === 'on';
    } catch {
        // si usa la preferenza del sistema
    }
    return window.matchMedia('(prefers-contrast: more)').matches;
};

const save = (key, value) => {
    try {
        localStorage.setItem(key, value);
    } catch {
        // la scelta vale fino al ricaricamento
    }
};

// Fornisce lingua e accessibilità a tutti i componenti che ha dentro (children).
function SettingsProvider({ children }) {
    const [lang, setLang] = useState(loadLang);
    const [a11y, setA11y] = useState(loadA11y);

    // Effetti verso l'esterno di React: attributi su <html> e salvataggio.
    // lang: lo screen reader legge con la pronuncia giusta. data-a11y: attiva gli stili in App.css.
    useEffect(() => {
        document.documentElement.lang = lang;
        save(LANG_KEY, lang);
    }, [lang]);

    useEffect(() => {
        document.documentElement.dataset.a11y = a11y ? 'on' : 'off';
        save(A11Y_KEY, a11y ? 'on' : 'off');
    }, [a11y]);

    const settings = {
        lang,
        // Formato di numeri e prezzi: 4,2 in italiano, 4.2 in inglese.
        locale: lang === 'en' ? 'en-US' : 'it-IT',
        t: (key, vars) => translate(lang, key, vars),
        toggleLang: () => setLang((current) => (current === 'it' ? 'en' : 'it')),
        a11y,
        toggleA11y: () => setA11y((current) => !current),
    };

    // Da React 19 il context si usa direttamente come componente (prima: SettingsContext.Provider).
    return <SettingsContext value={settings}>{children}</SettingsContext>;
}

export default SettingsProvider;
