import "./authentication.tsp";

@service(#{ title: "Languon mobile API" })
namespace Languon.Mobile;

op getAuthCapabilities is Authentication.getAuthCapabilities;
