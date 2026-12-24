import Controller from '@ember/controller';
import { inject as service } from '@ember/service';
import { tracked } from '@glimmer/tracking';
import { action } from '@ember/object';
import { task } from 'ember-concurrency';
import errorText from '../../utils/error-text';
import translate from '@fleetbase/ember-ui/utils/translate';

export default class AuthVerificationController extends Controller {
    @service fetch;
    @service notifications;
    @service modalsManager;
    @service currentUser;
    @service router;
    @service session;
    @service intl;

    /** props */
    @tracked hello;
    @tracked token;
    @tracked code;
    @tracked email;
    /** Why the code was refused, under its boxes. */
    @tracked error = null;
    @tracked queryParams = ['hello', 'token', 'code'];

    @action setCode(code) {
        this.code = code;
        if (code) {
            this.error = null;
        }
    }

    @task *verifyCode() {
        this.error = null;
        try {
            const { status, token } = yield this.fetch.post('auth/verify-email', { token: this.token, code: this.code, email: this.email, authenticate: true });
            if (status === 'ok') {
                this.notifications.success(translate('console-js.email-successfully-verified', 'Email successfully verified!'));

                if (token) {
                    this.notifications.info(translate('console-js.welcome-to-t', 'Welcome to {t}', { t: this.intl.t('app.name') }));
                    this.session.manuallyAuthenticate(token);

                    return this.router.transitionTo('console');
                }

                return this.router.transitionTo('auth.login');
            }
        } catch (error) {
            this.error = errorText(error, this.intl.t('auth.login.oauth.errors.generic'));
        }
    }

    @action resendBySms() {
        this.modalsManager.show('modals/verify-by-sms', {
            title: translate('console-js.verify-account-by-phone', 'Verify Account by Phone'),
            acceptButtonText: translate('console-js.send', 'Send'),
            phone: this.currentUser.phone,
            confirm: async (modal) => {
                modal.startLoading();
                const phone = modal.getOption('phone');
                if (!phone) {
                    this.notifications.error(translate('console-js.no-phone-number-provided', 'No phone number provided.'));
                    return modal.stopLoading();
                }

                try {
                    await this.fetch.post('onboard/send-verification-sms', { phone, session: this.hello });
                    this.notifications.success(translate('console-js.verification-code-sms-sent', 'Verification code SMS sent!'));
                    modal.done();
                } catch (error) {
                    this.notifications.serverError(error);
                    modal.stopLoading();
                }
            },
        });
    }

    @action resendEmail() {
        this.modalsManager.show('modals/resend-verification-email', {
            title: translate('console-js.resend-verification-code', 'Resend Verification Code'),
            acceptButtonText: translate('console-js.send', 'Send'),
            email: this.email ?? this.currentUser.email,
            confirm: async (modal) => {
                modal.startLoading();
                const email = modal.getOption('email');
                if (!email) {
                    this.notifications.error(translate('console-js.no-email-number-provided', 'No email number provided.'));
                    return modal.stopLoading();
                }

                try {
                    await this.fetch.post('onboard/send-verification-email', { email, session: this.hello });
                    this.notifications.success(translate('console-js.verification-code-email-sent', 'Verification code email sent!'));
                    modal.done();
                } catch (error) {
                    this.notifications.serverError(error);
                    modal.stopLoading();
                }
            },
        });
    }
}
