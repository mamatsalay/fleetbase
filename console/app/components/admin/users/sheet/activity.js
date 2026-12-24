import Component from '@glimmer/component';
import { tracked } from '@glimmer/tracking';
import { inject as service } from '@ember/service';
import { action } from '@ember/object';
import { task } from 'ember-concurrency';
import translate from '@fleetbase/ember-ui/utils/translate';

const FILTERS = [
    {
        id: 'all',
        get label() {
            return translate('console-js.everything', 'Everything');
        },
    },
    {
        id: 'sign_in',
        get label() {
            return translate('console-js.sign-ins', 'Sign-ins');
        },
    },
    {
        id: 'security',
        get label() {
            return translate('console-js.security', 'Security');
        },
    },
    {
        id: 'admin',
        get label() {
            return translate('console-js.admin-actions', 'Admin actions');
        },
    },
];

/** U4: the person's trail (`admin/users/{id}/activity`, core-api #359). */
export default class AdminUsersSheetActivityComponent extends Component {
    @service fetch;
    @service adminCapabilities;
    @tracked events = [];
    @tracked type = 'all';

    filters = FILTERS;

    constructor() {
        super(...arguments);
        if (this.adminCapabilities.has('user_activity')) {
            this.load.perform();
        }
    }

    get filterTabs() {
        return FILTERS.map((filter) => ({ ...filter, isActive: filter.id === this.type }));
    }

    @task({ restartable: true }) *load() {
        try {
            const { events } = yield this.fetch.get(`admin/users/${this.args.user.uuid ?? this.args.user.id}/activity`, { type: this.type });
            this.events = events ?? [];
        } catch {
            this.events = [];
        }
    }

    @action setType(filter) {
        this.type = filter.id;
        this.load.perform();
    }
}
