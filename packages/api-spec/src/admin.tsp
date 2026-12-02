import "./administration.tsp";

@service(#{ title: "Languon admin API" })
namespace Languon.Admin;

op getCurrentAdmin is Administration.getCurrentAdmin;
