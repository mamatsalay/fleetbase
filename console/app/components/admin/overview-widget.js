import Component from '@glimmer/component';
import { tracked } from '@glimmer/tracking';
import { inject as service } from '@ember/service';
import { task } from 'ember-concurrency';
import translate from '@fleetbase/ember-ui/utils/translate';

export default class AdminOverviewWidgetComponent extends Component {
    @service fetch;

    @tracked metrics = {};
    @tracked error = null;

    constructor() {
        super(...arguments);
        this.load.perform();
    }

    get title() {
        return translate('console-js.admin-overview', 'Admin Overview');
    }

    get items() {
        return [
            { label: translate('console-js.users', 'Users'), value: this.metrics.usersTotal?.value ?? 0 },
            { label: translate('console-js.organizations', 'Organizations'), value: this.metrics.organizationsTotal?.value ?? 0 },
            { label: translate('console-js.active-admins', 'Active admins'), value: this.metrics.activeAdmins?.value ?? 0 },
            { label: translate('console-js.needs-attention', 'Needs attention'), value: this.metrics.organizationsAttention?.value ?? 0 },
        ];
    }

    @task *load() {
        try {
            const [usersTotal, organizationsTotal, activeAdmins, organizationsAttention] = yield Promise.all([
                this.fetch.get('metrics/admin/kpis/users-total'),
                this.fetch.get('metrics/admin/kpis/organizations-total'),
                this.fetch.get('metrics/admin/kpis/active-admins'),
                this.fetch.get('metrics/admin/kpis/organizations-attention'),
            ]);
            this.metrics = {
                usersTotal,
                organizationsTotal,
                activeAdmins,
                organizationsAttention,
            };
            this.error = null;
        } catch (error) {
            this.error = error?.message ?? translate('console-js.unable-to-load-admin-overview', 'Unable to load admin overview.');
        }
    }
}
