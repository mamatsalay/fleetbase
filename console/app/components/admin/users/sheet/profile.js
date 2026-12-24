import Component from '@glimmer/component';
import { inject as service } from '@ember/service';
import { day, mask } from '../sheet';
import translate from '@fleetbase/ember-ui/utils/translate';

/** U1: who the person is, and the two moderation levers most asked for. */
export default class AdminUsersSheetProfileComponent extends Component {
    @service adminCapabilities;

    get canModerate() {
        return this.adminCapabilities.has('user_moderation');
    }

    get impersonateIsLegacy() {
        return !this.adminCapabilities.has('impersonation');
    }

    get facts() {
        const user = this.args.user ?? {};
        return [
            { label: translate('console-js.name', 'Name'), value: user.name },
            { label: translate('console-js.type', 'Type'), value: user.type === 'customer' ? 'Customer' : user.type === 'admin' ? 'Admin' : 'User (staff)' },
            { label: translate('console-js.status', 'Status'), value: this.args.status?.label },
            { label: translate('console-js.email', 'Email'), value: mask(user.email) },
            { label: translate('console-js.phone', 'Phone'), value: user.phone },
            { label: translate('console-js.created', 'Created'), value: day(user.created_at) },
            { label: translate('console-js.email-verified', 'Email verified'), value: day(user.email_verified_at) ?? 'No' },
            { label: translate('console-js.phone-verified', 'Phone verified'), value: user.phone ? (day(user.phone_verified_at) ?? 'No') : '—' },
            { label: translate('console-js.system-admin', 'System admin'), value: this.args.isAdmin ? 'Yes' : 'No' },
        ].map((fact) => ({ ...fact, value: fact.value ?? '—' }));
    }
}
