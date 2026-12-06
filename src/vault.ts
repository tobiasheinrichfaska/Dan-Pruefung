import { createVault } from 'local-vault';
import { SLOT } from './logic/speicher.ts';

/** Ein Tresor für die ganze App: IndexedDB `dan-pruefung-vault`, Daten verschlüsselt in `dan-pruefung-bestand`. */
export const vault = createVault({ prefix: 'dan-pruefung', slots: [SLOT] });
