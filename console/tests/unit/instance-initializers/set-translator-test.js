import { module, test } from 'qunit';
import translate, { setTranslator } from '@fleetbase/ember-ui/utils/translate';
import initializer, { initialize } from '@fleetbase/console/instance-initializers/set-translator';

module('Unit | Instance Initializer | set-translator', function (hooks) {
    hooks.afterEach(function () {
        setTranslator(null);
    });

    test('text in JavaScript goes through the intl service', function (assert) {
        const intl = { locale: ['ru-ru'], exists: (key) => key === 'x.saved', t: () => 'Сохранено.' };
        initialize({ lookup: (name) => (name === 'service:intl' ? intl : null) });

        assert.strictEqual(translate('x.saved', 'Saved.'), 'Сохранено.');
        assert.strictEqual(translate('x.other', 'Other'), 'Other');
    });

    test('it runs before the extensions and the widgets are set up', function (assert) {
        assert.deepEqual(initializer.before, ['load-extensions', 'initialize-widgets']);
    });
});
