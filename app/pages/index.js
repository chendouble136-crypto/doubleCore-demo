import bootstrap from "$doublecoreBoot";
import App from "./app";
import reducers from "./store";
import routes from "./routes";

bootstrap(App, { routes, reducers });
