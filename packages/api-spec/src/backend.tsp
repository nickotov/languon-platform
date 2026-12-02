import "./administration.tsp";
import "./authentication.tsp";
import "./navigation.tsp";
import "./user-profile.tsp";
import "./account-recovery.tsp";
import "./learner-credits.tsp";
import "./text-ai.tsp";

@service(#{ title: "Languon backend API" })
namespace Languon.Backend;

op getCurrentAdmin is Administration.getCurrentAdmin;
op getAuthCapabilities is Authentication.getAuthCapabilities;
op getNavigationResources is Navigation.getNavigationResources;
op setNavigationResourcePin is Navigation.setNavigationResourcePin;
op getRecentNavigationResources is Navigation.getRecentNavigationResources;
op markNavigationResourceOpened is Navigation.markNavigationResourceOpened;
op getCurrentUser is UserProfile.getCurrentUser;
op updateUserHandle is UserProfile.updateUserHandle;
op getTextAiModels is TextAi.getTextAiModels;
op getTextAiPreference is TextAi.getTextAiPreference;
op updateTextAiPreference is TextAi.updateTextAiPreference;
op scheduleAccountDeletion is UserProfile.scheduleAccountDeletion;
op getLearnerCreditBalance is LearnerCredits.getLearnerCreditBalance;
op resendEmailVerification is AccountRecovery.resendEmailVerification;
op verifyEmail is AccountRecovery.verifyEmail;
op forgotPassword is AccountRecovery.forgotPassword;
op resetPassword is AccountRecovery.resetPassword;
