import { setTranslator } from '@fleetbase/ember-ui/utils/translate';

/**
 * Lets the text that lives in JavaScript (here and in the extensions) be translated.
 */
export function initialize(appInstance) {
    setTranslator(appInstance.lookup('service:intl'));
}

export default {
    name: 'set-translator',
    // Extensions and widgets read their titles as they load.
    before: ['load-extensions', 'initialize-widgets'],
    initialize,
};
