import { createContext } from 'react';

// Route-specific controls stay owned by their page, even in a unified toolbar.
export const MacToolbarTarget = createContext<HTMLDivElement | null | undefined>(undefined);
