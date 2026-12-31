package fr.gta6facile.app;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        // GF Facile : aucun contenu distant de l’ancienne application.
        // Le module Contenu et la superposition restent désactivés tant
        // qu’un catalogue Android indépendant et vérifié n’est pas disponible.
        super.onCreate(savedInstanceState);
    }
}
