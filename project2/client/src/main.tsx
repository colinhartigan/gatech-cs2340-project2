import * as DjangoBridge from "@django-bridge/react";
import React from "react";
import ReactDOM from "react-dom/client";

import { MantineProvider } from "@mantine/core";
import "@mantine/core/styles.css";
import FieldDef from "./adapters/Field";
import FormDef from "./adapters/Form";
import ServerRenderedFieldDef from "./adapters/ServerRenderedField";
import SelectDef from "./adapters/widgets/Select";
import TextInputDef from "./adapters/widgets/TextInput";
import { CSRFTokenContext } from "./contexts";
import HomeView from "./views/Home";

const config = new DjangoBridge.Config();

// Add your views here
config.addView("landing_page", HomeView);

// Add your context providers here
config.addContextProvider("csrf_token", CSRFTokenContext);

// Add your adapters here
config.addAdapter("forms.Form", FormDef);
config.addAdapter("forms.Field", FieldDef);
config.addAdapter("forms.ServerRenderedField", ServerRenderedFieldDef);
config.addAdapter("forms.TextInput", TextInputDef);
config.addAdapter("forms.Select", SelectDef);

const rootElement = document.getElementById("root")!;
const initialResponse = JSON.parse(document.getElementById("initial-response")!.textContent!);

ReactDOM.createRoot(rootElement).render(
    <React.StrictMode>
        <MantineProvider>
            <DjangoBridge.App config={config} initialResponse={initialResponse} />
        </MantineProvider>
    </React.StrictMode>
);
