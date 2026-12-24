import Component from '@glimmer/component';
import { tracked } from '@glimmer/tracking';
import { inject as service } from '@ember/service';
import { task } from 'ember-concurrency';
import translate from '@fleetbase/ember-ui/utils/translate';

const LEVELS = {
    none: {
        tone: 'success',
        get label() {
            return translate('console-js.up-to-date', 'Up to date');
        },
    },
    info: {
        tone: 'info',
        get label() {
            return translate('console-js.update-available', 'Update available');
        },
    },
    warning: {
        tone: 'warning',
        get label() {
            return translate('console-js.no-longer-supported', 'No longer supported');
        },
    },
    critical: {
        tone: 'danger',
        get label() {
            return translate('console-js.security-fix-available', 'Security fix available');
        },
    },
};

/** Maintenance › Updates: the running version against the latest release (`updates/status`, `updates/check`). */
export default class AdminPagesUpdatesComponent extends Component {
    @service fetch;
    @service notifications;
    @tracked status = null;

    constructor() {
        super(...arguments);
        this.load.perform();
    }

    get level() {
        if (this.status && this.status.checked === false) {
            return { tone: 'default', label: translate('console-js.not-checked', 'Not checked') };
        }
        return LEVELS[this.status?.level] ?? LEVELS.none;
    }

    get tone() {
        return this.level.tone;
    }

    get label() {
        return this.level.label;
    }

    @task *load() {
        this.status = yield this.fetch.get('updates/status').catch(() => null);
    }

    @task *check() {
        try {
            this.status = yield this.fetch.post('updates/check');
        } catch (error) {
            this.notifications.serverError(error);
        }
    }
}
