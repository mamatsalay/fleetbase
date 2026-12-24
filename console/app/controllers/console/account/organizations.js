import Controller, { inject as controller } from '@ember/controller';
import { tracked } from '@glimmer/tracking';
import { inject as service } from '@ember/service';
import { action } from '@ember/object';
import translate from '@fleetbase/ember-ui/utils/translate';

/** The server changes only the organization that is open. */
const OPEN_IT_FIRST = 'Open it first';

export default class ConsoleAccountOrganizationsController extends Controller {
    @controller('console') console;
    @service currentUser;
    @service modalsManager;
    @service notifications;
    @service organizations;
    @service router;

    /** The organization open in the sheet (`OrganizationSheet`), or null. */
    @tracked edited = null;

    get rows() {
        return [...(this.model ?? [])].map((organization) => {
            const isCurrent = organization.id === this.currentUser.companyId;
            const isOwner = this.#isOwner(organization);

            return {
                organization,
                isCurrent,
                role: isOwner ? 'Owner' : (organization.role ?? 'Member'),
                items: this.#menu(organization, { isCurrent, isOwner }),
            };
        });
    }

    #isOwner(organization) {
        return Boolean(organization.ownerId) && organization.ownerId === this.currentUser.id;
    }

    /** What can be done with an organization. Its last member cannot leave it: nobody could open it again. */
    #menu(organization, { isCurrent, isOwner }) {
        const isAlone = isOwner && !(organization.users_count > 1);
        const isOnly = this.model.length < 2;
        const item = (label, action, blocked = null) => {
            const description = isCurrent ? blocked : OPEN_IT_FIRST;
            return { label, action, description, disabled: Boolean(description) };
        };

        return [
            isOwner && item('Edit', () => this.editOrganization(organization)),
            isOwner && item('Give to someone else', () => this.giveOrganization(organization), isAlone ? 'You are its only member' : null),
            item('Leave', () => this.leaveOrganization(organization), isOnly ? 'It is your only organization' : isAlone ? 'You are its only member' : null),
        ].filter(Boolean);
    }

    @action openOrganization(organization) {
        return this.console.switchOrganization(organization);
    }

    @action addOrganization() {
        this.console.createOrJoinOrg();
    }

    @action async joinOrganization(invitation) {
        try {
            await this.organizations.join(invitation);
        } catch (error) {
            this.notifications.serverError(error);
        }
    }

    @action async declineInvitation(invitation) {
        try {
            await this.organizations.decline(invitation);
            this.notifications.success(
                translate('console-js.invitation-from-organization-declined', 'Invitation from {organization} declined', { organization: invitation.organization.name })
            );
        } catch (error) {
            this.notifications.serverError(error);
        }
    }

    /** Leaving opens the next organization; an owner names the new one first. */
    @action leaveOrganization(organization) {
        if (this.#isOwner(organization)) {
            return this.#chooseOwner(organization, { leave: true });
        }

        this.modalsManager.show('modals/leave-organization', {
            title: translate('console-js.leave-organization', 'Leave {organization}?', { organization: organization.name }),
            modalClass: 'modal-sm',
            organization,
            declineButtonText: translate('console-js.stay', 'Stay'),
            acceptButtonText: translate('console-js.leave', 'Leave'),
            acceptButtonScheme: 'danger',
            // Open until it worked: a failure leaves it to try again.
            keepOpen: true,
            confirm: async (modal) => {
                modal.startLoading();
                try {
                    await organization.leave();
                } catch (error) {
                    modal.stopLoading();
                    this.notifications.serverError(error);
                    return;
                }
                this.organizations.open(this.#nextName(organization));
            },
        });
    }

    @action giveOrganization(organization) {
        this.#chooseOwner(organization, { leave: false });
    }

    #chooseOwner(organization, { leave }) {
        organization.loadUsers({ exclude: [this.currentUser.id] });

        this.modalsManager.show('modals/leave-organization', {
            title: leave
                ? translate('console-js.choose-a-new-owner-first', 'Choose a new owner first')
                : translate('console-js.give-organization-to-someone-else', 'Give {organization} to someone else', { organization: organization.name }),
            modalClass: 'modal-sm',
            organization,
            needsOwner: true,
            leave,
            newOwnerId: null,
            acceptButtonText: leave ? translate('console-js.give-it-and-leave', 'Give it and leave') : translate('console-js.give-it', 'Give it'),
            acceptButtonScheme: leave ? 'danger' : 'primary',
            acceptButtonDisabled: true,
            selectNewOwner: (newOwnerId) => {
                const name = [...(organization.users ?? [])].find((user) => user.id === newOwnerId)?.name;
                this.modalsManager.setOption('newOwnerId', newOwnerId);
                this.modalsManager.setOption('acceptButtonDisabled', !newOwnerId);
                if (name) {
                    this.modalsManager.setOption('acceptButtonText', leave ? `Give it to ${name} and leave` : `Give it to ${name}`);
                }
            },
            // Open until it worked: a failure leaves it to try again.
            keepOpen: true,
            confirm: async (modal, done) => {
                modal.startLoading();
                try {
                    await organization.transferOwnership(this.modalsManager.getOption('newOwnerId'), leave ? { leave: true } : {});
                } catch (error) {
                    modal.stopLoading();
                    this.notifications.serverError(error);
                    return;
                }

                if (leave) {
                    return this.organizations.open(this.#nextName(organization));
                }
                done?.();
                this.notifications.success(translate('console-js.organization-has-a-new-owner', '{organization} has a new owner', { organization: organization.name }));
                this.router.refresh();
            },
        });
    }

    /** The one the server opens after leaving, where there is only one it can be. */
    #nextName(left) {
        const others = [...this.model].filter((organization) => organization !== left);
        return others.length === 1 ? others[0].name : null;
    }

    @action editOrganization(organization) {
        this.edited = organization;
    }

    /** Closing the sheet drops unsaved edits. */
    @action closeSheet() {
        if (this.edited && !this.edited.isSaving) {
            this.edited.rollbackAttributes();
        }
        this.edited = null;
    }

    /** @return {Promise<boolean>} whether it saved; the sheet stays open when it did not */
    @action async saveOrganization(organization) {
        try {
            await organization.save();
        } catch (error) {
            this.notifications.serverError(error);
            return false;
        }

        this.edited = null;
        this.router.refresh();
        return true;
    }
}
