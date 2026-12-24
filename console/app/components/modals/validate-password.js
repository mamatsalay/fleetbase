import Component from '@glimmer/component';
import { tracked } from '@glimmer/tracking';
import { inject as service } from '@ember/service';
import { task } from 'ember-concurrency';
import translate from '@fleetbase/ember-ui/utils/translate';

export default class ModalsValidatePasswordComponent extends Component {
    @service fetch;
    @service notifications;
    // The constructor assigns the modal's options straight away, so this initializer
    // never runs.
    /* istanbul ignore next -- always assigned before first read */
    @tracked options = {};
    @tracked password;
    @tracked confirmPassword;

    constructor(owner, { options }) {
        super(...arguments);
        this.options = options;
        this.setupOptions();
    }

    setupOptions() {
        this.options.title = translate('console-js.validate-current-password', 'Validate Current Password');
        this.options.acceptButtonText = translate('console-js.validate-password', 'Validate Password');
        this.options.declineButtonHidden = true;
        this.options.confirm = (modal) => {
            modal.startLoading();
            return this.validatePassword.perform();
        };
    }

    @task *validatePassword() {
        let isPasswordValid = false;

        try {
            yield this.fetch.post('users/validate-password', {
                password: this.password,
                password_confirmation: this.confirmPassword,
            });

            isPasswordValid = true;
        } catch (error) {
            this.notifications.serverError(error, translate('console-js.invalid-current-password', 'Invalid current password.'));
        }

        if (typeof this.options.onValidated === 'function') {
            this.options.onValidated(isPasswordValid);
        }

        return isPasswordValid;
    }
}
