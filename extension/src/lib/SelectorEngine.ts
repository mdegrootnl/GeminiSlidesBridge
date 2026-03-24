export interface SelectorDefinition {
    id: string;
    description: string;
    levels: Record<number, string>;
}

export interface SelectorRegistry {
    version: string;
    selectors: Record<string, SelectorDefinition>;
}

export class SelectorEngine {
    private registry: SelectorRegistry | null = null;

    constructor() {
        this.loadRegistry();
    }

    private async loadRegistry() {
        try {
            const response = await fetch(chrome.runtime.getURL('selectors.json'));
            this.registry = await response.json();
        } catch (e) {
            console.error('[SelectorEngine] Failed to load selectors.json', e);
        }
    }

    public resolve(selectorId: string): HTMLElement | null {
        if (!this.registry) return null;
        const definition = this.registry.selectors[selectorId];
        if (!definition) return null;

        for (let level = 1; level <= 5; level++) {
            const query = definition.levels[level];
            if (!query) continue;
            const el = document.querySelector(query) as HTMLElement;
            if (el) return el;
        }
        return null;
    }
}

export const selectorEngine = new SelectorEngine();
