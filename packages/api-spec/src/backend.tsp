import "./administration.tsp";
import "./authentication.tsp";
import "./navigation.tsp";

@service(#{ title: "Languon backend API" })
namespace Languon.Backend;

op getCurrentAdmin is Administration.getCurrentAdmin;
op getAuthCapabilities is Authentication.getAuthCapabilities;
op getNavigationResources is Navigation.getNavigationResources;
op setNavigationResourcePin is Navigation.setNavigationResourcePin;
op getRecentNavigationResources is Navigation.getRecentNavigationResources;
op markNavigationResourceOpened is Navigation.markNavigationResourceOpened;
