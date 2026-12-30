import 'react-toastify/dist/ReactToastify.css';
import {createRoot} from 'react-dom/client';
import Main from "./main/Main.tsx";
import {traiterRetourConnexion} from "./main/Services/ConnexionGoogle.service.ts";

const container = document.getElementById('root');
const root = createRoot(container as HTMLElement);
traiterRetourConnexion().then(afficher => {
    if (afficher) {
        root.render(<Main/>);
    }
}).catch(e => {
    // Afficher l'application non connectée plutôt qu'une page blanche
    console.error("Échec du traitement du retour de connexion", e);
    root.render(<Main/>);
});
