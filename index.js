/**
 * Kitani provider for SillyTavern.
 *
 * Adds Kitani to the Chat Completion source list, in the "Custom Providers" group.
 * Under the hood it is a Custom (OpenAI-compatible) connection to https://api.kitani.ai/v1.
 * The extension only describes the connection. It never connects on its own and never stores or
 * reads a key: the user picks Kitani, chooses a key and clicks Connect.
 *
 * Based on SillyTavern's provider extension example (AGPL-3.0).
 */

/* global SillyTavern */

/** @typedef {import('../../../custom-providers.js').CustomProviderDefaults} CustomProviderDefaults */
/** @typedef {import('../../../custom-providers.js').ModelSetup} ModelSetup */
/** @typedef {import('../../../custom-providers.js').AuthPolicy} AuthPolicy */
/** @typedef {import('../../../custom-providers.js').CustomProviderControls} CustomProviderControls */
/** @typedef {import('../../../custom-providers.js').Registration} Registration */

// Saved connections refer to this id. Do not change it.
const PROVIDER_ID = 'kitani';
const PROVIDER_LABEL = 'Kitani';

/** @type {CustomProviderDefaults} */
const CONNECTION = {
    custom_url: 'https://api.kitani.ai/v1',
    custom_model: '',
};

/** @type {ModelSetup} */
const MODELS = {
    // The full list is read from https://api.kitani.ai/v1/models after connecting.
    mode: 'discover',
    suggestions: [
        { id: 'z-ai/glm-5.3', label: 'GLM 5.3' },
        { id: 'qwen/qwen3.8-27b-uncensored', label: 'Qwen 3.8 27B Uncensored' },
        { id: 'TheDrummer/Cydonia-24B-v4.3', label: 'Cydonia 24B v4.3' },
    ],
};

/** @type {AuthPolicy} */
const AUTH = { mode: 'bearer', required: true };

const LINKS = {
    documentationUrl: 'https://kitani.ai/docs',
    supportUrl: 'https://github.com/kitani-inc/SillyTavern-Kitani/issues',
    note: 'Create an API key at kitani.ai/dashboard/api-keys.',
};

// Kitani passes SillyTavern's sampling settings through to the model, so nothing is hidden.
/** @type {CustomProviderControls} */
const CONTROLS = { hide: [], show: [] };

/**
 * Runs right before a request built for Kitani is sent. Kitani accepts SillyTavern's requests as they are.
 * @param {object} _request The Chat Completion request SillyTavern built
 * @param {object} _settings This extension's saved settings
 */
function adjustRequest(_request, _settings) {}

const DEFAULT_SETTINGS = {};
const OWN_INPUTS = [];

// ===== You should not need to change anything below =========================

const SETTINGS_KEY = `provider_${PROVIDER_ID}`;
const LOG_PREFIX = `[Provider: ${PROVIDER_LABEL}]`;
/** @type {Registration|null} */
let registration = null;

/** Reads this extension's saved settings, filling in defaults. */
function getSettings() {
    const { extensionSettings } = SillyTavern.getContext();
    extensionSettings[SETTINGS_KEY] = { ...DEFAULT_SETTINGS, ...extensionSettings[SETTINGS_KEY] };
    return extensionSettings[SETTINGS_KEY];
}

/** Whether this provider is the connection that is selected right now. For the interface only, see onRequestReady(). */
function isActive() {
    return Boolean(registration) && SillyTavern.getContext().customProviders.active() === registration.id;
}

/**
 * @param {object} request The request SillyTavern built
 * @param {{customProviderId: string|null}} [context] Says which provider the request was built for
 */
function onRequestReady(request, context) {
    // Compare with the request's own provider, not with what is selected now:
    // the user can switch providers while a request is still being prepared.
    if (registration && context?.customProviderId === registration.id) {
        adjustRequest(request, getSettings());
    }
}

/** Puts the inputs of block 6 into the provider card. SillyTavern empties that area when another connection takes over. */
function renderOwnInputs() {
    const slot = document.getElementById('custom_provider_extension_settings');
    if (!slot || !isActive() || slot.childElementCount) {
        return;
    }

    const settings = getSettings();
    for (const input of OWN_INPUTS) {
        const label = document.createElement('label');
        label.textContent = input.label;
        const select = document.createElement('select');
        select.className = 'text_pole';
        for (const option of input.options) {
            select.add(new Option(option.label, option.value));
        }
        select.value = settings[input.key];
        select.addEventListener('change', () => {
            settings[input.key] = select.value;
            SillyTavern.getContext().saveSettingsDebounced();
        });
        label.append(select);
        slot.append(label);
    }
}

/** Runs on "activate" and "enable". Both can fire, so registering twice must be harmless. */
export function onActivate() {
    if (registration) {
        return;
    }

    const { customProviders, eventSource, eventTypes } = SillyTavern.getContext();
    if (!customProviders || customProviders.apiVersion !== 1) {
        console.warn(`${LOG_PREFIX} This SillyTavern version does not support Custom providers (API version 1). Nothing was added.`);
        return;
    }

    try {
        // SillyTavern works out which extension this call comes from, so there is no extension name to maintain here.
        registration = customProviders.register(PROVIDER_ID, {
            label: PROVIDER_LABEL,
            defaults: CONNECTION,
            models: MODELS,
            auth: AUTH,
            controls: CONTROLS,
            ...LINKS,
        });
    } catch (error) {
        // An invalid definition is rejected with a message that names the field.
        console.error(`${LOG_PREFIX} Could not register the provider:`, error);
        return;
    }

    eventSource.on(eventTypes.CHAT_COMPLETION_SETTINGS_READY, onRequestReady);
    eventSource.on(eventTypes.CUSTOM_CONNECTION_CHANGED, renderOwnInputs);
    eventSource.on(eventTypes.CHATCOMPLETION_SOURCE_CHANGED, renderOwnInputs);
    renderOwnInputs();
}

/** Runs on "disable", "delete" and "clean". Connections the user saved keep working without the extension. */
export function onDisable() {
    if (!registration) {
        return;
    }

    const { eventSource, eventTypes } = SillyTavern.getContext();
    eventSource.removeListener(eventTypes.CHAT_COMPLETION_SETTINGS_READY, onRequestReady);
    eventSource.removeListener(eventTypes.CUSTOM_CONNECTION_CHANGED, renderOwnInputs);
    eventSource.removeListener(eventTypes.CHATCOMPLETION_SOURCE_CHANGED, renderOwnInputs);
    registration.unregister();
    registration = null;
    // SillyTavern empties the inputs area as well; this keeps it tidy even on an older version.
    document.getElementById('custom_provider_extension_settings')?.replaceChildren();
}
