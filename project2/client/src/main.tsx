import * as DjangoBridge from "@django-bridge/react";
import React from "react";
import ReactDOM from "react-dom/client";

import { ColorSchemeScript, createTheme, MantineProvider } from "@mantine/core";
import "@mantine/core/styles.css";
import FieldDef from "./adapters/Field";
import FormDef from "./adapters/Form";
import ServerRenderedFieldDef from "./adapters/ServerRenderedField";
import SelectDef from "./adapters/widgets/Select";
import TextInputDef from "./adapters/widgets/TextInput";
import { CSRFTokenContext } from "./contexts";
import AccountView from "./views/Account/Account";
import HomeView from "./views/Home/Home";
import LandingView from "./views/Landing/Landing";
import MyStoriesView from "./views/MyStories/MyStories";
import PlayerView from "./views/StoryPlayer/Player";

const config = new DjangoBridge.Config();

// Add your views here
config.addView("landing_page", LandingView);
config.addView("home", HomeView);
config.addView("play", PlayerView);
config.addView("account", AccountView);
config.addView("me", MyStoriesView);

// Add your context providers here
config.addContextProvider("csrf_token", CSRFTokenContext);

// Add your adapters here
config.addAdapter("forms.Form", FormDef);
config.addAdapter("forms.Field", FieldDef);
config.addAdapter("forms.ServerRenderedField", ServerRenderedFieldDef);
config.addAdapter("forms.TextInput", TextInputDef);
config.addAdapter("forms.Select", SelectDef);

const theme = createTheme({
    /** Put your mantine theme override here */
    primaryColor: "green",
    primaryShade: 5,
    fontFamily: "Gabarito, sans-serif",
    autoContrast: true,
});

const rootElement = document.getElementById("root");
const initialResponse = JSON.parse(document.getElementById("initial-response")!.textContent!);

ReactDOM.createRoot(rootElement!).render(
    <React.StrictMode>
        <head>
            <link rel='preconnect' href='https://fonts.googleapis.com' />
            <link rel='preconnect' href='https://fonts.gstatic.com' />
            <link
                href='https://fonts.googleapis.com/css2?family=Gabarito:wght@400..900&display=swap'
                rel='stylesheet'
            />
        </head>
        <ColorSchemeScript />
        <MantineProvider theme={theme}>
            <DjangoBridge.App config={config} initialResponse={initialResponse} />
        </MantineProvider>
    </React.StrictMode>
);
