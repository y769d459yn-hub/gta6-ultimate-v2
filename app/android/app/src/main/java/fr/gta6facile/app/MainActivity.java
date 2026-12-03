package fr.gta6facile.app;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(ContenuPlugin.class); registerPlugin(AchatsPlugin.class);
        // contenu téléchargé (fichiers changés seulement) par-dessus le contenu livré
        bridgeBuilder.setRouteProcessor(Superposition.de(this));
        super.onCreate(savedInstanceState);
    }
}
