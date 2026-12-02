import "./authentication.tsp";
import "./navigation.tsp";

@service(#{ title: "Languon web API" })
namespace Languon.Web;

op getAuthCapabilities is Authentication.getAuthCapabilities;
op getNavigationResources is Navigation.getNavigationResources;
op setNavigationResourcePin is Navigation.setNavigationResourcePin;
op getRecentNavigationResources is Navigation.getRecentNavigationResources;
op markNavigationResourceOpened is Navigation.markNavigationResourceOpened;
